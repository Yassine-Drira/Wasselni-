import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Activity {
  id: string;
  type: 'booking' | 'message' | 'review' | 'payment' | 'ride_found';
  title: string;
  description: string;
  timestamp: Date;
  avatar?: string;
  status: 'pending' | 'completed' | 'alert';
}

@Component({
  selector: 'app-activities-sidebar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="activities-sidebar">
      <div class="activities-header">
        <h3>Activity</h3>
        <span class="activity-badge">{{ activities.length }}</span>
      </div>

      <div class="activities-list">
        <div *ngFor="let activity of activities" class="activity-item" [class]="'status-' + activity.status">
          <div class="activity-avatar" [class]="'type-' + activity.type">
            {{ getActivityIcon(activity.type) }}
          </div>
          <div class="activity-content">
            <h4 class="activity-title">{{ activity.title }}</h4>
            <p class="activity-description">{{ activity.description }}</p>
            <span class="activity-time">{{ getRelativeTime(activity.timestamp) }}</span>
          </div>
          <div class="activity-status" [class]="'status-' + activity.status"></div>
        </div>
      </div>

      <div class="activities-footer">
        <button class="view-all-btn">View All Activity</button>
      </div>
    </div>
  `,
  styles: [`
    .activities-sidebar {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
    }

    .activities-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
      background: #f9fafb;
    }

    .activities-header h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #0c2d6b;
    }

    .activity-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      background: #0078d4;
      color: white;
      border-radius: 50%;
      font-size: 12px;
      font-weight: 600;
    }

    .activities-list {
      flex: 1;
      overflow-y: auto;
      max-height: 400px;
    }

    .activity-item {
      display: flex;
      gap: 12px;
      padding: 12px 16px;
      border-bottom: 1px solid #f0f0f0;
      transition: background 0.2s ease;
      cursor: pointer;
      align-items: flex-start;
    }

    .activity-item:hover {
      background: #f9fafb;
    }

    .activity-avatar {
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: 600;
    }

    .activity-avatar.type-booking {
      background: #b3d9ff;
      color: #0078d4;
    }

    .activity-avatar.type-message {
      background: #d9f0ff;
      color: #0078d4;
    }

    .activity-avatar.type-review {
      background: #ffe6cc;
      color: #ff9500;
    }

    .activity-avatar.type-payment {
      background: #e6f9f0;
      color: #0ea854;
    }

    .activity-avatar.type-ride_found {
      background: #f0e6ff;
      color: #7c3aed;
    }

    .activity-content {
      flex: 1;
      min-width: 0;
    }

    .activity-title {
      margin: 0 0 4px 0;
      font-size: 13px;
      font-weight: 600;
      color: #0c2d6b;
      line-height: 1.4;
    }

    .activity-description {
      margin: 0 0 4px 0;
      font-size: 12px;
      color: #64748b;
      line-height: 1.4;
    }

    .activity-time {
      font-size: 11px;
      color: #94a3b8;
    }

    .activity-status {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 4px;
    }

    .activity-status.status-pending {
      background: #ff9500;
      animation: pulse 2s infinite;
    }

    .activity-status.status-completed {
      background: #0ea854;
    }

    .activity-status.status-alert {
      background: #d91f1f;
      animation: pulse 1.5s infinite;
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.5;
      }
    }

    .activities-footer {
      padding: 12px 16px;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
    }

    .view-all-btn {
      width: 100%;
      padding: 8px 12px;
      background: white;
      border: 1px solid #0078d4;
      border-radius: 6px;
      color: #0078d4;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .view-all-btn:hover {
      background: #f0f4ff;
      border-color: #004b94;
      color: #004b94;
    }

    /* Scrollbar styling */
    .activities-list::-webkit-scrollbar {
      width: 6px;
    }

    .activities-list::-webkit-scrollbar-track {
      background: #f0f0f0;
      border-radius: 10px;
    }

    .activities-list::-webkit-scrollbar-thumb {
      background: #d0d0d0;
      border-radius: 10px;
    }

    .activities-list::-webkit-scrollbar-thumb:hover {
      background: #b0b0b0;
    }
  `]
})
export class ActivitiesSidebarComponent implements OnInit, OnDestroy {
  activities: Activity[] = [];
  private updateInterval: any;

  ngOnInit() {
    this.initializeMockActivities();
    this.startRealTimeUpdates();
  }

  ngOnDestroy() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }

  private initializeMockActivities(): void {
    this.activities = [
      {
        id: '1',
        type: 'booking',
        title: 'New booking request',
        description: 'John requested a ride to downtown',
        timestamp: new Date(Date.now() - 2 * 60000),
        status: 'pending'
      },
      {
        id: '2',
        type: 'ride_found',
        title: 'Ride available',
        description: 'Found 3 rides matching your criteria',
        timestamp: new Date(Date.now() - 15 * 60000),
        status: 'completed'
      },
      {
        id: '3',
        type: 'message',
        title: 'New message',
        description: 'Sarah: "Where are you?"',
        timestamp: new Date(Date.now() - 30 * 60000),
        status: 'pending'
      },
      {
        id: '4',
        type: 'payment',
        title: 'Payment received',
        description: 'Received $35.50 from your last ride',
        timestamp: new Date(Date.now() - 1 * 3600000),
        status: 'completed'
      },
      {
        id: '5',
        type: 'review',
        title: '5-star review',
        description: 'Alex left you a great review',
        timestamp: new Date(Date.now() - 2 * 3600000),
        status: 'completed'
      }
    ];
  }

  private startRealTimeUpdates(): void {
    this.updateInterval = setInterval(() => {
      const types: Array<'booking' | 'message' | 'review' | 'payment' | 'ride_found'> = 
        ['booking', 'message', 'review', 'payment', 'ride_found'];
      const randomType = types[Math.floor(Math.random() * types.length)];
      const statuses: Array<'pending' | 'completed' | 'alert'> = ['pending', 'completed', 'completed'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

      const titles: { [key: string]: string } = {
        booking: 'New booking request',
        message: 'New message received',
        review: 'New review posted',
        payment: 'Payment confirmed',
        ride_found: 'Ride available'
      };

      const descriptions: { [key: string]: string } = {
        booking: 'New request from a rider',
        message: 'You have a new message',
        review: 'Someone left a review',
        payment: 'Payment was received',
        ride_found: 'Found matching rides'
      };

      const newActivity: Activity = {
        id: Date.now().toString(),
        type: randomType,
        title: titles[randomType],
        description: descriptions[randomType],
        timestamp: new Date(),
        status: randomStatus
      };

      this.activities = [newActivity, ...this.activities.slice(0, 4)];
    }, 15000);
  }

  getActivityIcon(type: string): string {
    const icons: { [key: string]: string } = {
      booking: '📅',
      message: '💬',
      review: '⭐',
      payment: '💳',
      ride_found: '🚗'
    };
    return icons[type] || '📌';
  }

  getRelativeTime(timestamp: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - timestamp.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return timestamp.toLocaleDateString();
  }
}
