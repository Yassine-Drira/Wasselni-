import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingProgressService, BookingProgress, BookingStep } from '../../../services/booking-progress.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-booking-progress',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="booking-progress-container" *ngIf="progress">
      <!-- Header -->
      <div class="progress-header">
        <h2>Booking Progress</h2>
        <div class="status-badge" [ngClass]="'status-' + progress.current_status.toLowerCase()">
          {{ getStatusLabel(progress.current_status) }}
        </div>
      </div>

      <!-- Ride Info Summary -->
      <div class="ride-summary">
        <div class="route">{{ progress.ride_info.route }}</div>
        <div class="details">
          <span>{{ formatDate(progress.ride_info.date) }}</span>
          <span class="separator">•</span>
          <span>{{ progress.ride_info.time }}</span>
          <span class="separator">•</span>
          <span class="seats">{{ progress.ride_info.seats }} seat(s)</span>
          <span class="separator">•</span>
          <span class="amount">{{ progress.ride_info.total_amount }} TND</span>
        </div>
      </div>

      <!-- Progress Steps -->
      <div class="progress-steps">
        <div 
          *ngFor="let step of progress.steps; let i = index; let last = last"
          class="progress-step"
          [ngClass]="'step-' + step.status.toLowerCase()"
        >
          <!-- Step Icon -->
          <div class="step-icon-container">
            <div class="step-icon" [style.background-color]="getStepColor(step.status)">
              {{ getStepIcon(step.status) }}
            </div>
            <div *ngIf="!last" class="step-line" [ngClass]="{'active': isStepActive(i)}"></div>
          </div>

          <!-- Step Content -->
          <div class="step-content">
            <div class="step-header">
              <h3>{{ step.name }}</h3>
              <span class="step-time" *ngIf="step.timestamp">
                {{ formatTimestamp(step.timestamp) }}
              </span>
            </div>
            
            <p class="step-description">{{ step.description }}</p>

            <!-- Action Required Alert -->
            <div class="action-alert" *ngIf="step.action_required && step.deadline">
              <div class="alert-icon">⚠️</div>
              <div class="alert-content">
                <div class="alert-title">Action Required</div>
                <div class="alert-message" [ngClass]="{'urgent': isUrgent(step.deadline)}">
                  {{ getTimeRemaining(step.deadline) }}
                </div>
                <button class="action-button" (click)="navigateToPayment()">
                  Complete Payment Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Cancellation Info -->
      <div class="cancellation-notice" *ngIf="progress.cancelled">
        <div class="notice-icon">ℹ️</div>
        <div class="notice-content">
          <strong>Booking Cancelled</strong>
          <p>This booking was cancelled on {{ formatTimestamp(progress.cancelled_at!) }}</p>
        </div>
      </div>

      <!-- Auto-refresh indicator -->
      <div class="auto-refresh">
        <span class="refresh-icon">⟳</span> Updates automatically every 30 seconds
      </div>
    </div>
  `,
  styles: [`
    .booking-progress-container {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      max-width: 800px;
      margin: 0 auto;
    }

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 2px solid #e5e7eb;
    }

    .progress-header h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      color: #1f2937;
    }

    .status-badge {
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-pending { background: #fef3c7; color: #92400e; }
    .status-confirmed { background: #dbeafe; color: #1e40af; }
    .status-completed { background: #d1fae5; color: #065f46; }
    .status-rejected { background: #fee2e2; color: #991b1b; }
    .status-canceled { background: #f3f4f6; color: #4b5563; }

    .ride-summary {
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 32px;
      border-left: 4px solid #3b82f6;
    }

    .route {
      font-size: 20px;
      font-weight: 700;
      color: #1e40af;
      margin-bottom: 8px;
    }

    .details {
      display: flex;
      gap: 8px;
      align-items: center;
      color: #4b5563;
      font-size: 14px;
    }

    .separator {
      color: #9ca3af;
    }

    .amount {
      color: #1e40af;
      font-weight: 700;
    }

    .progress-steps {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .progress-step {
      display: flex;
      gap: 16px;
      position: relative;
    }

    .step-icon-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
    }

    .step-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      color: white;
      font-weight: bold;
      z-index: 1;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .step-line {
      width: 2px;
      flex: 1;
      background: #e5e7eb;
      margin-top: 4px;
      min-height: 40px;
    }

    .step-line.active {
      background: #3b82f6;
    }

    .step-content {
      flex: 1;
      padding-bottom: 8px;
    }

    .step-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .step-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
    }

    .step-time {
      font-size: 13px;
      color: #6b7280;
    }

    .step-description {
      margin: 0;
      color: #4b5563;
      font-size: 14px;
      line-height: 1.6;
    }

    .action-alert {
      display: flex;
      gap: 12px;
      background: #fffbeb;
      border: 2px solid #fbbf24;
      border-radius: 8px;
      padding: 16px;
      margin-top: 12px;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { border-color: #fbbf24; }
      50% { border-color: #f59e0b; }
    }

    .action-alert.urgent {
      background: #fef2f2;
      border-color: #ef4444;
      animation: urgentPulse 1s infinite;
    }

    @keyframes urgentPulse {
      0%, 100% { border-color: #ef4444; }
      50% { border-color: #dc2626; }
    }

    .alert-icon {
      font-size: 24px;
    }

    .alert-content {
      flex: 1;
    }

    .alert-title {
      font-weight: 700;
      color: #92400e;
      margin-bottom: 4px;
    }

    .alert-message {
      color: #b45309;
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 12px;
    }

    .alert-message.urgent {
      color: #dc2626;
      font-size: 16px;
    }

    .action-button {
      background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .action-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
    }

    .cancellation-notice {
      display: flex;
      gap: 12px;
      background: #f3f4f6;
      border-left: 4px solid #6b7280;
      padding: 16px;
      border-radius: 8px;
      margin-top: 24px;
    }

    .notice-icon {
      font-size: 24px;
    }

    .notice-content strong {
      display: block;
      color: #1f2937;
      margin-bottom: 4px;
    }

    .notice-content p {
      margin: 0;
      color: #6b7280;
      font-size: 14px;
    }

    .auto-refresh {
      text-align: center;
      color: #9ca3af;
      font-size: 13px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
    }

    .refresh-icon {
      display: inline-block;
      animation: rotate 2s linear infinite;
    }

    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `]
})
export class BookingProgressComponent implements OnInit, OnDestroy {
  @Input() reservationId!: number;
  
  progress: BookingProgress | null = null;
  private subscription?: Subscription;

  constructor(private progressService: BookingProgressService) {}

  ngOnInit() {
    if (this.reservationId) {
      // Start polling for updates
      this.subscription = this.progressService.pollProgress(this.reservationId)
        .subscribe({
          next: (progress) => {
            this.progress = progress;
          },
          error: (err) => {
            console.error('Error fetching progress:', err);
          }
        });
    }
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  getStepColor(status: string): string {
    return this.progressService.getStatusColor(status);
  }

  getStepIcon(status: string): string {
    return this.progressService.getStatusIcon(status);
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'PENDING': 'Pending',
      'CONFIRMED': 'Confirmed',
      'COMPLETED': 'Completed',
      'REJECTED': 'Rejected',
      'CANCELED': 'Cancelled'
    };
    return labels[status] || status;
  }

  isStepActive(stepIndex: number): boolean {
    if (!this.progress) return false;
    const currentStep = this.progress.steps[stepIndex];
    const nextStep = this.progress.steps[stepIndex + 1];
    return currentStep.status === 'COMPLETED' && 
           (nextStep?.status === 'IN_PROGRESS' || nextStep?.status === 'COMPLETED');
  }

  getTimeRemaining(deadline: string): string {
    return this.progressService.getTimeRemaining(deadline);
  }

  isUrgent(deadline: string): boolean {
    return this.progressService.isDeadlineUrgent(deadline);
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  navigateToPayment() {
    if (this.progress) {
      window.location.href = `/payment?reservation_id=${this.progress.reservation_id}`;
    }
  }
}
