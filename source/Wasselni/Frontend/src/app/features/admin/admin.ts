// app.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface StatCard {
  title: string;
  value: string;
  change: string;
  icon: string;
  color: string;
}

interface SystemAlert {
  type: 'warning' | 'info' | 'success';
  message: string;
  time: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent {
  activeMenu = 'dashboard';

  stats: StatCard[] = [
    {
      title: 'Total Users',
      value: '5',
      change: '+12% this month',
      icon: '👥',
      color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      title: 'Active Rides',
      value: '3',
      change: '+8% this month',
      icon: '🚗',
      color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
   /* {
      title: 'Pending Reports',
      value: '23',
      change: '-5% this month',
      icon: '📋',
      color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    },
    {
      title: 'Revenue (Month)',
      value: '45,250 TND',
      change: '+18% this month',
      icon: '💰',
      color: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)'
    }*/
  ];

  alerts: SystemAlert[] = [
    /*{
      type: 'warning',
      message: 'High server load detected',
      time: '10 min ago',
      icon: '⚠️'
    },*/
    {
      type: 'info',
      message: 'Scheduled maintenance in 2 hours',
      time: '1 hour ago',
      icon: 'ℹ️'
    },
    {
      type: 'success',
      message: 'Database backup completed',
      time: '3 hours ago',
      icon: '✓'
    }
  ];
}