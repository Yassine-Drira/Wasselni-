export interface Ride {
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

export interface Activity {
  id: string;
  type: 'ride' | 'rating' | 'message' | 'payment';
  message: string;
  timestamp: string;
  metadata?: {
    from?: string;
    amount?: number;
    rating?: number;
    userName?: string;
  };
}

export interface WeeklyGoals {
  ridesTaken: { current: number; target: number };
  co2Saved: { current: number; target: number };
  moneySaved: { current: number; target: number };
}

export interface DashboardStats {
  ridesTaken: number;
  ridesOffered: number;
  totalSaved: number;
  rating: number;
}

export interface LevelProgress {
  level: number;
  title: string;
  currentXP: number;
  targetXP: number;
  nextReward: string;
}