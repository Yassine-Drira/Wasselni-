import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingService } from '../../booking/services/booking.service';
import { Router } from '@angular/router';
import { ConversationService } from '../../../core/services/conversation-service';

export interface Driver {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  bio?: string;
}
export interface Ride {
  id: string;
  departure: string;
  destination: string;
  date: string;
  time: string;
  seats: number;
  price: number;
  payment: string;
  description?: string;
  distance: number;
  status?: 'ACTIVE' | 'CANCELED' | 'COMPLETED';
  filters: {
    animals: boolean;
    luggage: boolean;
    smoker: boolean;
    ac: boolean;
    music: boolean;
    stops: boolean;
    disabled:boolean;
    plugs: boolean;        // <-- pour "Prises électriques"
    recliningSeats: boolean;
    max2:boolean;
    instantBooking:boolean;
    femmes:boolean;
  };
  driver?: {
    id: number;
    name: string;
    photo?: string;
    rating?: number;
    ridesCount?: number;
    verified?: boolean;
  };
}

@Component({
  selector: 'app-ride',
  standalone: true,
  imports:[CommonModule],
  templateUrl: './ride.html',
  styleUrls: ['./ride.css'],
})
export class RideComponent {
  @Input() ride: any;

  constructor(
    private router: Router,
    private bookingService: BookingService,
    private conversationService: ConversationService
  ) {}

  /**
   * Format rating to 1 decimal place
   */
  formatRating(rating: number | undefined): string {
    if (!rating) return '4.9';
    return rating.toFixed(1);
  }

  /**
   * Format date to readable format: "Dec 10, 2025"
   */
  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  }

  /**
   * Format time to 12-hour format: "2:30 PM"
   */
  formatTime(timeStr: string): string {
    if (!timeStr) return '';
    
    // Convert to string in case it's not
    const timeValue = String(timeStr);
    
    // Check if it's a valid time string
    if (!timeValue.includes(':')) {
      console.warn('Invalid time format:', timeStr);
      return '';
    }
    
    const parts = timeValue.split(':');
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    
    // Validate hours and minutes
    if (isNaN(hours) || isNaN(minutes)) {
      console.warn('Invalid time values:', timeStr);
      return '';
    }
    
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
  }

  /**
   * Get formatted date and time: "Dec 10 at 2:30 PM"
   */
  getFormattedDateTime(): string {
    if (!this.ride) return '';
    
    // Check if date exists and is valid
    if (!this.ride.date) {
      console.warn('Missing date in ride:', this.ride);
      return 'Date not available';
    }
    
    // Handle ISO date string (e.g., "2025-11-24T23:00:00.000Z")
    let dateObj: Date;
    const dateStr = String(this.ride.date);
    
    if (dateStr.includes('T')) {
      dateObj = new Date(dateStr);
    } else {
      // Handle regular date string (YYYY-MM-DD)
      dateObj = new Date(dateStr);
    }
    
    // Validate date object
    if (isNaN(dateObj.getTime())) {
      console.warn('Invalid date:', this.ride.date);
      return 'Invalid date';
    }
    
    // Format date
    const options: Intl.DateTimeFormatOptions = { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    };
    const formattedDate = dateObj.toLocaleDateString('en-US', options);
    
    // Format time
    let timeStr = '';
    if (this.ride.time) {
      const timeValue = String(this.ride.time);
      if (timeValue && timeValue.includes(':')) {
        timeStr = this.formatTime(timeValue);
      }
    } else if (dateStr.includes('T')) {
      // Extract time from ISO string
      const hours = dateObj.getHours();
      const minutes = dateObj.getMinutes();
      const period = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      timeStr = `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
    }
    
    return timeStr ? `${formattedDate} at ${timeStr}` : formattedDate;
  }

reserveRide(event?: Event): void {
  if (event) {
    event.stopPropagation();
  }
  if (!this.ride) return;

  // Navigate to consult page with ride ID
  const rideId = this.ride.id || Date.now().toString();
  this.router.navigate(['/booking/consult', rideId]);
}

  private estimateSpeed(): number {
  // Validate ride data exists
  if (!this.ride || !this.ride.distance) {
    return 60; // Default speed km/h
  }
  
  const distance = Number(this.ride.distance);
  
  // Validate distance is valid
  if (isNaN(distance) || distance <= 0) {
    return 60; // Default speed km/h
  }
  
  // Estimation automatique selon distance
  if (distance <= 50) return 40;
  if (distance <= 150) return 70;
  return 90;
}

calculateDuration(): string {
  // Validate ride data exists
  if (!this.ride || !this.ride.distance) {
    return '';
  }
  
  const distance = Number(this.ride.distance);
  
  // Validate distance is a valid number
  if (isNaN(distance) || distance <= 0) {
    return '';
  }
  
  const averageSpeed = this.estimateSpeed();
  const durationMinutes = (distance / averageSpeed) * 60;
  const hours = Math.floor(durationMinutes / 60);
  const minutes = Math.round(durationMinutes % 60);
  
  // Validate calculated values
  if (isNaN(hours) || isNaN(minutes)) {
    return '';
  }
  
  return `${hours}h${minutes.toString().padStart(2, '0')}`;
}

calculateArrivalTime(): string {
  const [hours, minutes] = this.ride.time.split(':').map(Number);

  // Utiliser estimateSpeed() pour calculer la durée
  const durationMinutes = (this.ride.distance / this.estimateSpeed()) * 60;

  // Calcul de l'heure d'arrivée
  const totalMinutes = hours * 60 + minutes + Math.round(durationMinutes);
  const arrivalHours = Math.floor(totalMinutes / 60) % 24;
  const arrivalMinutes = totalMinutes % 60;

  return `${arrivalHours.toString().padStart(2, '0')}:${arrivalMinutes.toString().padStart(2, '0')}`;
}
shouldShowPersonalityMatch(): boolean {
  return !!(this.ride.driver?.rating && this.ride.driver.rating >= 4.5);
}

/**
 * Check if ride is cancelled
 */
isCanceled(): boolean {
  return this.ride?.status === 'CANCELED';
}

/**
 * Check if ride booking should be disabled
 */
isDisabled(): boolean {
  return this.isCanceled() || this.ride?.seats === 0;
}




}
