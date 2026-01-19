import { Routes } from '@angular/router';
import { LandingPageComponent } from './pages/home/landing-page/landing-page';
import { LandingPageComponentNOT } from './pages/home/landing-page-NotSub/landing-page';

import { BaseLoginComponent } from './features/login/login';
import { BaseRegisterComponent } from './features/register/register';
import { BaseForgotPasswordComponent } from './features/forgot-password/forgot-password';
import { CreateRide } from  './pages/create-ride/create-ride';
import { FindRide } from './pages/home/find-ride/find-ride';
import { About } from './pages/about/about';
import { EditProfileComponent } from './features/edit-profile/edit-profile';
import { MessagingComponent } from './features/messaging/messaging';
import { Payment } from './features/payment/payment';
import { Dashboard } from './pages/home/dashboard/dashboard';
import { LeaderboardComponent } from './features/leaderboard/leaderboard';
import { Activity } from './pages/activity/activity';
import { MyBookingsComponent } from './pages/my-bookings/my-bookings';
import { VerifyEmailComponent } from './features/verify-email/verify-email';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';
import { AdminComponent } from './features/admin/admin';
import { AdminUserManagement } from './features/admin-user-management/admin-user-management';

export const routes: Routes = [
  {
    path: 'dashboard', component: Dashboard , canActivate: [authGuard]
  },{
    path: 'booking',
    loadChildren: () => import('./features/booking/booking.module').then(m => m.BookingModule),
    canActivate: [authGuard]
  },
  { path: 'payment', component: Payment , canActivate: [authGuard] },
  { path: 'my-bookings', component: MyBookingsComponent , canActivate: [authGuard] },
  { path: '', component: LandingPageComponentNOT , canActivate: [guestGuard] },
  { path: 'home', component: LandingPageComponent , canActivate: [authGuard] },
  { path: 'about', component: About },
  { path: 'login', component: BaseLoginComponent , canActivate: [guestGuard] },
  { path: 'find-ride', component: FindRide , canActivate: [authGuard] },
  { path: 'create-ride', component: CreateRide , canActivate: [authGuard] },
  { path: 'register', component: BaseRegisterComponent , canActivate: [guestGuard] },
  { path: 'signup', component: BaseRegisterComponent , canActivate: [guestGuard] },
  { path: 'forgot-password', component: BaseForgotPasswordComponent , canActivate: [guestGuard] },
  { path: 'profile', component: EditProfileComponent , canActivate: [authGuard] },
  { path: 'messages', component: MessagingComponent , canActivate: [authGuard] },
  { path: 'leaderboard', component: LeaderboardComponent , canActivate: [authGuard] },
  { path: 'activity', component: Activity , canActivate: [authGuard] },
  { path: 'verify-email', component: VerifyEmailComponent , canActivate: [guestGuard] },
  /*{path : 'admin',component:AdminComponent,canActivate:[guestGuard]},
   {path : 'adminUserManagement',component:AdminUserManagement,canActivate:[guestGuard]},
  { path: '**', redirectTo: '' }*/
   //lazy loading admin module
    
  { 
    path: 'Admin', 
    loadComponent: () => import('./features/admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
      { 
        path: 'Admindashboard', 
        loadComponent: () => import('./features/admin/admin').then(m => m.AdminComponent)},
      { 
        path: 'user-management', 
        loadComponent: () => import('./features/admin-user-management/admin-user-management').then(m => m.AdminUserManagement)
      }
    ]
  },
];
