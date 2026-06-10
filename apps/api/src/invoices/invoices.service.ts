import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CustomersService } from '../customers/customers.service';
import { ActivityService } from '../activity/activity.service';

type InvoiceStatus = 'draft' | 'issued' | 'partial' | 'paid' | 'cancelled';
type PaymentMethod = 'cash' | 'mpesa' | 'bank_transfer' | 'card' | 'cheque' | 'other';
type StaffActor = { sub: string; role: 'admin' | 'sales' | 'technician' };

interface InvoiceItemDto {
  productId?: string | null;
  sku?: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
}

interface CustomerDtoEmbedded {
  id?: string | null;
  name: string;
  phone: string;
  email?: string | null;
  company?: string | null;
  address?: string | null;
}

interface CreateInvoiceDto {
  customer: CustomerDtoEmbedded;
  items: InvoiceItemDto[];
  status?: InvoiceStatus;
  taxRate?: number;
  paidAmount?: number;
  dueDate?: string | null;
  notes?: string | null;
  createdById?: string | null;
}

interface UpdateInvoiceDto {
  status?: InvoiceStatus;
  paidAmount?: number;
  dueDate?: string | null;
  notes?: string | null;
  cancellationReason?: string | null;
}

interface AddPaymentDto {
  amount: number;
  method?: PaymentMethod;
  reference?: string | null;
  notes?: string | null;
}

interface ListParams {
  status?: InvoiceStatus | 'all';
  customerId?: string;
  search?: string;
}

const customerSelect = { select: { id: true, name: true, phone: true, email: true, company: true } };
const userSelect = { select: { id: true, name: true } };

const VALID_TRANSITIONS: Record<InvoiceStatus, InvoiceStatus[]> = {
  draft: ['issued', 'cancelled'],
  issued: ['partial', 'paid', 'cancelled'],
  partial: ['paid', 'issued', 'cancelled'],
  paid: [],
  cancelled: ['draft'],
};

@Injectable()
export class InvoicesService {
  constructor(
    private prisma: PrismaService,
    private customers: CustomersService,
    private activity: ActivityService,
  ) {}

  async findAll(params: ListParams) {
    const where: any = { deletedAt: null };
    if (params.status && params.status !== 'all') where.status = params.status;
    if (params.customerId) where.customerId = params.customerId;
    if (params.search) {
      where.OR = [
        { number:   { contains: params.search, mode: 'insensitive' } },
        { customer: { name:    { contains: params.search, mode: 'insensitive' } } },
        { customer: { phone:   { contains: params.search } } },
        { customer: { company: { contains: params.search, mode: 'insensitive' } } },
      ];
    }
    return this.prisma.invoice.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: customerSelect,
        createdBy: userSelect,
        _count: { select: { items: true } },
      },
    });
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: true,
        items: true,
        payments: { orderBy: { createdAt: 'desc' }, include: { receivedBy: userSelect } },
        createdBy: userSelect,
      },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');
    return invoice;
  }

  async create(dto: CreateInvoiceDto, actor?: StaffActor) {
    if (!dto.items?.length) throw new BadRequestException('Invoice needs at least one item');

    // Resolve customer — either by id or find/create by phone
    let customerId = dto.customer.id;
    if (!customerId) {
      const customer = await this.customers.findOrCreate({
        name: dto.customer.name,
        phone: dto.customer.phone,
        email: dto.customer.email ?? null,
        company: dto.customer.company ?? null,
        address: dto.customer.address ?? null,
      });
      customerId = customer.id;
    }

    const subtotal = dto.items.reduce((s, i) => s + Number(i.quantity) * Number(i.unitPrice), 0);
    const taxRate = dto.taxRate ?? 0;
    const taxAmount = (subtotal * taxRate) / 100;
    const total = subtotal + taxAmount;

    const number = await this.nextNumber();

    const paidAmount = Number(dto.paidAmount ?? 0);
    if (paidAmount < 0) throw new BadRequestException('Paid amount cannot be negative');
    if (paidAmount > total) throw new BadRequestException('Initial payment cannot exceed invoice total');

    const status = dto.status ?? (paidAmount >= total && total > 0 ? 'paid' : paidAmount > 0 ? 'partial' : 'draft');

    const invoice = await this.prisma.invoice.create({
      data: {
        number,
        customerId,
        status,
        subtotal,
        taxRate,
        taxAmount,
        total,
        paidAmount,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        notes: dto.notes ?? null,
        createdById: actor?.sub ?? dto.createdById ?? null,
        items: {
          create: dto.items.map((i) => ({
            productId: i.productId ?? null,
            sku: i.sku ?? null,
            description: i.description,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            total: Number(i.quantity) * Number(i.unitPrice),
          })),
        },
        payments: paidAmount > 0
          ? {
              create: {
                amount: paidAmount,
                method: 'other',
                notes: 'Initial payment recorded at invoice creation',
                receivedById: actor?.sub ?? null,
              },
            }
          : undefined,
      },
      include: { customer: true, items: true, payments: true, createdBy: userSelect },
    });

    await this.activity.log({
      module: 'sales',
      action: 'invoice.created',
      entityType: 'invoice',
      entityId: invoice.id,
      customerId: invoice.customerId,
      summary: `Invoice ${invoice.number} created`,
      metadata: { number: invoice.number, total },
      actor,
    });

    return invoice;
  }

  async update(id: string, dto: UpdateInvoiceDto, actor?: StaffActor) {
    const existing = await this.prisma.invoice.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Invoice not found');

    const data: any = { ...dto };
    if (dto.dueDate !== undefined) {
      data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    }

    if (dto.status && dto.status !== existing.status) {
      const allowed = VALID_TRANSITIONS[existing.status];
      if (!allowed.includes(dto.status)) {
        throw new BadRequestException(
          `Cannot transition from ${existing.status} to ${dto.status}`,
        );
      }
      if (dto.status === 'cancelled') data.cancelledAt = new Date();
      if (dto.status !== 'cancelled') {
        data.cancelledAt = null;
        data.cancellationReason = null;
      }
    }

    if (dto.paidAmount !== undefined && !dto.status) {
      const total = Number(existing.total);
      const paid = Number(dto.paidAmount);
      if (paid <= 0) data.status = 'issued';
      else if (paid < total) data.status = 'partial';
      else data.status = 'paid';
    }

    const invoice = await this.prisma.invoice.update({
      where: { id },
      data,
      include: { customer: true, items: true, payments: { orderBy: { createdAt: 'desc' }, include: { receivedBy: userSelect } }, createdBy: userSelect },
    });

    await this.activity.log({
      module: 'sales',
      action: dto.status && dto.status !== existing.status ? 'invoice.status_changed' : 'invoice.updated',
      entityType: 'invoice',
      entityId: invoice.id,
      customerId: invoice.customerId,
      summary: dto.status && dto.status !== existing.status
        ? `Invoice ${invoice.number} moved from ${existing.status} to ${dto.status}`
        : `Invoice ${invoice.number} updated`,
      metadata: { fromStatus: existing.status, toStatus: dto.status ?? existing.status },
      actor,
    });

    return invoice;
  }

  async addPayment(id: string, dto: AddPaymentDto, actor?: StaffActor) {
    const existing = await this.prisma.invoice.findUnique({
      where: { id },
      include: { payments: true },
    });
    if (!existing) throw new NotFoundException('Invoice not found');
    if (existing.status === 'cancelled') throw new BadRequestException('Cannot record payment on a cancelled invoice');

    const amount = Number(dto.amount);
    if (!Number.isFinite(amount) || amount <= 0) throw new BadRequestException('Payment amount must be greater than zero');

    const paidSoFar = Number(existing.paidAmount);
    const total = Number(existing.total);
    const remaining = total - paidSoFar;
    if (remaining <= 0) throw new BadRequestException('Invoice is already fully paid');
    if (amount > remaining) throw new BadRequestException('Payment amount cannot exceed outstanding balance');

    const nextPaid = Math.min(paidSoFar + amount, total);
    const nextStatus: InvoiceStatus = nextPaid >= total ? 'paid' : nextPaid > 0 ? 'partial' : 'issued';

    const invoice = await this.prisma.$transaction(async (tx) => {
      await tx.invoicePayment.create({
        data: {
          invoiceId: id,
          amount,
          method: dto.method ?? 'other',
          reference: dto.reference?.trim() || null,
          notes: dto.notes?.trim() || null,
          receivedById: actor?.sub ?? null,
        },
      });

      return tx.invoice.update({
        where: { id },
        data: { paidAmount: nextPaid, status: nextStatus },
        include: {
          customer: true,
          items: true,
          payments: { orderBy: { createdAt: 'desc' }, include: { receivedBy: userSelect } },
          createdBy: userSelect,
        },
      });
    });

    await this.activity.log({
      module: 'sales',
      action: 'invoice.payment_recorded',
      entityType: 'invoice',
      entityId: invoice.id,
      customerId: invoice.customerId,
      summary: `Payment recorded for ${invoice.number}`,
      metadata: { amount, method: dto.method ?? 'other', reference: dto.reference ?? null },
      actor,
    });

    return invoice;
  }

  async remove(id: string, actor?: StaffActor) {
    const existing = await this.prisma.invoice.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Invoice not found');
    await this.prisma.invoice.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: existing.status === 'paid' ? existing.status : 'cancelled',
        cancelledAt: existing.status === 'paid' ? existing.cancelledAt : new Date(),
        cancellationReason: existing.status === 'paid' ? existing.cancellationReason : 'Deleted by admin',
      },
    });
    await this.activity.log({
      module: 'sales',
      action: 'invoice.deleted',
      entityType: 'invoice',
      entityId: existing.id,
      customerId: existing.customerId,
      summary: `Invoice ${existing.number} deleted`,
      metadata: { number: existing.number },
      actor,
    });
    return { success: true };
  }

  // ── Helpers ─────────────────────────────────────────
  /** Generate next invoice number — INV-YYYY-NNNN, sequential per year. */
  private async nextNumber() {
    const year = new Date().getFullYear();
    const prefix = `INV-${year}-`;
    const last = await this.prisma.invoice.findFirst({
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

  async stats() {
    const [outstanding, paidToday, drafts] = await Promise.all([
      this.prisma.invoice.aggregate({
        where: { deletedAt: null, status: { in: ['issued', 'partial'] } },
        _sum: { total: true, paidAmount: true },
        _count: { _all: true },
      }),
      this.prisma.invoice.aggregate({
        where: {
          status: 'paid',
          deletedAt: null,
          updatedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
        _sum: { total: true },
        _count: { _all: true },
      }),
      this.prisma.invoice.count({ where: { deletedAt: null, status: 'draft' } }),
    ]);

    const totalOutstanding = Number(outstanding._sum.total ?? 0);
    const totalPaid = Number(outstanding._sum.paidAmount ?? 0);

    return {
      outstanding: totalOutstanding - totalPaid,
      outstandingCount: outstanding._count._all,
      paidToday: Number(paidToday._sum.total ?? 0),
      paidTodayCount: paidToday._count._all,
      drafts,
    };
  }
}
