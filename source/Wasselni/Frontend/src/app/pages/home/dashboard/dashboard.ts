// dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { StatCard } from './components/stat-card/stat-card';
import { RideCard } from './components/ride-card/ride-card';
import { LevelProgress } from './components/level-progress/level-progress';
import { RecentActivity } from './components/recent-activity/recent-activity';
import { WeeklyGoals } from './components/weekly-goals/weekly-goals';
import { NavbarComponent } from '../../../shared/components/Landing-pageSub/navbar/navbar';
import { FooterComponent } from '../../../shared/components/Landing-pageNotSub/footer/footer';
interface Ride {
  id: string;
  type: 'passenger' | 'driver';
  date: string;
  from: string;
  to: string;
  time: string;
  seats?: number;
  price: string;
  driver?: string;
}

interface Activity {
  id: string;
  type: 'ride' | 'rating' | 'message' | 'payment';
  message: string;
  timestamp: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
  imports: [
    StatCard ,
    RideCard ,
    LevelProgress,
    RecentActivity,
    WeeklyGoals,NavbarComponent,FooterComponent
  ]
})
export class Dashboard implements OnInit {
  userName: string = 'Ahmed';
  
  stats = {
    ridesTaken: 24,
    ridesOffered: 12,
    totalSaved: 450,
    rating: 4.8
  };

  upcomingRides: Ride[] = [
    {
      id: '1',
      type: 'passenger',
      date: 'Nov 5, 2025',
      from: 'Tunis',
      to: 'Sousse',
      time: '08:00 AM',
      seats: 2,
      price: '15 TND',
      driver: 'Mohamed Ali'
    },
    {
      id: '2',
      type: 'driver',
      date: 'Nov 7, 2025',
      from: 'Sfax',
      to: 'Tunis',
      time: '02:00 PM',
      seats: 3,
      price: '40 TND'
    }
  ];

  recentActivities: Activity[] = [
    {
      id: '1',
      type: 'ride',
      message: 'Completed ride to Sousse',
      timestamp: '3 hours ago'
    },
    {
      id: '2',
      type: 'rating',
      message: 'Received 5-star rating from Ahmed',
      timestamp: '1 day ago'
    },
    {
      id: '3',
      type: 'message',
      message: 'New message from Fatma',
      timestamp: '2 days ago'
    },
    {
      id: '4',
      type: 'payment',
      message: 'Payment received: 20 TND',
      timestamp: '3 days ago'
    }
  ];

  weeklyGoals = {
    ridesTaken: { current: 3, target: 5 },
    co2Saved: { current: 12, target: 20 },
    moneySaved: { current: 45, target: 100 }
  };

  levelProgress = {
    level: 5,
    title: 'Active Commuter',
    currentXP: 240,
    targetXP: 500,
    nextReward: 'Premium Badge 🔥'
  };

  constructor() {}

  ngOnInit(): void {}

  findRide(): void {
    console.log('Find ride clicked');
  }

  offerRide(): void {
    console.log('Offer ride clicked');
  }

  viewMessages(): void {
    console.log('View messages clicked');
  }

  viewAllRides(): void {
    console.log('View all rides clicked');
  }

  getProgressPercentage(current: number, target: number): number {
    return (current / target) * 100;
  }
}