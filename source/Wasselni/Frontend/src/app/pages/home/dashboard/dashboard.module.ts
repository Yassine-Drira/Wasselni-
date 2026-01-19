import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardRoutingModule } from './dashboard-routing.module';

import { Dashboard } from './dashboard';
import { StatCard } from './components/stat-card/stat-card';
import { RideCard } from './components/ride-card/ride-card';
import { LevelProgress } from './components/level-progress/level-progress';
import { RecentActivity } from './components/recent-activity/recent-activity';
import { WeeklyGoals } from './components/weekly-goals/weekly-goals';

@NgModule({
  declarations: [
   
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule,Dashboard,
    StatCard,
    RideCard,
    LevelProgress,
    RecentActivity,
    WeeklyGoals
  ]
})
export class DashboardModule { }