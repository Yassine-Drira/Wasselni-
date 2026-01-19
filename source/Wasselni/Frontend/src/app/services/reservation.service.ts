import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ReservationCreateRequest {
  publication_id: number;
  passenger_id?: number;
  seats?: number;
}

export interface Reservation {
  id: number;
  publication_id: number;
  passenger_id: number;
  seats: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELED' | 'REJECTED' | 'COMPLETED';
  created_at: string;
  updated_at?: string;
}

export interface ReservationWithRideDetails extends Reservation {
  depart: string;
  arrivee: string;
  date_depart: string;
  time_depart: string;
  price_per_passenger: number;
  driver_name: string;
  driver_photo: string;
  rating: number;
  verified: boolean;
  passenger_phone?: string;
}

export interface DriverRide {
  id: number;
  driver_id: number;
  depart: string;
  arrivee: string;
  date_depart: string;
  time_depart: string;
  places_total: number;
  places_available: number;
  price_per_passenger: number;
  details?: string;
  status: string;
  confirmed_count?: number;
  pending_count?: number;
}

export interface PendingRequest {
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

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private API_URL = 'http://localhost:3000/api/reservations';

  constructor(private http: HttpClient) {}

  /**
   * Create a new reservation (passenger books a ride)
   */
  createReservation(data: ReservationCreateRequest): Observable<any> {
    return this.http.post(`${this.API_URL}`, data);
  }

  /**
   * Get reservation by ID
   */
  getReservation(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.API_URL}/${id}`);
  }

  /**
   * Get all reservations for logged-in passenger
   */
  getMyReservations(): Observable<ReservationWithRideDetails[]> {
    return this.http.get<ReservationWithRideDetails[]>(`${this.API_URL}/passenger/my-bookings`);
  }

  /**
   * Get pending booking requests for logged-in driver
   */
  getPendingRequests(): Observable<PendingRequest[]> {
    return this.http.get<PendingRequest[]>(`${this.API_URL}/driver/pending-requests`);
  }

  /**
   * Accept a booking request (driver confirms)
   */
  acceptReservation(id: number): Observable<any> {
    return this.http.put(`${this.API_URL}/${id}/accept`, {});
  }

  /**
   * Reject a booking request (driver declines)
   */
  rejectReservation(id: number): Observable<any> {
    return this.http.put(`${this.API_URL}/${id}/reject`, {});
  }

  /**
   * Cancel a booking (passenger cancels)
   */
  cancelReservation(id: number): Observable<any> {
    return this.http.put(`${this.API_URL}/${id}/cancel`, {});
  }

  // Driver: list own rides
  getMyRides(): Observable<DriverRide[]> {
    return this.http.get<DriverRide[]>(`http://localhost:3000/api/rides/my`);
  }

  // Driver: update ride
  updateRide(id: number, data: Partial<DriverRide>): Observable<any> {
    return this.http.put(`http://localhost:3000/api/rides/${id}`, data);
  }

  // Driver: cancel ride
  cancelRide(id: number): Observable<any> {
    return this.http.delete(`http://localhost:3000/api/rides/${id}`);
  }

  /**
   * Delete a reservation
   */
  deleteReservation(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/${id}`);
  }
}
