import { Component, OnInit, OnDestroy, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule, NgStyle, NgFor } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-hero-connected',
  standalone: true,
  imports: [CommonModule, NgStyle, NgFor, RouterModule, FormsModule],
  templateUrl: './hero-connected.html',
  styleUrls: ['./hero-connected.css']
})
export class HeroConnectedComponent implements OnInit, OnDestroy {

  slides: string[] = [
    'assets/panorama/photo1.jpg',
    'assets/panorama/photo2.jpg',
    'assets/panorama/photo3.jpg',
    'assets/panorama/photo4.jpg'
  ];

  currentIndex = 0;
  private autoSlideInterval!: ReturnType<typeof setInterval>;

  // Search form data
  departure = '';
  destination = '';
  date = '';
  passengers = 1;
  isSearching = false;

  constructor(
    private ngZone: NgZone, 
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.startAutoSlide();
  }

  private startAutoSlide(): void {
    this.ngZone.runOutsideAngular(() => {
      this.autoSlideInterval = setInterval(() => {
        this.currentIndex = (this.currentIndex + 1) % this.slides.length;
        this.ngZone.run(() => this.cdr.detectChanges());
      }, 8000);
    });
  }

  onSearch(): void {
    if (!this.departure || !this.destination || !this.date) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    this.isSearching = true;
    
    setTimeout(() => {
      this.router.navigate(['/find-ride'], {
        queryParams: {
          departure: this.departure,
          destination: this.destination,
          date: this.date,
          passengers: this.passengers
        }
      });
      this.isSearching = false;
    }, 500);
  }

  ngOnDestroy(): void {
    clearInterval(this.autoSlideInterval);
  }
}
