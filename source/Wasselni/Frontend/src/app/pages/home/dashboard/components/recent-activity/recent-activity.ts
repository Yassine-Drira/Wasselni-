// recent-activity.component.ts
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

interface Activity {
  id: string;
  type: 'ride' | 'rating' | 'message' | 'payment';
  message: string;
  timestamp: string;
}

@Component({
  selector: 'app-recent-activity',
  template: `
    <div class="recent-activity card">
      <h3 class="card-title">Recent Activity</h3>

      <div class="activities-list">
        <div class="activity-item" *ngFor="let activity of activities">
          <div class="activity-icon" [ngClass]="activity.type">
            <ng-container [ngSwitch]="activity.type">
              <span *ngSwitchCase="'ride'">🚗</span>
              <span *ngSwitchCase="'rating'">⭐</span>
              <span *ngSwitchCase="'message'">💬</span>
              <span *ngSwitchCase="'payment'">💰</span>
            </ng-container>
          </div>
          
          <div class="activity-content">
            <div class="activity-message">{{ activity.message }}</div>
            <div class="activity-timestamp">{{ activity.timestamp }}</div>
          </div>
        </div>
      </div>
    </div>
  `,imports: [CommonModule],
  styles: [`
    .card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .card-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 1.25rem;
    }

    .activities-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .activity-item {
      display: flex;
      gap: 0.875rem;
      align-items: flex-start;
    }

    .activity-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      flex-shrink: 0;

      &.ride {
        background-color: #dbeafe;
      }

      &.rating {
        background-color: #fef3c7;
      }

      &.message {
        background-color: #e0e7ff;
      }

      &.payment {
        background-color: #dcfce7;
      }
    }

    .activity-content {
      flex: 1;
      min-width: 0;
    }

    .activity-message {
      color: #1e293b;
      font-size: 0.9rem;
      font-weight: 500;
      margin-bottom: 0.25rem;
      line-height: 1.4;
    }

    .activity-timestamp {
      color: #94a3b8;
      font-size: 0.8rem;
    }
  `]
})
export class RecentActivity {
  @Input() activities: Activity[] = [];
}
