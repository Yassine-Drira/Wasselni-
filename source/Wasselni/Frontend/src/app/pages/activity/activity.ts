import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationService, DriverRide } from '../../services/reservation.service';
import { AuthService } from '../../core/services/auth-service';
import { Router } from '@angular/router';
import { interval, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NavbarComponent } from '../../shared/components/Landing-pageSub/navbar/navbar';
import { FooterComponent } from '../../shared/components/Landing-pageNotSub/footer/footer';
interface PendingRequest {
  id: number;
  publication_id: number;
  passenger_name: string;
  passenger_email: string;
  passenger_photo: string;
  passenger_phone: string;
  depart: string;
  arrivee: string;
  date_depart: string;
  time_depart: string;
  seats: number;
  status: string;
  created_at: string;
}

@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [CommonModule,NavbarComponent,FooterComponent],
  templateUrl: './activity.html',
  styleUrls: ['./activity.css']
})
export class Activity implements OnInit, OnDestroy {
  pendingRequests: PendingRequest[] = [];
  confirmedBookings: PendingRequest[] = [];
  currentUserRole: string | null = null;
  driverRides: DriverRide[] = [];
  ridesLoading = false;
  
  isLoading = false;
  isEmpty = false;
  
  private destroy$ = new Subject<void>();
  private selectedRequest: PendingRequest | null = null;

  constructor(
    private reservationService: ReservationService,
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {
    // Get current user role
    this.authService.currentUser$.pipe(takeUntil(this.destroy$)).subscribe(user => {
      this.currentUserRole = user?.role || null;
      if (this.currentUserRole === 'DRIVER') {
        this.loadPendingRequests();
        this.loadDriverRides();
      }
    });
    
    // Refresh every 30 seconds for real-time updates
    interval(30000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadPendingRequests();
        this.loadDriverRides();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load pending booking requests for the driver
   */
  loadPendingRequests(): void {
    this.isLoading = true;
    
    this.reservationService.getPendingRequests().subscribe({
      next: (requests) => {
        this.pendingRequests = requests || [];
        this.isLoading = false;
        this.updateEmptyState();
      },
      error: (err) => {
        console.error('Error loading pending requests:', err);
        this.isLoading = false;
        this.updateEmptyState();
      }
    });
  }

  /**
   * Load rides created by the driver
   */
  loadDriverRides(): void {
    this.ridesLoading = true;
    this.reservationService.getMyRides().subscribe({
      next: (rides) => {
        this.driverRides = rides || [];
        this.ridesLoading = false;
        this.updateEmptyState();
      },
      error: (err) => {
        console.error('Error loading driver rides:', err);
        this.ridesLoading = false;
        this.updateEmptyState();
      }
    });
  }

  /**
   * Accept a booking request
   */
  acceptBooking(reservation: PendingRequest): void {
    if (confirm(`Accept booking from ${reservation.passenger_name}?`)) {
      console.log('Accepting reservation:', reservation.id);
      this.reservationService.acceptReservation(reservation.id).subscribe({
        next: (response) => {
          console.log('Accept response:', response);
          alert(`✅ Booking confirmed! ${reservation.passenger_name} has been notified. Seat reserved.`);
          
          // Move to confirmed list
          this.pendingRequests = this.pendingRequests.filter(r => r.id !== reservation.id);
          this.confirmedBookings.push(reservation);
          
          // Reload to refresh counts
          this.loadPendingRequests();
        },
        error: (err) => {
          console.error('Error accepting booking:', err);
          console.error('Error details:', err.error);
          console.error('Status:', err.status);
          alert(`Failed to accept booking: ${err.error?.error || err.message || 'Unknown error'}`);
        }
      });
    }
  }

  /**
   * Reject a booking request
   */
  rejectBooking(reservation: PendingRequest): void {
    const reason = prompt(`Why are you rejecting the booking from ${reservation.passenger_name}?`);
    
    if (reason !== null) {
      console.log('Rejecting reservation:', reservation.id);
      this.reservationService.rejectReservation(reservation.id).subscribe({
        next: () => {
          console.log('Reject successful');
          alert(`Booking declined. ${reservation.passenger_name} has been notified.`);
          this.pendingRequests = this.pendingRequests.filter(r => r.id !== reservation.id);
          this.loadPendingRequests();
        },
        error: (err) => {
          console.error('Error rejecting booking:', err);
          console.error('Error details:', err.error);
          console.error('Status:', err.status);
          alert(`Failed to reject booking: ${err.error?.error || err.message || 'Unknown error'}`);
        }
      });
    }
  }

  /**
   * Cancel a ride (driver)
   */
  cancelRide(ride: DriverRide): void {
    if (confirm(`Cancel your ride ${ride.depart} → ${ride.arrivee}? This will cancel pending/confirmed reservations.`)) {
      this.reservationService.cancelRide(ride.id).subscribe({
        next: () => {
          alert('Ride canceled and reservations notified.');
          this.driverRides = this.driverRides.filter((r: DriverRide) => r.id !== ride.id);
        },
        error: (err) => {
          console.error('Error canceling ride:', err);
          alert('Failed to cancel ride.');
        }
      });
    }
  }

  /**
   * Quick edit ride (date/time/price)
   */
  quickEditRide(ride: DriverRide): void {
    const newDate = prompt('Update date (YYYY-MM-DD) or leave blank', ride.date_depart);
    const newTime = prompt('Update time (HH:MM) or leave blank', ride.time_depart?.substring(0,5));
    const newPrice = prompt('Update price per passenger or leave blank', ride.price_per_passenger?.toString());

    const payload: any = {};
    if (newDate && newDate !== ride.date_depart) payload.date = newDate;
    if (newTime && newTime !== ride.time_depart) payload.time = newTime;
    if (newPrice && newPrice !== ride.price_per_passenger?.toString()) payload.price = Number(newPrice);

    if (Object.keys(payload).length === 0) return;

    this.reservationService.updateRide(ride.id, payload).subscribe({
      next: () => {
        alert('Ride updated.');
        this.loadDriverRides();
      },
      error: (err) => {
        console.error('Error updating ride:', err);
        alert('Failed to update ride.');
      }
    });
  }

  /**
   * View ride details
   */
  viewRideDetails(rideId: number): void {
    // Navigate to ride details or payment page
    this.router.navigate(['/booking/consult', rideId]);
  }

  /**
   * Format date for display
   */
  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Format time for display
   */
  formatTime(timeStr: string): string {
    if (!timeStr) return '';
    return timeStr.substring(0, 5); // HH:MM
  }

  /**
   * Get time difference (e.g., "2 hours ago")
   */
  getTimeDifference(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }

  private updateEmptyState(): void {
    this.isEmpty =
      (this.pendingRequests.length === 0) &&
      (this.driverRides.length === 0) &&
      (this.confirmedBookings.length === 0);
  }
}
