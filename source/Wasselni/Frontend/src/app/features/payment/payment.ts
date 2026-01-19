import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PaymentService } from '../../services/payment.service';

interface BookingPaymentData {
  reservationId: number;
  publicationId: number;
  depart: string;
  arrivee: string;
  date: string;
  time: string;
  seats: number;
  pricePerSeat: number;
  totalAmount: number;
  driverName: string;
}

@Component({
  standalone: true,
  selector: 'app-payment',
  imports: [CommonModule, FormsModule],
  templateUrl: './payment.html',
  styleUrls: ['./payment.css']
})
export class Payment implements OnInit {

  activeTab: 'add' | 'withdraw' | 'history' | 'booking' = 'add';

  balance = 245.50;
  earned = 120;
  spent = 55;

  // Add funds
  amountToAdd = 0;
  selectedMethod: 'flouci' | 'd17' | 'card' | null = null;

  // Booking payment
  bookingData: BookingPaymentData | null = null;
  isProcessingPayment = false;
  paymentMethod: 'flouci' | 'd17' | 'card' | null = null;

  constructor(private router: Router, private paymentService: PaymentService) {}

  ngOnInit(): void {
    // Check if we're paying for a booking
    const storedBooking = sessionStorage.getItem('paymentBooking');
    if (storedBooking) {
      this.bookingData = JSON.parse(storedBooking);
      this.activeTab = 'booking'; // Switch to booking payment tab
    }
  }

  setAmount(val: number) {
    this.amountToAdd = val;
  }

  addFunds() {
    if (!this.selectedMethod || this.amountToAdd <= 0) {
      alert('Veuillez choisir un montant et un moyen de paiement');
      return;
    }
    console.log('Add funds:', this.amountToAdd, this.selectedMethod);
    // TODO: call API
  }

  // Withdraw
  amountToWithdraw = 0;

  withdraw() {
    if (this.amountToWithdraw < 20) {
      alert('Minimum withdrawal is 20 TND');
      return;
    }
    console.log('Withdraw:', this.amountToWithdraw);
    // TODO: call API
  }

  /**
   * Process booking payment
   */
  processBookingPayment(): void {
    if (!this.bookingData || !this.paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    if (confirm(`Confirm payment of ${this.bookingData.totalAmount} TND for this booking?`)) {
      this.isProcessingPayment = true;

      this.paymentService.completePayment(
        this.bookingData.reservationId,
        this.paymentMethod,
        `TXN_${Date.now()}`
      ).subscribe({
        next: (response) => {
          console.log('Payment successful:', response);
          
          // Clear booking data from session
          sessionStorage.removeItem('paymentBooking');

          // Show success message
          alert(`✅ Payment successful!\n\nAmount Paid: ${this.bookingData!.totalAmount} TND\n\nYour booking is now complete!`);

          this.isProcessingPayment = false;

          // Redirect to my bookings
          this.router.navigate(['/my-bookings']);
        },
        error: (err) => {
          console.error('Payment failed:', err);
          alert(`Payment failed: ${err.error?.error || err.message || 'Unknown error'}`);
          this.isProcessingPayment = false;
        }
      });
    }
  }

  cancelBookingPayment(): void {
    if (confirm('Are you sure you want to cancel this payment?')) {
      sessionStorage.removeItem('paymentBooking');
      this.router.navigate(['/my-bookings']);
    }
  }

  // Transactions
  transactions = [
    { name: "Mohamed Ali", city: "Tunis → Sousse", amount: +15, status: "Completed", date: "Nov 1, 2025" },
    { name: "Fatma Ben Ahmed", city: "Sfax → Tunis", amount: -20, status: "Completed", date: "Oct 30, 2025" },
    { name: "Ahmed Khalil", city: "Tunis → Bizerte", amount: +12, status: "Completed", date: "Oct 28, 2025" },
    { name: "Sarah Mansour", city: "Tunis → Nabeul", amount: -18, status: "Pending", date: "Oct 25, 2025" },
  ];
}
