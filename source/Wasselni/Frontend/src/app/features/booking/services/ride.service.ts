import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ride } from '../../rides/ride/ride';

@Injectable({ providedIn: 'root' })
export class RideService {
  private apiUrl = 'http://localhost:3000/api/rides';

  constructor(private http: HttpClient) {}

  getRides(): Observable<Ride[]> {
    return this.http.get<Ride[]>(this.apiUrl);
  }
}
