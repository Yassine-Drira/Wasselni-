import { Component, ViewChild, HostListener, AfterViewInit, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from  '../../sidebar/sidebar';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth-service';
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css'],
  providers: []
})
export class NavbarComponent implements AfterViewInit {
  currentUser: any = null;
  private authService = inject(AuthService);
  private router = inject(Router);
  
  constructor() {
    // Subscribe to current user changes
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }
  mobileMenu = false;
  sidebarHeight = 0;

  @ViewChild(SidebarComponent, { static: true }) sidebar!: SidebarComponent;
  @ViewChild('sidebarWrapper', { read: ElementRef }) sidebarWrapper!: ElementRef;

  ngAfterViewInit() {
    // calculer la hauteur réelle du sidebar pour l’animation
    this.sidebarHeight = this.sidebarWrapper.nativeElement.scrollHeight;
  }

  toggleSidebar(event: Event) {
    event.stopPropagation();
    this.sidebar.toggle();
  }

  logout() {
    this.authService.logout();
  }

  @HostListener('document:click', ['$event'])
  onDocClick(event: Event) {
    const t = event.target as HTMLElement;
    if (!t.closest('.sidebar-panel') && !t.closest('.avatar-btn')) {
      this.sidebar.close();
    }
  }
  scrollToContact() {
    if (this.router.url !== '/home') {
      // Navigate to landing page first
      this.router.navigate(['/home']).then(() => {
        // Wait a tiny bit to ensure component is loaded
        setTimeout(() => {
          const el = document.getElementById('contact');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      });
    } else {
      // Already on landing page
      const el = document.getElementById('contact');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }
}


