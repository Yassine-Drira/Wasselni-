import { Component, OnInit, OnDestroy, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule, NgStyle, NgFor } from '@angular/common';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, NgStyle, NgFor],
  templateUrl: './hero.html',
})
export class HeroComponent implements OnInit, OnDestroy {
  slides: string[] = [
    'assets/panorama/photo1.jpg',
    'assets/panorama/photo2.jpg',
    'assets/panorama/photo3.jpg',
    'assets/panorama/photo4.jpg'
  ];

  currentIndex = 0;
  private autoSlideInterval!: ReturnType<typeof setInterval>;

  constructor(private ngZone: NgZone, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.startAutoSlide();
  }

  private startAutoSlide(): void {
    this.ngZone.runOutsideAngular(() => {
      this.autoSlideInterval = setInterval(() => {
        this.currentIndex = (this.currentIndex + 1) % this.slides.length;

        // ✅ Force Angular to update the DOM
        this.ngZone.run(() => this.cdr.detectChanges());
      }, 10000);
    });
  }

  ngOnDestroy(): void {
    clearInterval(this.autoSlideInterval);
  }
}
