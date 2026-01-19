import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';
@Component({
  selector: 'app-admin-layout',
  imports: [CommonModule,RouterModule],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {
 activeMenu: 'dashboard' | 'users' | 'reports' | 'logs' | 'settings' = 'dashboard';
}


