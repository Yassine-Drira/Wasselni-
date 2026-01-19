// ride-card.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Ride {
  id: string;
  type: 'passenger' | 'driver';
  date: string;
  from: string;
  to: string;
  time: string;
  seats?: number;
  price: string;
  driver?: string;
}

@Component({
  selector: 'app-ride-card',
  template: `
    <div class="ride-card">
      <div class="ride-header">
        <div class="ride-badge" [ngClass]="ride.type">
          {{ ride.type === 'passenger' ? 'Passenger' : 'Driver' }}
        </div>
        <div class="ride-date">{{ ride.date }}</div>
        <div class="ride-price">{{ ride.price }}</div>
      </div>

      <div class="ride-route">
        <div class="location">
          <svg class="location-icon start" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="8" />
          </svg>
          <span class="location-text">{{ ride.from }}</span>
        </div>
        
        <div class="route-arrow">→</div>
        
        <div class="location">
          <svg class="location-icon end" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
          <span class="location-text">{{ ride.to }}</span>
        </div>
      </div>

      <div class="ride-details">
        <div class="detail-item">
          <svg class="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10" stroke-width="2"/>
            <path d="M12 6v6l4 2" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span>{{ ride.time }}</span>
        </div>
        
        <div class="detail-item" *ngIf="ride.seats">
          <svg class="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span>{{ ride.seats }} seats booked</span>
        </div>
      </div>

      <div class="ride-driver" *ngIf="ride.driver">
        <span class="driver-label">Driver:</span>
        <span class="driver-name">{{ ride.driver }}</span>
      </div>
    </div>
  `,
  styles: [`
    .ride-card {
      background: #f8fafc;
      border-radius: 12px;
      padding: 1.25rem;
      border: 1px solid #e2e8f0;
      transition: all 0.2s;

      &:hover {
        border-color: #cbd5e1;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }
    }

    .ride-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .ride-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;

      &.passenger {
        background-color: #dbeafe;
        color: #1e40af;
      }

      &.driver {
        background-color: #dcfce7;
        color: #166534;
      }
    }

    .ride-date {
      color: #64748b;
      font-size: 0.875rem;
      flex: 1;
    }

    .ride-price {
      font-weight: 700;
      color: #0f172a;
      font-size: 1rem;
    }

    .ride-route {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .location {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex: 1;
    }

    .location-icon {
      width: 16px;
      height: 16px;

      &.start {
        color: #3b82f6;
      }

      &.end {
        color: #10b981;
      }
    }

    .location-text {
      font-size: 0.95rem;
      font-weight: 500;
      color: #1e293b;
    }

    .route-arrow {
      color: #94a3b8;
      font-size: 1.25rem;
    }

    .ride-details {
      display: flex;
      gap: 1.5rem;
      margin-bottom: 0.75rem;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      color: #64748b;
      font-size: 0.875rem;
    }

    .detail-icon {
      width: 16px;
      height: 16px;
      stroke-width: 2;
    }

    .ride-driver {
      padding-top: 0.75rem;
      border-top: 1px solid #e2e8f0;
      font-size: 0.875rem;

      .driver-label {
        color: #64748b;
        margin-right: 0.5rem;
      }

      .driver-name {
        color: #1e293b;
        font-weight: 500;
      }
    }
  `]
  , imports: [CommonModule]
})
export class RideCard {
  @Input() ride!: Ride;
}