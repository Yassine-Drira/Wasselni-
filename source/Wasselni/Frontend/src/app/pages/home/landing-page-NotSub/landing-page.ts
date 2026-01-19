import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

// Landing page subcomponents
import { NavbarComponent } from '../../../shared/components/Landing-pageNotSub/navbar/navbar';
import { HeroComponent } from '../../../shared/components/Landing-pageNotSub/hero/hero';
import { OfferComponent } from '../../../shared/components/Landing-pageNotSub/offer/offer';
import { HowItWorksComponent } from '../../../shared/components/Landing-pageNotSub/how-it-works/how-it-works';
import { FeaturesComponent } from '../../../shared/components/Landing-pageNotSub/features/features';
import { CtaComponent } from '../../../shared/components/Landing-pageNotSub/cta/cta';
import { FooterComponent } from '../../../shared/components/Landing-pageNotSub/footer/footer';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [
    RouterModule,
    NavbarComponent,
    HeroComponent,
    OfferComponent,
    HowItWorksComponent,
    FeaturesComponent,
    CtaComponent,
    FooterComponent,
    SidebarComponent
    
],
  template: `
    <div class="landing-root">
      <app-navbar (toggleSidebar)="sidebar.toggle()"></app-navbar>
      <app-sidebar #sidebar></app-sidebar>
      <app-hero></app-hero>
     
      <app-how-it-works></app-how-it-works>
      <app-features></app-features>
       <app-offer></app-offer>
      <div id="contact">
        <app-cta></app-cta>
        <app-footer></app-footer>
      </div>
    </div>
  `
})
export class LandingPageComponentNOT {chatVisible = false;}
