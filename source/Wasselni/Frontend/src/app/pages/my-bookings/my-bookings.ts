import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReservationService, ReservationWithRideDetails } from '../../services/reservation.service';
import { NavbarComponent } from '../../shared/components/Landing-pageSub/navbar/navbar';
import { FooterComponent } from '../../shared/components/Landing-pageNotSub/footer/footer';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, NavbarComponent, FooterComponent],
  template: `
    <app-navbar></app-navbar>
    
    <div class="my-bookings-container">
      <div class="container mx-auto px-4 py-8">
        <h1 class="text-3xl font-bold mb-6">My Bookings</h1>

        <div *ngIf="isLoading" class="text-center py-12">
          <div class="spinner-border" role="status">
            <span class="sr-only">Loading...</span>
          </div>
        </div>

        <div *ngIf="!isLoading && bookings.length === 0" class="text-center py-12">
          <p class="text-gray-500 mb-4">You don't have any bookings yet</p>
          <button (click)="router.navigate(['/find-ride'])" class="btn btn-primary">
            Find a Ride
          </button>
        </div>

        <div *ngIf="!isLoading && bookings.length > 0" class="space-y-4">
          <div *ngFor="let booking of bookings" 
               class="booking-card border rounded-lg p-6 shadow hover:shadow-lg transition"
               [ngClass]="{
                 'border-yellow-400': booking.status.toUpperCase() === 'PENDING',
                 'border-green-400': booking.status.toUpperCase() === 'CONFIRMED',
                 'border-red-400': booking.status.toUpperCase() === 'CANCELED' || booking.status.toUpperCase() === 'REJECTED',
                 'border-blue-400': booking.status.toUpperCase() === 'COMPLETED'
               }">
            
            <div class="flex justify-between items-start mb-4">
              <div class="flex-1">
                <h3 class="text-xl font-semibold mb-2">
                  {{ booking.depart }} → {{ booking.arrivee }}
                </h3>
                <p class="text-gray-600">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline; vertical-align: middle; margin-right: 4px;">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  {{ booking.date_depart | date:'MMM d, y' }} at {{ booking.time_depart }}
                </p>
                <p class="text-gray-600">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline; vertical-align: middle; margin-right: 4px;">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  Driver: {{ booking.driver_name }}
                </p>
                <p class="text-gray-600">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline; vertical-align: middle; margin-right: 4px;">
                    <path d="M5 12h14"></path>
                    <path d="M12 5l7 7-7 7"></path>
                  </svg>
                  Seats: {{ booking.seats }}
                </p>
                <p class="text-gray-700 font-semibold mt-2">
                  Total: {{ booking.price_per_passenger * booking.seats }} TND
                </p>
              </div>

              <div class="ml-4">
                <span class="status-badge px-4 py-2 rounded-full text-sm font-semibold"
                      [ngClass]="{
                        'bg-yellow-100 text-yellow-800': booking.status.toUpperCase() === 'PENDING',
                        'bg-green-100 text-green-800': booking.status.toUpperCase() === 'CONFIRMED',
                        'bg-red-100 text-red-800': booking.status.toUpperCase() === 'CANCELED' || booking.status.toUpperCase() === 'REJECTED',
                        'bg-blue-100 text-blue-800': booking.status.toUpperCase() === 'COMPLETED'
                      }">
                  {{ getStatusLabel(booking.status) }}
                </span>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex gap-3 mt-4">
              <!-- Cancel button - only for PENDING or CONFIRMED bookings -->
              <button *ngIf="booking.status.toUpperCase() === 'PENDING' || booking.status.toUpperCase() === 'CONFIRMED'" 
                      (click)="cancelBooking(booking)"
                      class="btn bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg">
                Cancel Booking
              </button>

              <!-- View Details -->
              <button (click)="viewDetails(booking)"
                      class="btn bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg">
                View Details
              </button>
            </div>

            <!-- Status Messages -->
            <div *ngIf="booking.status.toUpperCase() === 'PENDING'" class="mt-4 p-3 bg-yellow-50 rounded text-sm text-yellow-800">
              Waiting for driver confirmation. You'll be notified once the driver accepts your request.
            </div>
            
            <div *ngIf="booking.status.toUpperCase() === 'CONFIRMED'" class="mt-4 p-3 bg-green-50 rounded text-sm text-green-800">
              Your booking is confirmed! The driver has accepted your request.
            </div>
            
            <div *ngIf="booking.status.toUpperCase() === 'REJECTED'" class="mt-4 p-3 bg-red-50 rounded text-sm text-red-800">
              Your booking was declined by the driver.
            </div>
            
            <div *ngIf="booking.status === 'REJECTED'" class="mt-4 p-3 bg-red-50 rounded text-sm text-red-800">
              Unfortunately, the driver declined your booking request.
            </div>

            <div *ngIf="booking.status === 'COMPLETED'" class="mt-4 p-3 bg-blue-50 rounded text-sm text-blue-800">
              This ride has been completed. Thank you for traveling with us!
            </div>
          </div>
        </div>
      </div>
    </div>

    <app-footer></app-footer>
  `,
  styles: [`
    .my-bookings-container {
      min-height: calc(100vh - 200px);
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    .booking-card {
      background: white;
      transition: all 0.3s ease;
    }

    .booking-card:hover {
      transform: translateY(-2px);
    }

    .btn {
      transition: all 0.2s ease;
      border: none;
      cursor: pointer;
    }

    .btn:hover {
      transform: scale(1.05);
    }

    .spinner-border {
      display: inline-block;
      width: 3rem;
      height: 3rem;
      vertical-align: text-bottom;
      border: 0.25em solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: spinner-border 0.75s linear infinite;
    }

    @keyframes spinner-border {
      to { transform: rotate(360deg); }
    }
  `]
})
export class MyBookingsComponent implements OnInit {
  bookings: ReservationWithRideDetails[] = [];
  isLoading = true;

  constructor(
    private reservationService: ReservationService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.isLoading = true;
    this.reservationService.getMyReservations().subscribe({
      next: (data) => {
        this.bookings = data;
        this.isLoading = false;
        console.log('📋 Loaded bookings:', data);
      },
      error: (err) => {
        console.error('Error loading bookings:', err);
        this.isLoading = false;
        alert('Failed to load bookings. Please try again.');
      }
    });
  }

  getStatusLabel(status: string): string {
    const statusUpper = status?.toUpperCase() || '';
    const labels: Record<string, string> = {
      'PENDING': 'Pending',
      'ACCEPTED': 'Accepted',
      'CONFIRMED': 'Confirmed',
      'REJECTED': 'Declined',
      'CANCELED': 'Canceled',
      'COMPLETED': 'Completed',
      'AWAITING_PAYMENT': 'Awaiting Payment'
    };
    return labels[statusUpper] || status;
  }

  proceedToPayment(booking: ReservationWithRideDetails): void {
    // Store booking info in sessionStorage for payment page
    sessionStorage.setItem('paymentBooking', JSON.stringify({
      reservationId: booking.id,
      publicationId: booking.publication_id,
      depart: booking.depart,
      arrivee: booking.arrivee,
      date: booking.date_depart,
      time: booking.time_depart,
      seats: booking.seats,
      pricePerSeat: booking.price_per_passenger,
      totalAmount: booking.price_per_passenger * booking.seats,
      driverName: booking.driver_name
    }));

    // Navigate to payment page
    this.router.navigate(['/payment']);
  }

  cancelBooking(booking: ReservationWithRideDetails): void {
    if (confirm(`Are you sure you want to cancel your booking from ${booking.depart} to ${booking.arrivee}?`)) {
      this.reservationService.cancelReservation(booking.id).subscribe({
        next: () => {
          alert('✅ Booking canceled successfully');
          this.loadBookings(); // Refresh list
        },
        error: (err) => {
          console.error('Error canceling booking:', err);
          alert('Failed to cancel booking. Please try again.');
        }
      });
    }
  }

  viewDetails(booking: ReservationWithRideDetails): void {
    // Navigate to booking details or ride consult page
    this.router.navigate(['/booking/consult', booking.publication_id]);
  }
}
