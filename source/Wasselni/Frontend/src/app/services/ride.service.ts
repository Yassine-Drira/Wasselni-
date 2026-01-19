import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RideApi {
  id: number;
  departure: string;
  destination: string;
  date: string;
  time: string;
  seats: number;
  price: number;
  payment: string;
  description: string;
  distance: number;
  filters: {
    animals: boolean;
    luggage: boolean;
    smoker: boolean;
    ac: boolean;
    music: boolean;
    stops: boolean;
    disabled: boolean;
    plugs: boolean;
    recliningSeats: boolean;
    max2: boolean;
    instantBooking: boolean;
    femmes: boolean;
  };
  driver: {
    id: number;
    name: string;
    avatar?: string;
    rating: number;
    ridesCount: number;
    verified: boolean;
  };
}

@Injectable({
  providedIn: 'root'
})
export class RideService {

  private API_URL = 'http://localhost:3000/api/rides';

  constructor(private http: HttpClient) {}

  getAllRides(): Observable<RideApi[]> {
    return this.http.get<RideApi[]>(this.API_URL);
  }

  getRideById(id: number): Observable<RideApi & { is_own_ride: boolean }> {
    return this.http.get<RideApi & { is_own_ride: boolean }>(`${this.API_URL}/${id}`);
  }

 createRide(ride: Partial<RideApi>): Observable<any> {
  return this.http.post(this.API_URL, ride);
}

}
