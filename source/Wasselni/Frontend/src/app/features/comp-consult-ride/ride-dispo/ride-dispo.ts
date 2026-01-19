import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Ride, RideComponent } from '../../rides/ride/ride';

@Component({
  selector: 'app-ride-dispo',
  standalone: true,
  imports: [CommonModule, RideComponent],
  templateUrl: './ride-dispo.html',
  styleUrls: ['./ride-dispo.css'],
})
export class RideDispo {
 @Input() rides: Ride[] = [];

}