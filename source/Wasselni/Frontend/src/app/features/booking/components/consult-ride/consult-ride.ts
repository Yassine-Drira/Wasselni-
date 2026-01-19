import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RideService } from '../../../../services/ride.service';
import { ReservationService } from '../../../../services/reservation.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConversationService } from '../../../../core/services/conversation-service';

interface RideDetail {
  id: number;
  departure: string;
  destination: string;
  date: string;
  time: string;
  seats: number;
  price: number;
  payment: string;
  description: string;
  distance: number;
  filters: string[];
  driver: {
    id: number,
    name: string;
    photo: string;
    avatar?: string;
    rating: number;
    ridesCount: number;
    verified: boolean;
  };
  departureTime?: string;
  departureCity?: string;
  departureAddress?: string;
  arrivalTime?: string;
  arrivalCity?: string;
  arrivalAddress?: string;
  duration?: string;
  maxPassengers?: number;
  car?: { model: string; color: string };
  features?: { noSmoking: boolean };
}

@Component({
  selector: 'app-consult-ride',
  templateUrl: './consult-ride.html',
  styleUrls: ['./consult-ride.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class ConsultRide implements OnInit {
  ride: RideDetail | null = null;
  rideId: number = 0;
  seatsSelected: number = 1;
  passengerCount: number = 1;
  isLoading = false;
  isBooking = false;
  error: string = '';
  isOwnRide: boolean = false; // Flag to check if current user is the driver
  
  // Booking request status
  bookingStatus: 'none' | 'pending' | 'confirmed' | 'denied' = 'none';
  denialReason: string = '';
  reservationId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private rideService: RideService,
    private reservationService: ReservationService,
    private conversationService: ConversationService
  ) {}

  ngOnInit(): void {
    this.rideId = Number(this.route.snapshot.paramMap.get('id')) || 0;
    if (this.rideId) {
      this.loadRideDetails();
      this.checkBookingStatus();
    } else {
      this.router.navigate(['/find-ride']);
    }
  }

  /**
   * Check if user has existing booking for this ride
   */
  checkBookingStatus(): void {
    // For demo: simulate checking booking status
    // In production, call API: GET /api/reservations/status?publication_id={rideId}&passenger_id={userId}
    const storedStatus = sessionStorage.getItem(`booking_status_${this.rideId}`);
    const storedReservationId = sessionStorage.getItem(`reservation_id_${this.rideId}`);
    const storedDenialReason = sessionStorage.getItem(`denial_reason_${this.rideId}`);

    if (storedStatus) {
      this.bookingStatus = storedStatus as 'none' | 'pending' | 'confirmed' | 'denied';
      if (storedReservationId) {
        this.reservationId = Number(storedReservationId);
      }
      if (storedDenialReason) {
        this.denialReason = storedDenialReason;
      }
    }
  }

  loadRideDetails(): void {
    this.isLoading = true;
    this.rideService.getRideById(this.rideId).subscribe({
      next: (rideData: any) => {
        if (rideData) {
          this.ride = this.mapRideData(rideData);
          this.isOwnRide = rideData.is_own_ride || false;
        }
        this.isLoading = false;
        if (!this.ride) {
          this.error = 'Ride not found';
        }
      },
      error: (err) => {
        console.error('Error loading ride:', err);
        this.error = 'Failed to load ride details';
        this.isLoading = false;
      }
    });
  }

  /**
   * Map backend ride data to UI properties
   */
  private mapRideData(ride: any): RideDetail {
    return {
      ...ride,
      departureTime: ride.time || '',
      departureCity: ride.departure || '',
      departureAddress: ride.departure || '',
      arrivalTime: this.calculateArrivalTime(ride.time, 45),
      arrivalCity: ride.destination || '',
      arrivalAddress: ride.destination || '',
      duration: '45 min',
      maxPassengers: 4,
      car: { model: 'Vehicle', color: 'Unknown' },
      features: { noSmoking: true }
    };
  }

  /**
   * Calculate arrival time based on departure time
   */
  private calculateArrivalTime(departureTime: string, minutesDuration: number): string {
    if (!departureTime) return '';
    try {
      const [hours, minutes] = departureTime.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes + minutesDuration;
      const arrivalHours = Math.floor(totalMinutes / 60) % 24;
      const arrivalMinutes = totalMinutes % 60;
      return `${String(arrivalHours).padStart(2, '0')}:${String(arrivalMinutes).padStart(2, '0')}`;
    } catch {
      return '';
    }
  }

  /**
   * Format rating to 1 decimal
   */
  formatRating(rating: number | undefined): string {
    if (!rating || isNaN(rating)) return '4.9';
    return Number(rating).toFixed(1);
  }

  /**
   * Format date: "Dec 10, 2025"
   */
  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  /**
   * Format time: "2:30 PM" or "11:00 PM"
   */
  formatTime(timeStr: string): string {
    if (!timeStr) return '';
    
    // Handle ISO date string
    if (timeStr.includes('T')) {
      const date = new Date(timeStr);
      const hours = date.getHours();
      const minutes = date.getMinutes();
      const period = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
    }
    
    // Handle HH:MM format
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return timeStr;
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
  }

  /**
   * Submit reservation
   */
  onReserve(): void {
    if (!this.ride || this.passengerCount < 1) {
      this.error = 'Please select number of passengers';
      return;
    }

    // Check if booking already exists
    if (this.bookingStatus === 'pending') {
      alert('You already have a pending booking request for this ride.');
      return;
    }

    if (this.bookingStatus === 'denied') {
      alert(`Your previous booking was denied: ${this.denialReason}`);
      return;
    }

    sessionStorage.setItem('rideToBook', JSON.stringify({
      publication_id: this.ride.id,
      seatsSelected: this.passengerCount,
      rideDetails: this.ride
    }));

    this.router.navigate(['/booking/confirm', this.ride.id]);
  }

  /**
   * Navigate to payment if booking confirmed
   */
  proceedToPayment(): void {
    if (this.bookingStatus !== 'confirmed') {
      alert('Please wait for driver confirmation before proceeding to payment.');
      return;
    }

    if (!this.reservationId) {
      alert('Reservation ID not found.');
      return;
    }

    sessionStorage.setItem('reservationId', this.reservationId.toString());
    sessionStorage.setItem('bookingTotal', (this.ride!.price * this.passengerCount).toString());
    sessionStorage.setItem('driverConfirmed', 'true');

    this.router.navigate(['/booking/payment']);
  }

  /**
   * Contact driver
   */
  sendMessageToDriver(driverId: number) {
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  if (!currentUser?.id) {
    console.error('Current user ID not found in localStorage');
    return;
  }

  const currentUserId = currentUser.id;

  // Call the ConversationService to create/get conversation
  this.conversationService.addConversation(currentUserId, driverId)
    .subscribe({
      next: (conversation) => {
        console.log('Conversation created or retrieved:', conversation);
        // Optionally, navigate to messaging page or open chat
        this.router.navigate(['/messages']);
      },
      error: (err) => {
        console.error('Failed to create conversation:', err);
      }
    });
}

  /**
   * View booking requests for this ride (driver only)
   */
  viewBookings(): void {
    if (!this.ride) return;
    // Navigate to driver's activity/requests page
    this.router.navigate(['/activity']);
  }

  /**
   * Report ride
   */
  reportRide(): void {
    if (!this.ride) return;
    alert('Report functionality not implemented yet');
  }

  goBack(): void {
    this.router.navigate(['/find-ride']);
  }
}

/* OLD CODE - DELETE BELOW
  loadRideData(): void {
    const bookingData = this.bookingService.getBookingData();
    console.log('Booking in memory:', bookingData);

    if (bookingData && bookingData.ride) {
      this.ride = bookingData.ride;
    } else {
      this.loadRideFromBackend(this.rideId);
    }
  }

  mapToRideDetails(ride: any): RideDetails {
    return {
      id: ride.id,
      departureTime: ride.time,
      arrivalTime: this.calculateArrivalTime(ride.time, ride.duration),
      duration: ride.duration || '1h50',
      departureCity: ride.departure,
      departureAddress: ride.departureAddress || '',
      arrivalCity: ride.destination,
      arrivalAddress: ride.arrivalAddress || '',
      date: ride.date || 'Vendredi 28 novembre',
      price: ride.price,
      driver: {
        id: ride.driverId,
        name: ride.driverName || 'Conducteur',
        rating: ride.rating || 5,
        reviews: ride.reviews || 1,
        verified: ride.verified || true,
        avatar: ride.driverAvatar
      },
      car: {
        model: ride.carModel || 'Voiture',
        color: ride.carColor || 'Gris'
      },
      maxPassengers: ride.maxPassengers || 4,
      availableSeats: ride.seats,
      features: {
        noSmoking: ride.filters?.noSmoking || false,
        music: ride.filters?.music || false,
        animals: ride.filters?.animals || false,
        ac: ride.filters?.ac || false,
        plugs: ride.filters?.plugs || false,
        luggage: ride.filters?.luggage || false,
        stops: ride.filters?.stops || false,
        disabled: ride.filters?.disabled || false,
        recliningSeats: ride.filters?.recliningSeats || false,
        max2: ride.filters?.max2 || false,
        instantBooking: ride.filters?.instantBooking || false,
        femmes: ride.filters?.femmes || false
      }
    };
  }

  calculateArrivalTime(departureTime: string, duration: string): string {
    return '20:50'; // logique simplifiée
  }

  loadRideFromBackend(id: string): void {
    if (!id) {
      this.router.navigate(['/find-ride']);
      return;
    }

    this.bookingService.getRideById(id).subscribe({
      next: (rideData: any) => {
        console.log('Ride backend raw:', rideData);
        this.ride = this.mapToRideDetails(rideData);
        console.log('Ride mapped:', this.ride);
        this.bookingService.setBookingData({ ride: this.ride, passengerCount: 1 });
      },
      error: (err: any) => {
        console.error('Erreur chargement ride:ooouff', err);
        this.router.navigate(['/find-ride']); // retourne aux résultats
      }
    });
  }

  onReserve(): void {
    this.bookingService.setBookingData({
      ride: this.ride,
      passengerCount: this.passengerCount
    });
    this.router.navigate(['/booking/confirm']);
  }

  contactDriver(): void {
    console.log('Contacter le conducteur');
  }

  reportRide(): void {
    console.log('Signaler le trajet');
  }
*/
