import { Module } from '@nestjs/common';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { CustomersModule } from '../customers/customers.module';
import { ActivityModule } from '../activity/activity.module';

@Module({
  imports: [CustomersModule, ActivityModule],
  controllers: [TicketsController],
  providers: [TicketsService],
})
export class TicketsModule {}
