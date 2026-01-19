import { Component } from '@angular/core';
import { RouterModule } from '@angular/router'; 
@Component({
  selector: 'app-offer',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './offer.html',
  styleUrls: ['./offer.css']
})
export class OfferComponent {
  // You can replace the text and button label dynamically if needed
  title = 'Driving in your car soon?';
  subtitle = "Let's make this your least expensive journey ever.";
  buttonText = 'Offer a ride';
  // Illustration image path
  illustration = 'assets/happyR-.png'; // put your image in assets folder
}
