// src/app/core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap, Observable } from 'rxjs';
import { Router } from '@angular/router';

interface LoginResponse {
  token: string; // access token
  user: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private accessToken: string | null = null; // access token in memory
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private apiUrl = 'http://localhost:3000'; // backend URL

  constructor(private http: HttpClient, private router: Router) {
    // Rehydrate auth state from storage on app start
    const savedToken = localStorage.getItem('accessToken');
    const savedUser = localStorage.getItem('currentUser');

    if (savedToken) {
      this.accessToken = savedToken;
    }

    if (savedUser) {
      try {
        this.currentUserSubject.next(JSON.parse(savedUser));
      } catch (err) {
        console.error('Failed to parse saved user', err);
        localStorage.removeItem('currentUser');
      }
    }
  }

  /** Login user */
  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { email, password }, { withCredentials: true }).pipe(
      tap(response => {
       
        this.accessToken = response.token; // store access token in memory
        this.setCurrentUser(response.user);

        // Persist session so refresh/navigation keeps user context
        localStorage.setItem('accessToken', response.token);
      })
    );
  }

  /** Logout user */
  logout(): void {
    this.accessToken = null;
    this.currentUserSubject.next(null);

    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');

    // Clear HttpOnly refresh token on backend
    this.http.post(`${this.apiUrl}/auth/logout`, {}, { withCredentials: true }).subscribe();
    localStorage.removeItem('user');

    this.router.navigate(['/login']);
  }

  /** Get current access token */
  getAccessToken(): string | null {
    return this.accessToken;
  }

  /** Refresh access token using backend refresh token cookie */
  refreshAccessToken(): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(`${this.apiUrl}/auth/refresh-token`, {}, { withCredentials: true }).pipe(
      tap(res => {
        this.accessToken = res.token;
        localStorage.setItem('accessToken', res.token);
      })
    );
  }

  /** Update current user snapshot and persist */
  setCurrentUser(user: any): void {
    this.currentUserSubject.next(user);
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('currentUser');
    }
  }

  /** Check if user is logged in (based on access token in memory) */
  isLoggedIn(): boolean {
    return !!this.accessToken;
  }
}
