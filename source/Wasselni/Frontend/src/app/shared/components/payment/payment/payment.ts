import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-payment',
  imports: [CommonModule, FormsModule],
  templateUrl: './payment.html',
  styleUrls: ['./payment.css']
})
export class Payment {
  // Active tab: 'add', 'withdraw', or 'history'
  activeTab: 'add' | 'withdraw' | 'history' = 'add';

  // Wallet balances
  balance = 245.50;
  earned = 120;
  spent = 55;

  // Add Funds
  amountToAdd = 0;
  selectedMethod: 'flouci' | 'd17' | 'card' | null = null;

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

  // Transaction history
  transactions = [
    { name: "Mohamed Ali", city: "Tunis → Sousse", amount: +15, status: "Completed", date: "Nov 1, 2025" },
    { name: "Fatma Ben Ahmed", city: "Sfax → Tunis", amount: -20, status: "Completed", date: "Oct 30, 2025" },
    { name: "Ahmed Khalil", city: "Tunis → Bizerte", amount: +12, status: "Completed", date: "Oct 28, 2025" },
    { name: "Sarah Mansour", city: "Tunis → Nabeul", amount: -18, status: "Pending", date: "Oct 25, 2025" },
  ];
}
