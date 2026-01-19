// src/app/core/interceptors/auth.interceptor.ts
import { HttpRequest, HttpHandlerFn, HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth-service';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn): Observable<HttpEvent<any>> => {
  const authService = inject(AuthService);
  const router = inject(Router);

  let authReq = req;

  const token = authService.getAccessToken();
  if (token) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
  }

  return next(authReq).pipe(
    catchError(err => {
      // If 401 and not login/register, redirect to login
      if (err.status === 401 && !req.url.endsWith('/auth/login') && !req.url.endsWith('/auth/register')) {
        router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
};
