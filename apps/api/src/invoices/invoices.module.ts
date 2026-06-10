import { Module } from '@nestjs/common';
import { InvoicesController } from './invoices.controller';
import { InvoicesService } from './invoices.service';
import { CustomersModule } from '../customers/customers.module';
import { ActivityModule } from '../activity/activity.module';

@Module({
  imports: [CustomersModule, ActivityModule],
  controllers: [InvoicesController],
  providers: [InvoicesService],
})
export class InvoicesModule {}
