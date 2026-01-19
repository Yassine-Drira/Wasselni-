import { BehaviorSubject, Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RideDetails } from '../models/booking.model';

export interface BookingData {
  ride: any;
  passengerCount: number;
  message?: string;
  paymentMethod?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookingService {
    constructor(private http: HttpClient) {}  // ← injecter HttpClient

  private bookingDataSubject = new BehaviorSubject<BookingData | null>(null);
  public bookingData$ = this.bookingDataSubject.asObservable();

  setBookingData(data: BookingData): void {
    this.bookingDataSubject.next(data);
  }

  getBookingData(): BookingData | null {
    return this.bookingDataSubject.value;
  }

  clearBookingData(): void {
    this.bookingDataSubject.next(null);
  }
getRide(): any | null {
  const data = this.bookingDataSubject.value;
  return data ? data.ride : null;
}

  // Méthode pour soumettre la réservation au backend
  submitBooking(bookingData: BookingData): Observable<any> {
    // TODO: Implémenter l'appel API
    // return this.http.post('/api/bookings', bookingData);
    return new Observable(observer => {
      setTimeout(() => {
        observer.next({ success: true, bookingId: '12345' });
        observer.complete();
      }, 1000);
    });
  }
  getRideById(id: string): Observable<RideDetails> {
    return this.http.get<RideDetails>(`/api/rides/${id}`);
  }

}