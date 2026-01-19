import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';

interface NavItem {
  icon: string;
  label: string;
  route?: string;
  action?: string;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css']
})
export class SidebarComponent {
  isOpen = false;

  constructor(private authService: AuthService) {}

  navItems: NavItem[] = [
    { icon: 'fa-solid fa-user', label: 'Profile', route: '/profile' },
    { icon: 'fa-solid fa-clipboard-list', label: 'Requests', route: '/activity', badge: 1 },
    { icon: 'fa-solid fa-th-large', label: 'Dashboard', route: '/dashboard' },
    { icon: 'fa-solid fa-search', label: 'Browse Rides', route: '/find-ride' },
    { icon: 'fa-solid fa-plus-circle', label: 'Create Ride', route: '/create-ride' },
    { icon: 'fa-solid fa-comments', label: 'Messages', route: '/messages', badge: 3 },
    { icon: 'fa-solid fa-trophy', label: 'Leaderboard', route: '/leaderboard' },
    { icon: 'fa-solid fa-credit-card', label: 'Payment', route: '/payment' },
    { icon: 'fa-solid fa-right-from-bracket', label: 'Logout', action: 'logout' }
  ];

  toggle() { 
    this.isOpen = !this.isOpen; 
  }
  
  close() { 
    this.isOpen = false; 
  }

  handleNavItem(item: NavItem) {
    if (item.action === 'logout') {
      if (confirm('Are you sure you want to logout?')) {
        this.authService.logout();
      }
    }
  }

  @HostListener('document:keydown.escape')
  onEsc() { this.close(); }
}

