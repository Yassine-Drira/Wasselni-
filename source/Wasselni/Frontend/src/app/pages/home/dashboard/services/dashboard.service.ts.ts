// dashboard.service.ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Ride, Activity, WeeklyGoals, DashboardStats, LevelProgress } from '../models/dashboard.models';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  constructor() { }

  getDashboardStats(): Observable<DashboardStats> {
    return of({
      ridesTaken: 24,
      ridesOffered: 12,
      totalSaved: 450,
      rating: 4.8
    });
  }

  getUpcomingRides(): Observable<Ride[]> {
    return of([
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
    ]);
  }

  getRecentActivities(): Observable<Activity[]> {
    return of([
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
    ]);
  }

  getWeeklyGoals(): Observable<WeeklyGoals> {
    return of({
      ridesTaken: { current: 3, target: 5 },
      co2Saved: { current: 12, target: 20 },
      moneySaved: { current: 45, target: 100 }
    });
  }

  getLevelProgress(): Observable<LevelProgress> {
    return of({
      level: 5,
      title: 'Active Commuter',
      currentXP: 240,
      targetXP: 500,
      nextReward: 'Premium Badge 🔥'
    });
  }
}