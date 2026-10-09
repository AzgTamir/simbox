import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DASHBOARD_WIDGETS, type DashboardWidget } from './dashboard-widget';
import { DashboardService } from './dashboard.service';
import { WIDGET_CLASSES } from './widgets';

@Module({
  controllers: [DashboardController],
  providers: [
    DashboardService,
    ...WIDGET_CLASSES,
    { provide: DASHBOARD_WIDGETS, useFactory: (...widgets: DashboardWidget[]) => widgets, inject: WIDGET_CLASSES },
  ],
})
export class DashboardModule {}
