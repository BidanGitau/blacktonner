import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CustomersService } from '../customers/customers.service';
import { ActivityService } from '../activity/activity.service';

type TicketStatus =
  | 'new_ticket' | 'assigned' | 'in_progress' | 'awaiting_parts'
  | 'resolved' | 'closed' | 'cancelled';
type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';
type TicketPartStatus = 'requested' | 'approved' | 'rejected' | 'ordered' | 'received' | 'used' | 'cancelled';
type StaffRole = 'admin' | 'sales' | 'technician';

interface StaffActor {
  sub: string;
  role: StaffRole;
}

interface CustomerEmbedded {
  id?: string | null;
  name: string;
  phone: string;
  email?: string | null;
  company?: string | null;
}

interface CreateTicketDto {
  customer: CustomerEmbedded;
  productId?: string | null;
  title: string;
  description: string;
  priority?: TicketPriority;
  raisedById?: string | null;
  assignedToId?: string | null;
  scheduledFor?: string | null;
}

interface UpdateTicketDto {
  title?: string;
  description?: string;
  priority?: TicketPriority;
  status?: TicketStatus;
  assignedToId?: string | null;
  scheduledFor?: string | null;
  reportUrl?: string | null;
  reportNotes?: string | null;
  closeReason?: string | null;
  customerSignoffName?: string | null;
  customerSignoffNotes?: string | null;
  customerSignatureUrl?: string | null;
}

interface AddUpdateDto {
  body: string;
  authorId?: string | null;
}

interface TicketPartDto {
  productId?: string | null;
  description: string;
  quantity?: number;
  status?: TicketPartStatus;
  eta?: string | null;
  notes?: string | null;
}

interface ListParams {
  status?: TicketStatus | 'all';
  assignedToId?: string;
  customerId?: string;
  priority?: TicketPriority;
  search?: string;
}

const customerSelect = {
  select: { id: true, name: true, phone: true, email: true, company: true },
};
const userSelect = { select: { id: true, name: true, role: true } };

const VALID_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  new_ticket: ['assigned', 'cancelled'],
  assigned: ['in_progress', 'new_ticket', 'cancelled'],
  in_progress: ['awaiting_parts', 'resolved', 'cancelled'],
  awaiting_parts: ['in_progress', 'cancelled'],
  resolved: ['closed', 'in_progress'],
  closed: [],
  cancelled: [],
};

const TECHNICIAN_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  new_ticket: [],
  assigned: ['in_progress'],
  in_progress: ['awaiting_parts', 'resolved'],
  awaiting_parts: ['in_progress'],
  resolved: [],
  closed: [],
  cancelled: [],
};

@Injectable()
export class TicketsService {
  constructor(
    private prisma: PrismaService,
    private customers: CustomersService,
    private activity: ActivityService,
  ) {}

  findAll(params: ListParams, actor?: StaffActor) {
    const where: any = {};
    if (params.status && params.status !== 'all') where.status = params.status;
    if (params.assignedToId) where.assignedToId = params.assignedToId;
    if (actor?.role === 'technician') where.assignedToId = actor.sub;
    if (params.customerId) where.customerId = params.customerId;
    if (params.priority) where.priority = params.priority;
    if (params.search) {
      where.OR = [
        { number:      { contains: params.search, mode: 'insensitive' } },
        { title:       { contains: params.search, mode: 'insensitive' } },
        { customer:    { name:    { contains: params.search, mode: 'insensitive' } } },
        { customer:    { phone:   { contains: params.search } } },
      ];
    }
    return this.prisma.ticket.findMany({
      where,
      orderBy: [{ priority: 'desc' }, { updatedAt: 'desc' }],
      include: {
        customer: customerSelect,
        assignedTo: userSelect,
        raisedBy: userSelect,
        product: { select: { id: true, name: true, sku: true } },
      },
    });
  }

  async findOne(id: string, actor?: StaffActor) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: {
        customer: true,
        assignedTo: userSelect,
        raisedBy: userSelect,
        product: { select: { id: true, name: true, sku: true } },
        updates: {
          orderBy: { createdAt: 'desc' },
          include: { author: userSelect },
        },
        partRequests: {
          orderBy: { createdAt: 'desc' },
          include: {
            product: { select: { id: true, name: true, sku: true, stock: true } },
            requestedBy: userSelect,
            approvedBy: userSelect,
          },
        },
      },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');
    this.ensureCanRead(ticket, actor);
    return ticket;
  }

  async create(dto: CreateTicketDto, actor?: StaffActor) {
    if (!dto.title?.trim() || !dto.description?.trim()) {
      throw new BadRequestException('Title and description are required');
    }
    if (actor?.role === 'technician') {
      throw new ForbiddenException('Technicians cannot raise tickets from the admin desk');
    }

    let customerId = dto.customer.id;
    if (!customerId) {
      const customer = await this.customers.findOrCreate({
        name: dto.customer.name,
        phone: dto.customer.phone,
        email: dto.customer.email ?? null,
        company: dto.customer.company ?? null,
      });
      customerId = customer.id;
    }

    const number = await this.nextNumber();
    await this.assertAssignableTechnician(dto.assignedToId);
    const initialStatus: TicketStatus = dto.assignedToId ? 'assigned' : 'new_ticket';

    const ticket = await this.prisma.ticket.create({
      data: {
        number,
        customerId,
        productId: dto.productId ?? null,
        title: dto.title.trim(),
        description: dto.description.trim(),
        priority: dto.priority ?? 'normal',
        status: initialStatus,
        raisedById: actor?.sub ?? dto.raisedById ?? null,
        assignedToId: dto.assignedToId ?? null,
        scheduledFor: dto.scheduledFor ? new Date(dto.scheduledFor) : null,
      },
      include: {
        customer: true,
        assignedTo: userSelect,
        raisedBy: userSelect,
      },
    });

    // Seed timeline with the creation event
    await this.prisma.ticketUpdate.create({
      data: {
        ticketId: ticket.id,
        authorId: actor?.sub ?? dto.raisedById ?? null,
        body: 'Ticket raised',
        toStatus: initialStatus,
      },
    });

    await this.activity.log({
      module: 'maintenance',
      action: 'ticket.created',
      entityType: 'ticket',
      entityId: ticket.id,
      customerId: ticket.customerId,
      summary: `Ticket ${ticket.number} raised`,
      metadata: { number: ticket.number, status: initialStatus, priority: ticket.priority },
      actor,
    });

    return ticket;
  }

  async update(id: string, dto: UpdateTicketDto, actor?: StaffActor) {
    const existing = await this.prisma.ticket.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Ticket not found');
    this.ensureCanWrite(existing, dto, actor);
    await this.assertAssignableTechnician(dto.assignedToId);

    const nextReportNotes = dto.reportNotes ?? existing.reportNotes;
    if (dto.status === 'resolved' && !existing.reportUrl && !dto.reportUrl && !nextReportNotes?.trim()) {
      throw new BadRequestException(
        'A resolution report (file or notes) must be attached before marking resolved',
      );
    }

    if (dto.status && dto.status !== existing.status) {
      if (dto.status === 'closed' && actor?.role !== 'admin') {
        throw new ForbiddenException('Only admins can close tickets after sign-off');
      }
      if (dto.status === 'closed' && !dto.customerSignoffName?.trim() && !existing.customerSignoffName?.trim()) {
        throw new BadRequestException('Customer sign-off name is required before closing');
      }
      const allowed = VALID_TRANSITIONS[existing.status];
      if (!allowed.includes(dto.status)) {
        throw new BadRequestException(
          `Cannot transition from ${existing.status} to ${dto.status}`,
        );
      }
      if (actor?.role === 'technician' && !TECHNICIAN_TRANSITIONS[existing.status].includes(dto.status)) {
        throw new ForbiddenException('Technicians cannot perform that ticket transition');
      }
    }

    const data: any = { ...dto };
    if (dto.scheduledFor !== undefined) {
      data.scheduledFor = dto.scheduledFor ? new Date(dto.scheduledFor) : null;
    }

    let shouldLogStatusChange = false;
    if (dto.status && dto.status !== existing.status) {
      shouldLogStatusChange = true;
      if (dto.status === 'resolved' && !existing.resolvedAt) data.resolvedAt = new Date();
      if (dto.status === 'closed') {
        data.closedAt = new Date();
        data.closedById = actor?.sub ?? null;
        data.customerSignoffAt = existing.customerSignoffAt ?? new Date();
      }
      if (existing.status === 'resolved' && dto.status !== 'resolved' && dto.status !== 'closed') {
        data.resolvedAt = null;
      }
    }

    if (dto.assignedToId && dto.assignedToId !== existing.assignedToId && !dto.status) {
      const allowed = VALID_TRANSITIONS[existing.status];
      if (!allowed.includes('assigned')) {
        throw new BadRequestException(`Cannot assign ticket while status is ${existing.status}`);
      }
      data.status = 'assigned';
      shouldLogStatusChange = true;
    }
    if (dto.assignedToId === null && existing.assignedToId && !dto.status) {
      const allowed = VALID_TRANSITIONS[existing.status];
      if (!allowed.includes('new_ticket')) {
        throw new BadRequestException(`Cannot unassign ticket while status is ${existing.status}`);
      }
      data.status = 'new_ticket';
      shouldLogStatusChange = true;
    }

    if (shouldLogStatusChange) {
      await this.prisma.ticketUpdate.create({
        data: {
          ticketId: id,
          authorId: actor?.sub ?? null,
          body:
            data.status === 'closed'
              ? `Closed after customer sign-off${dto.customerSignoffName ? ` — ${dto.customerSignoffName}` : ''}`
              :
            data.status === 'resolved'
              ? `Marked resolved${dto.reportNotes ? ` — ${dto.reportNotes}` : ''}`
              : `Status changed to ${data.status}`,
          fromStatus: existing.status,
          toStatus: data.status,
        },
      });
      await this.activity.log({
        module: 'maintenance',
        action: 'ticket.status_changed',
        entityType: 'ticket',
        entityId: id,
        customerId: existing.customerId,
        summary: `Ticket status changed from ${existing.status} to ${data.status}`,
        metadata: { fromStatus: existing.status, toStatus: data.status },
        actor,
      });
    }

    return this.prisma.ticket.update({
      where: { id },
      data,
      include: {
        customer: true,
        assignedTo: userSelect,
        raisedBy: userSelect,
        updates: { orderBy: { createdAt: 'desc' }, include: { author: userSelect } },
        partRequests: {
          orderBy: { createdAt: 'desc' },
          include: {
            product: { select: { id: true, name: true, sku: true, stock: true } },
            requestedBy: userSelect,
            approvedBy: userSelect,
          },
        },
      },
    });
  }

  async addUpdate(ticketId: string, dto: AddUpdateDto, actor?: StaffActor) {
    const ticket = await this.prisma.ticket.findUnique({ where: { id: ticketId } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    this.ensureCanAddUpdate(ticket, actor);

    const update = await this.prisma.ticketUpdate.create({
      data: {
        ticketId,
        authorId: actor?.sub ?? dto.authorId ?? null,
        body: dto.body,
      },
      include: { author: userSelect },
    });

    await this.prisma.ticket.update({
      where: { id: ticketId },
      data: { updatedAt: new Date() },
    });

    await this.activity.log({
      module: 'maintenance',
      action: 'ticket.update_posted',
      entityType: 'ticket',
      entityId: ticketId,
      customerId: ticket.customerId,
      summary: `Update posted on ticket ${ticket.number}`,
      actor,
    });

    return update;
  }

  async addPartRequest(ticketId: string, dto: TicketPartDto, actor?: StaffActor) {
    const ticket = await this.prisma.ticket.findUnique({ where: { id: ticketId } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    this.ensureCanAddUpdate(ticket, actor);
    if (!['in_progress', 'awaiting_parts'].includes(ticket.status)) {
      throw new BadRequestException('Parts can only be requested while a ticket is in progress or awaiting parts');
    }
    if (!dto.description?.trim()) throw new BadRequestException('Part description is required');

    const part = await this.prisma.ticketPartRequest.create({
      data: {
        ticketId,
        productId: dto.productId ?? null,
        description: dto.description.trim(),
        quantity: Math.max(Number(dto.quantity ?? 1), 1),
        status: actor?.role === 'technician' ? 'requested' : dto.status ?? 'requested',
        eta: dto.eta ? new Date(dto.eta) : null,
        notes: dto.notes?.trim() || null,
        requestedById: actor?.sub ?? null,
        approvedById: dto.status && dto.status !== 'requested' && actor?.role !== 'technician' ? actor?.sub ?? null : null,
      },
      include: {
        product: { select: { id: true, name: true, sku: true, stock: true } },
        requestedBy: userSelect,
        approvedBy: userSelect,
      },
    });

    if (ticket.status === 'in_progress') {
      await this.update(ticketId, { status: 'awaiting_parts' }, actor);
    }

    await this.activity.log({
      module: 'maintenance',
      action: 'ticket.part_requested',
      entityType: 'ticket',
      entityId: ticketId,
      customerId: ticket.customerId,
      summary: `Part requested: ${part.description}`,
      metadata: { partId: part.id, quantity: part.quantity, status: part.status },
      actor,
    });

    return part;
  }

  async updatePartRequest(ticketId: string, partId: string, dto: Partial<TicketPartDto>, actor?: StaffActor) {
    if (actor?.role === 'technician') throw new ForbiddenException('Technicians cannot approve or edit parts');
    const ticket = await this.prisma.ticket.findUnique({ where: { id: ticketId } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    const existing = await this.prisma.ticketPartRequest.findFirst({ where: { id: partId, ticketId } });
    if (!existing) throw new NotFoundException('Part request not found');

    const part = await this.prisma.ticketPartRequest.update({
      where: { id: partId },
      data: {
        productId: dto.productId !== undefined ? dto.productId : undefined,
        description: dto.description?.trim() || undefined,
        quantity: dto.quantity !== undefined ? Math.max(Number(dto.quantity), 1) : undefined,
        status: dto.status,
        eta: dto.eta !== undefined ? (dto.eta ? new Date(dto.eta) : null) : undefined,
        notes: dto.notes !== undefined ? dto.notes?.trim() || null : undefined,
        approvedById: dto.status && dto.status !== 'requested' ? actor?.sub ?? null : undefined,
      },
      include: {
        product: { select: { id: true, name: true, sku: true, stock: true } },
        requestedBy: userSelect,
        approvedBy: userSelect,
      },
    });

    await this.activity.log({
      module: 'maintenance',
      action: 'ticket.part_updated',
      entityType: 'ticket',
      entityId: ticketId,
      customerId: ticket.customerId,
      summary: `Part request updated: ${part.description}`,
      metadata: { partId: part.id, fromStatus: existing.status, toStatus: part.status },
      actor,
    });

    return part;
  }

  async remove(id: string, actor?: StaffActor) {
    if (actor?.role !== 'admin') throw new ForbiddenException('Only admins can delete tickets');
    const existing = await this.prisma.ticket.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Ticket not found');
    await this.prisma.ticket.delete({ where: { id } });
    return { success: true };
  }

  async stats() {
    const [open, byStatus, urgent] = await Promise.all([
      this.prisma.ticket.count({
        where: { status: { notIn: ['resolved', 'closed', 'cancelled'] } },
      }),
      this.prisma.ticket.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      this.prisma.ticket.count({
        where: {
          priority: 'urgent',
          status: { notIn: ['resolved', 'closed', 'cancelled'] },
        },
      }),
    ]);
    return {
      open,
      urgent,
      byStatus: byStatus.map((g) => ({ status: g.status, count: g._count._all })),
    };
  }

  listTechnicians() {
    return this.prisma.user.findMany({
      where: { role: 'technician' },
      select: { id: true, name: true, email: true, role: true },
      orderBy: { name: 'asc' },
    });
  }

  // ── Helpers ─────────────────────────────────────────
  private ensureCanRead(ticket: { assignedToId: string | null }, actor?: StaffActor) {
    if (actor?.role === 'technician' && ticket.assignedToId !== actor.sub) {
      throw new ForbiddenException('Technicians can only open tickets assigned to them');
    }
  }

  private ensureCanWrite(
    ticket: { assignedToId: string | null; status: TicketStatus },
    dto: UpdateTicketDto,
    actor?: StaffActor,
  ) {
    if (actor?.role !== 'technician') return;
    if (ticket.assignedToId !== actor.sub) {
      throw new ForbiddenException('Technicians can only update tickets assigned to them');
    }

    const adminOnlyFields: (keyof UpdateTicketDto)[] = [
      'title', 'description', 'priority', 'assignedToId',
    ];
    const touchedAdminOnly = adminOnlyFields.some((field) => dto[field] !== undefined);
    if (touchedAdminOnly) {
      throw new ForbiddenException('Technicians cannot change ticket routing or admin fields');
    }
    if (dto.status === 'cancelled') {
      throw new ForbiddenException('Technicians cannot cancel tickets');
    }
    if (dto.status === 'closed') {
      throw new ForbiddenException('Only admins can close tickets after sign-off');
    }
    if (['resolved', 'closed', 'cancelled'].includes(ticket.status) && !dto.status) {
      throw new ForbiddenException('This ticket is no longer editable by technicians');
    }
  }

  private ensureCanAddUpdate(ticket: { assignedToId: string | null; status: TicketStatus }, actor?: StaffActor) {
    if (actor?.role === 'technician' && ticket.assignedToId !== actor.sub) {
      throw new ForbiddenException('Technicians can only add updates to tickets assigned to them');
    }
    if (['closed', 'cancelled'].includes(ticket.status)) {
      throw new BadRequestException('Closed or cancelled tickets cannot receive updates');
    }
  }

  private async assertAssignableTechnician(userId?: string | null) {
    if (!userId) return;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    if (!user) throw new BadRequestException('Assigned technician was not found');
    if (user.role !== 'technician') {
      throw new BadRequestException('Tickets can only be assigned to technician users');
    }
  }

  private async nextNumber() {
    const year = new Date().getFullYear();
    const prefix = `TKT-${year}-`;
    const last = await this.prisma.ticket.findFirst({
      where: { number: { startsWith: prefix } },
      orderBy: { number: 'desc' },
      select: { number: true },
    });
    let nextSeq = 1;
    if (last) {
      const tail = last.number.slice(prefix.length);
      const parsed = parseInt(tail, 10);
      if (!isNaN(parsed)) nextSeq = parsed + 1;
    }
    return `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }
}
