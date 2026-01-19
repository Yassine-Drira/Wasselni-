import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../shared/components/Landing-pageSub/navbar/navbar';

interface LeaderboardUser {
  rank: number;
  name: string;
  avatar: string;
  points: number;
  rating: number;
  totalRides: number;
}

@Component({
  selector: 'app-leaderboard',
  templateUrl: './leaderboard.html',
  styleUrls: ['./leaderboard.css'],
  imports: [CommonModule, NavbarComponent]
})
export class LeaderboardComponent implements OnInit {
  activeTab: 'drivers' | 'passengers' = 'drivers';
  currentUserPoints = 850;
  currentUserRank = 24;
  currentUserLevel = 5;
  nextMilestone = 1000;
  progressPercentage = 85;

  topDrivers: LeaderboardUser[] = [];
  topPassengers: LeaderboardUser[] = [];

  ngOnInit(): void {
    this.loadLeaderboardData();
  }

  loadLeaderboardData(): void {
    this.topDrivers = [
      {
        rank: 1,
        name: 'Mohamed Ali',
        avatar: 'https://i.pravatar.cc/150?img=12',
        points: 2450,
        rating: 4.9,
        totalRides: 145
      },
      {
        rank: 2,
        name: 'Fatma Ben Ahmed',
        avatar: 'https://i.pravatar.cc/150?img=45',
        points: 2180,
        rating: 4.8,
        totalRides: 132
      },
      {
        rank: 3,
        name: 'Ahmed Khalil',
        avatar: 'https://i.pravatar.cc/150?img=33',
        points: 1950,
        rating: 4.8,
        totalRides: 118
      },
      {
        rank: 4,
        name: 'Sarah Mansour',
        avatar: 'https://i.pravatar.cc/150?img=25',
        points: 1820,
        rating: 4.7,
        totalRides: 105
      },
      {
        rank: 5,
        name: 'Youssef Ben Ali',
        avatar: 'https://i.pravatar.cc/150?img=51',
        points: 1650,
        rating: 4.6,
        totalRides: 98
      },
      {
        rank: 6,
        name: 'Amira Trabelsi',
        avatar: 'https://i.pravatar.cc/150?img=32',
        points: 1520,
        rating: 4.7,
        totalRides: 89
      },
      {
        rank: 7,
        name: 'Karim Saidi',
        avatar: 'https://i.pravatar.cc/150?img=15',
        points: 1380,
        rating: 4.5,
        totalRides: 76
      },
      {
        rank: 8,
        name: 'Leila Gharbi',
        avatar: 'https://i.pravatar.cc/150?img=41',
        points: 1250,
        rating: 4.6,
        totalRides: 71
      }
    ];

    this.topPassengers = [
      {
        rank: 1,
        name: 'Nadia Bouazizi',
        avatar: 'https://i.pravatar.cc/150?img=20',
        points: 1850,
        rating: 4.9,
        totalRides: 98
      },
      {
        rank: 2,
        name: 'Mehdi Hamdi',
        avatar: 'https://i.pravatar.cc/150?img=56',
        points: 1720,
        rating: 4.8,
        totalRides: 87
      },
      {
        rank: 3,
        name: 'Sonia Dridi',
        avatar: 'https://i.pravatar.cc/150?img=47',
        points: 1580,
        rating: 4.7,
        totalRides: 79
      },
      {
        rank: 4,
        name: 'Rami Slimani',
        avatar: 'https://i.pravatar.cc/150?img=68',
        points: 1420,
        rating: 4.8,
        totalRides: 72
      },
      {
        rank: 5,
        name: 'Ines Mejri',
        avatar: 'https://i.pravatar.cc/150?img=29',
        points: 1290,
        rating: 4.6,
        totalRides: 65
      },
      {
        rank: 6,
        name: 'Wassim Bouzid',
        avatar: 'https://i.pravatar.cc/150?img=62',
        points: 1180,
        rating: 4.7,
        totalRides: 58
      },
      {
        rank: 7,
        name: 'Mariem Feki',
        avatar: 'https://i.pravatar.cc/150?img=38',
        points: 1050,
        rating: 4.5,
        totalRides: 52
      },
      {
        rank: 8,
        name: 'Hichem Jlassi',
        avatar: 'https://i.pravatar.cc/150?img=59',
        points: 920,
        rating: 4.6,
        totalRides: 47
      }
    ];
  }

  switchTab(tab: 'drivers' | 'passengers'): void {
    this.activeTab = tab;
  }

  get currentLeaderboard(): LeaderboardUser[] {
    return this.activeTab === 'drivers' ? this.topDrivers : this.topPassengers;
  }

  getMedalIcon(rank: number): string {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return rank.toString();
    }
  }
}