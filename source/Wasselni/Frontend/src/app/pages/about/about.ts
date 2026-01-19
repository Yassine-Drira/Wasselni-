import { Component, AfterViewInit } from '@angular/core';
import { NavbarComponent } from '../../shared/components/Landing-pageSub/navbar/navbar';  
import { FooterComponent } from '../../shared/components/Landing-pageNotSub/footer/footer';
import { CtaComponent } from '../../shared/components/Landing-pageNotSub/cta/cta';
@Component({
  selector: 'app-about',
  templateUrl: './about.html',
  imports: [NavbarComponent, FooterComponent, CtaComponent],
  styleUrls: ['./about.css']
})
export class About implements AfterViewInit {

  ngAfterViewInit() {
    // Intersection Observer for scroll animations
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right, .scale-in');
    animatedElements.forEach(el => observer.observe(el));
  }

}
