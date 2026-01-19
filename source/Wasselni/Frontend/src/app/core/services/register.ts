import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface RegisterRequest {
  cin: string;
  fullname: string;
  email: string;
  phone: string;
  profile_picture?: string;
  password_hash: string; // Send plain text password - backend will hash it
  role: 'DRIVER' | 'PASSENGER';
  mood?: string;
  music?: string;
  bio?: string; // only for drivers
}

export interface ResendCodeResponse {
  message: string;
}

export interface RegisterResponse {
  message: string;
  pending_id: number;
}

export interface ErrorResponse {
  error: string;
}

export interface VerifyEmailResponse {
  message: string;
  user_id?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000'; // Update with your API URL

  constructor(private http: HttpClient) {}

  register(userData: RegisterRequest): Observable<RegisterResponse> {
    console.log('AuthService.register called with:', this.apiUrl, '/register/register');
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register/register`, userData)
      .pipe(
        catchError(this.handleError)
      );
  }
  /**
   * Verify email with code
   * @param email - User's email
   * @param code - Verification code
   * @returns Observable with verification response
   */
  verifyEmail(email: string, code: string): Observable<VerifyEmailResponse> {
    const verifyData = { email, code };
    return this.http.post<VerifyEmailResponse>(`${this.apiUrl}/verify/verify-code`, verifyData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
 * Resend verification code
 * @param email - User's email
 * @returns Observable with resend response
 */
resendVerificationCode(email: string): Observable<ResendCodeResponse> {
  return this.http.post<ResendCodeResponse>(`${this.apiUrl}/verify/resend-code`, { email })
    .pipe(
      catchError(this.handleError)
    );
}

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred during registration';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = error.error?.error || errorMessage;
    }
    
    console.error('Registration error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}