import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ConsultRide } from './components/consult-ride/consult-ride';
import { ConfirmBooking } from './components/confirm-booking/confirm-booking';
import { PaymentComponent } from './components/payment/payment';

const routes: Routes = [
  { path: 'consult', component: ConsultRide },
  { path: 'consult/:id', component: ConsultRide },
  { path: 'confirm', component: ConfirmBooking },
  { path: 'confirm/:id', component: ConfirmBooking },
  { path: 'payment_paymee', component: PaymentComponent },
  { path: '**', redirectTo: '/find-ride' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingRoutingModule {}
