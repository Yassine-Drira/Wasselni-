import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ReservationService } from '../../../../services/reservation.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-confirm-booking',
  standalone: true,
  templateUrl: './confirm-booking.html',
  styleUrls: ['./confirm-booking.css'],
  imports: [CommonModule, FormsModule]
})
export class ConfirmBooking implements OnInit {
  rideData: any = null;
  seatsSelected: number = 1;
  message: string = 'Hello, I would like to join this ride and I am flexible on timing.';
  
  isLoading = false;
  isSubmitting = false;
  error: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    // Get data from sessionStorage (passed from consult-ride component)
    const storedData = sessionStorage.getItem('rideToBook');
    
    if (storedData) {
      this.rideData = JSON.parse(storedData);
      this.seatsSelected = this.rideData.seatsSelected || 1;
    } else {
      this.error = 'Ride information not found. Please select a ride again.';
    }
  }

  /**
   * Submit the booking request
   */
  submitBooking(): void {
    if (!this.rideData || !this.message.trim()) {
      this.error = 'Please fill in the message field';
      return;
    }

    this.isSubmitting = true;

    const bookingRequest = {
      publication_id: this.rideData.publication_id,
      seats: this.seatsSelected
    };

    this.reservationService.createReservation(bookingRequest).subscribe({
      next: (response) => {
        console.log('Booking created successfully!', response);
        
        // Store the reservation ID and status for tracking
        const reservationId = response.reservation.id;
        sessionStorage.setItem('reservationId', reservationId);
        sessionStorage.setItem('bookingTotal', (this.rideData.rideDetails.price * this.seatsSelected).toString());
        sessionStorage.setItem('driverConfirmed', 'false');
        
        // Set booking status as PENDING for this ride
        sessionStorage.setItem(`booking_status_${this.rideData.publication_id}`, 'pending');
        sessionStorage.setItem(`reservation_id_${this.rideData.publication_id}`, reservationId);
        
        // Show success toast/notification
        alert(`Booking request sent successfully! Reservation ID: ${reservationId}\n\nThe driver has been notified. Waiting for response.`);

        // Redirect back to consult-ride to show pending status
        this.router.navigate(['/booking/consult', this.rideData.publication_id]);
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error('Error creating booking:', err);
        this.error = err.error?.error || 'Failed to create booking. Please try again.';
        this.isSubmitting = false;
      }
    });
  }

  goBack(): void {
    const rideId = this.rideData?.publication_id;
    if (rideId) {
      this.router.navigate(['/booking/consult', rideId]);
    } else {
      this.router.navigate(['/find-ride']);
    }
  }

  /**
   * Format rating to one decimal place with a sensible default
   */
  formatRating(rating: number | undefined): string {
    if (!rating || isNaN(rating)) return '4.9';
    return Number(rating).toFixed(1);
  }

  /**
   * Format date as "Dec 10, 2025"
   */
  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  /**
   * Format time to 12-hour clock with AM/PM
   */
  formatTime(timeStr: string): string {
    if (!timeStr) return '';

    // ISO datetime support
    if (timeStr.includes('T')) {
      const date = new Date(timeStr);
      if (isNaN(date.getTime())) return timeStr;
      const hours = date.getHours();
      const minutes = date.getMinutes();
      const period = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
    }

    // HH:mm format
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return timeStr;
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
  }
}
