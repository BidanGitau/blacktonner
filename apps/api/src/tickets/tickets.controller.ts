import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { TicketsService } from './tickets.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(RolesGuard)
@Roles('admin', 'sales', 'technician')
@Controller('admin')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get('tickets/stats')
  stats() { return this.tickets.stats(); }

  @Get('tickets/technicians')
  technicians() { return this.tickets.listTechnicians(); }

  @Get('tickets')
  list(
    @Req() req: Request,
    @Query('status') status?: any,
    @Query('assignedToId') assignedToId?: string,
    @Query('customerId') customerId?: string,
    @Query('priority') priority?: any,
    @Query('search') search?: string,
  ) {
    return this.tickets.findAll({ status, assignedToId, customerId, priority, search }, (req as any).user);
  }

  @Get('tickets/:id')
  get(@Param('id') id: string, @Req() req: Request) { return this.tickets.findOne(id, (req as any).user); }

  @Post('tickets')
  @Roles('admin', 'sales')
  create(@Body() dto: any, @Req() req: Request) { return this.tickets.create(dto, (req as any).user); }

  @Patch('tickets/:id')
  update(@Param('id') id: string, @Body() dto: any, @Req() req: Request) {
    return this.tickets.update(id, dto, (req as any).user);
  }

  @Delete('tickets/:id')
  @Roles('admin')
  remove(@Param('id') id: string, @Req() req: Request) { return this.tickets.remove(id, (req as any).user); }

  @Post('tickets/:id/updates')
  addUpdate(@Param('id') id: string, @Body() dto: any, @Req() req: Request) {
    return this.tickets.addUpdate(id, dto, (req as any).user);
  }

  @Post('tickets/:id/parts')
  addPart(@Param('id') id: string, @Body() dto: any, @Req() req: Request) {
    return this.tickets.addPartRequest(id, dto, (req as any).user);
  }

  @Patch('tickets/:id/parts/:partId')
  updatePart(
    @Param('id') id: string,
    @Param('partId') partId: string,
    @Body() dto: any,
    @Req() req: Request,
  ) {
    return this.tickets.updatePartRequest(id, partId, dto, (req as any).user);
  }
}
