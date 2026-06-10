import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type StaffActor = { sub: string; role: 'admin' | 'sales' | 'technician' };

interface ActivityInput {
  module: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown> | null;
  customerId?: string | null;
  actor?: StaffActor | null;
}

@Injectable()
export class ActivityService {
  constructor(private prisma: PrismaService) {}

  async log(input: ActivityInput) {
    try {
      let actorName: string | null = null;
      if (input.actor?.sub) {
        const user = await this.prisma.user.findUnique({
          where: { id: input.actor.sub },
          select: { name: true },
        });
        actorName = user?.name ?? null;
      }

      return await this.prisma.activityLog.create({
        data: {
          module: input.module,
          action: input.action,
          entityType: input.entityType,
          entityId: input.entityId ?? null,
          summary: input.summary,
          metadata: input.metadata as any,
          customerId: input.customerId ?? null,
          actorId: input.actor?.sub ?? null,
          actorName,
          actorRole: input.actor?.role ?? null,
        },
      });
    } catch (error) {
      console.error('Activity log failed', error);
      return null;
    }
  }

  findAll(params: { module?: string; customerId?: string; entityType?: string; entityId?: string; limit?: number }) {
    const where: any = {};
    if (params.module && params.module !== 'all') where.module = params.module;
    if (params.customerId) where.customerId = params.customerId;
    if (params.entityType) where.entityType = params.entityType;
    if (params.entityId) where.entityId = params.entityId;

    return this.prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(Number(params.limit ?? 80), 1), 200),
      include: {
        actor: { select: { id: true, name: true, role: true } },
        customer: { select: { id: true, name: true, phone: true, company: true } },
      },
    });
  }
}
