import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, interval } from 'rxjs';
import { switchMap, startWith } from 'rxjs/operators';

export interface BookingStep {
  name: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  timestamp: string | null;
  description: string;
  action_required?: boolean;
  deadline?: string | null;
}

export interface BookingProgress {
  reservation_id: number;
  current_status: string;
  steps: BookingStep[];
  ride_info: {
    route: string;
    date: string;
    time: string;
    seats: number;
    total_amount: number;
  };
  cancelled?: boolean;
  cancelled_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookingProgressService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  /**
   * Get booking progress with all steps
   */
  getProgress(reservationId: number): Observable<BookingProgress> {
    return this.http.get<BookingProgress>(`${this.apiUrl}/bookings/progress/${reservationId}`);
  }

  /**
   * Poll for booking progress updates every 30 seconds
   */
  pollProgress(reservationId: number): Observable<BookingProgress> {
    return interval(30000).pipe(
      startWith(0),
      switchMap(() => this.getProgress(reservationId))
    );
  }

  /**
   * Get status color for UI
   */
  getStatusColor(status: string): string {
    switch (status) {
      case 'COMPLETED':
        return '#10b981'; // green
      case 'IN_PROGRESS':
        return '#3b82f6'; // blue
      case 'FAILED':
      case 'CANCELLED':
        return '#ef4444'; // red
      case 'PENDING':
      default:
        return '#9ca3af'; // gray
    }
  }

  /**
   * Get status icon
   */
  getStatusIcon(status: string): string {
    switch (status) {
      case 'COMPLETED':
        return '✓';
      case 'IN_PROGRESS':
        return '⟳';
      case 'FAILED':
        return '✗';
      case 'CANCELLED':
        return '⊘';
      case 'PENDING':
      default:
        return '○';
    }
  }

  /**
   * Calculate time remaining for deadline
   */
  getTimeRemaining(deadline: string): string {
    const now = new Date().getTime();
    const target = new Date(deadline).getTime();
    const diff = target - now;

    if (diff <= 0) return 'Expired';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  }

  /**
   * Check if deadline is urgent (less than 3 hours)
   */
  isDeadlineUrgent(deadline: string): boolean {
    const now = new Date().getTime();
    const target = new Date(deadline).getTime();
    const diff = target - now;
    const hoursRemaining = diff / (1000 * 60 * 60);
    
    return hoursRemaining > 0 && hoursRemaining < 3;
  }
}
