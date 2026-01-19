// src/app/core/guards/auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Check both memory and localStorage for token
  const token = auth.getAccessToken() || localStorage.getItem('accessToken');
  
  if (token) {
    return true; // allow access
  } else {
    router.navigate(['/login']);
    return false; // block access
  }
};
