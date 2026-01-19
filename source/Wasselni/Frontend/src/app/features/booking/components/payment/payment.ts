import { Component } from '@angular/core';
import { PaymentService, PaymentRequest } from '../../../../services/payment_1.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports:[CommonModule,FormsModule],
  selector: 'app-payment',
  templateUrl: './payment.html',
  styleUrls: ['./payment.css'],
  
})
export class PaymentComponent {
  amount: number = 0;
  description: string = '';
  loading: boolean = false;
  error: string = '';
  success: boolean = false;

  constructor(private paymentService: PaymentService) {}

  onSubmit(): void {
    if (!this.amount || this.amount <= 0) {
      this.error = 'Veuillez entrer un montant valide';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = false;

    const paymentData: PaymentRequest = {
      amount: this.amount * 1000, // Conversion en millimes
      description: this.description || 'Paiement en ligne'
    };

    this.paymentService.initiatePayment(paymentData).subscribe({
      next: (response) => {
        this.loading = false;
        console.log(response);
        console.log(response.result.data.payment_url);
        if (response.status === 'success' && response.result.data.payment_url) {
          this.success = true;
          // Redirection vers la page de paiement Konnect
          window.location.href = response.result.data.payment_url;
        } else {
          this.error = 'Erreur lors de l\'initialisation du paiement';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur de connexion au serveur';
        console.error(err);
      }
    });
  }
}