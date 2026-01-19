import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingRoutingModule } from './booking-routing.module';
import { HttpClientModule } from '@angular/common/http';
import { ConsultRide } from './components/consult-ride/consult-ride';
import { ConfirmBooking } from './components/confirm-booking/confirm-booking';
import { PaymentComponent } from './components/payment/payment';

@NgModule({
  imports: [
     CommonModule,
      FormsModule,
      BookingRoutingModule,
      HttpClientModule // ← ajouter
    // Standalone components
   ,  ConsultRide,
      ConfirmBooking,
    PaymentComponent
  ]
})
export class BookingModule {}
