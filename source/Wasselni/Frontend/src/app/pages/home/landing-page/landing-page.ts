import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

// Landing page subcomponents
import { ChatbotButton } from '../../chatbot/chatbot-button/chatbot-button';  
import { NavbarComponent } from '../../../shared/components/Landing-pageSub/navbar/navbar';
import { HowItWorksComponent } from '../../../shared/components/Landing-pageNotSub/how-it-works/how-it-works';
import { FeaturesComponent } from '../../../shared/components/Landing-pageNotSub/features/features';
import { CtaComponent } from '../../../shared/components/Landing-pageNotSub/cta/cta';
import { FooterComponent } from '../../../shared/components/Landing-pageNotSub/footer/footer';
import { HeroConnectedComponent } from "../../../shared/components/Landing-pageSub/hero-connected -/hero-connected";

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [
    RouterModule,
    NavbarComponent,
    HowItWorksComponent,
    FeaturesComponent,
    CtaComponent,
    FooterComponent,
    HeroConnectedComponent,
    ChatbotButton,
    
],
  template: `
    <div class="landing-root">
      <app-navbar></app-navbar>
      <app-hero-connected></app-hero-connected>
     <app-chatbot-button></app-chatbot-button>


      <app-how-it-works></app-how-it-works>
      <app-features></app-features>
      <div id="contact">
        <app-cta></app-cta>
        <app-footer></app-footer>
      </div>
    </div>
  `
})
export class LandingPageComponent {chatVisible = false;}
