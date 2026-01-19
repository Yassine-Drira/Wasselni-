//============================================
// payment_1.service.ts
// ============================================
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PaymentRequest {
  amount: number;
  description: string;
}

export interface PaymentResponse {
  status: string;
  result: {
    data:{
      payment_url: string;
    }
   
   // payUrl: string;
    //paymentRef: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  initiatePayment(data: PaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.apiUrl}/payment_paymee`, data);
  }
}