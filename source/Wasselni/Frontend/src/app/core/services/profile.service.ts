import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProfileResponse {
  user: any;
  driverProfile?: any;
  passengerPreferences?: any;
}

export interface UpdateProfilePayload {
  fullname?: string;
  phone?: string;
  profile_picture?: string;
  mood?: string;
  music?: string;
  bio?: string;
  email?: string;
}

export interface PreferencesPayload {
  preferences: any;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private API_URL = 'http://localhost:3000/api/profile';

  constructor(private http: HttpClient) {}

  getMe(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.API_URL}/me`);
  }

  updateMe(payload: UpdateProfilePayload): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(`${this.API_URL}/me`, payload);
  }

  updatePreferences(payload: PreferencesPayload): Observable<any> {
    return this.http.put(`${this.API_URL}/preferences`, payload);
  }
}
