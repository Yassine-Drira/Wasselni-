import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private API_URL = 'http://localhost:3000/api/payments';

  constructor(private http: HttpClient) {}

  completePayment(reservationId: number, paymentMethod: string = 'card', transactionId: string | null = null): Observable<any> {
    const body = {
      reservation_id: reservationId,
      payment_method: paymentMethod,
      transaction_id: transactionId
    };
    return this.http.post(`${this.API_URL}/complete`, body);
  }

  getPaymentHistory(): Observable<any> {
    return this.http.get(`${this.API_URL}/history`);
  }

  getPaymentByReservation(reservationId: number): Observable<any> {
    return this.http.get(`${this.API_URL}/reservation/${reservationId}`);
  }
}
