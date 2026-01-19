export interface Driver {
  id: string;
  name: string;
  rating: number;
  reviews: number;
  verified: boolean;
  avatar?: string;
}

export interface Car {
  model: string;
  color: string;
}

export interface RideFeatures {
  noSmoking?: boolean;
  instantBooking?: boolean;
  ac?: boolean;
  animals?: boolean;
  luggage?: boolean;
  music?: boolean;
  smoker?: boolean;
  stops?: boolean;
  disabled?: boolean;
  plugs?: boolean;
  recliningSeats?: boolean;
  max2?: boolean;
  femmes?: boolean;
}

export interface RideDetails {
  id: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  departureCity: string;
  departureAddress: string;
  arrivalCity: string;
  arrivalAddress: string;
  date: string;
  price: number;
  driver: Driver;
  car: Car;
  maxPassengers: number;
  availableSeats: number;
  features: RideFeatures;
}

export interface PaymentMethod {
  type: 'card' | 'paypal' | 'googlepay';
  label: string;
  icon: string;
}