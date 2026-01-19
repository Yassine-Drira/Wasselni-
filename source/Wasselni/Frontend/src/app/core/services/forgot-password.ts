import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyResetCodeRequest {
  email: string;
  code: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

export interface ApiResponse {
  message: string;
  valid?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ForgotPasswordService {
  private apiUrl = 'http://localhost:3000/auth';

  constructor(private http: HttpClient) {}

  /**
   * Step 1: Request password reset - sends verification code to email
   */
  requestPasswordReset(email: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/request`, { email })
      .pipe(catchError(this.handleError));
  }

  /**
   * Step 2: Verify the reset code (optional - can skip to resetPassword directly)
   */
  verifyResetCode(email: string, code: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/verify-code`, { email, code })
      .pipe(catchError(this.handleError));
  }

  /**
   * Step 3: Reset password with verified code
   */
  resetPassword(email: string, code: string, newPassword: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/reset`, { 
      email, 
      code, 
      newPassword 
    }).pipe(catchError(this.handleError));
  }

  /**
   * Resend verification code
   */
  resendCode(email: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/resend`, { email })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = error.error?.error || error.message || errorMessage;
    }
    
    console.error('Forgot password error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}