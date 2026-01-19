# Frontend Documentation - Wasselni

## Project Overview

Wasselni is a carpooling platform built with **Angular 20** (standalone components). The frontend handles user authentication, ride creation/booking, payments, messaging, and profile management.

## Tech Stack

- **Framework**: Angular 20.3.0
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Forms**: Reactive Forms & Template-driven Forms
- **HTTP Client**: RxJS Observables
- **Maps**: Leaflet 1.9.4
- **Icons**: FontAwesome 7.1.0
- **State Management**: RxJS Subjects

## Folder Structure

```
src/
├── app/
│   ├── app.ts                 # Root component
│   ├── app.routes.ts          # Main routing configuration
│   ├── app.config.ts          # Angular config
│   ├── core/                  # Application essentials
│   ├── features/              # Feature modules
│   ├── pages/                 # Page components
│   ├── services/              # Shared services
│   └── shared/                # Reusable components & utilities
├── index.html
├── main.ts
└── styles.css
```

## Core Module

`src/app/core/` contains essential services and guards that run once when the app starts.

### Guards (`core/guards/`)

- **auth-guard.ts** - Protects routes requiring authentication
  - Checks if user token exists
  - Redirects to login if not authenticated
  - Used on: dashboard, create-ride, find-ride, profile, etc.

- **guest-guard.ts** - Prevents logged-in users from accessing auth pages
  - Blocks access to login/register/forgot-password
  - Redirects to dashboard if already logged in

### Interceptors (`core/interceptors/`)

- **auth.interceptor.ts** - Adds JWT token to all HTTP requests
  - Automatically includes Authorization header
  - Attaches token from localStorage

### Core Services (`core/services/`)

Not present yet - candidates for future refactoring.

### Layouts (`core/layouts/`)

Not currently used.

## Features Module

`src/app/features/` contains feature-specific components and services.

### Authentication

- **login/** - User login form
  - Email/password submission
  - Error handling
  - Redirects to dashboard on success

- **register/** - User registration form
  - Full name, email, password
  - Password confirmation validation
  - Email verification required

- **forgot-password/** - Password reset flow
  - Email verification step
  - New password reset

- **verify-email/** - Email confirmation after registration
  - Code input validation
  - Resend code option

### Booking Flow

- **booking/** - Lazy-loaded module for booking details
  - Booking service integration
  - Reservation status tracking

### User Features

- **edit-profile/** - User profile management
  - Update name, email, phone, photo
  - Car details (for drivers)

- **payment/** - Payment processing
  - Booking payment confirmation
  - Amount calculation
  - Transaction handling

- **messaging/** - User-to-user messaging
  - Real-time chat interface
  - Message history

- **leaderboard/** - User rankings
  - Top drivers/passengers display
  - Performance metrics

- **admin/** & **admin-user-management/** - Admin panel
  - User management interface
  - Administrative controls

## Pages Module

`src/app/pages/` contains main page-level components.

### Home

- **home/landing-page/** - Main landing page
  - For non-authenticated users
  
- **home/landing-page-NotSub/** - Alternative landing
  - Subscription status variation

- **home/dashboard/** - Main user dashboard
  - Upcoming rides
  - Quick actions
  - User statistics

- **home/find-ride/** - Ride search
  - Location-based search
  - Date/time filtering
  - Results display

### Ride Management

- **create-ride/** - Publish new ride
  - Route selection (map-based)
  - Date/time picker
  - Seat count & price
  - Car details

- **activity/** - Booking requests management (for drivers)
  - Pending booking requests
  - Accept/reject actions
  - Confirmed bookings list
  - Booking history

- **my-bookings/** - Passenger booking history
  - Active bookings
  - Past bookings
  - Booking details & cancellation

### Other Pages

- **about/** - About the platform
- **chatbot/** - AI chatbot interface (optional)
- **contact/** - Contact information
- **comp-consult-ride/** - Ride consultation component

## Shared Module

`src/app/shared/` contains reusable components, utilities, and models used across the app.

### Components

- **sidebar/** - Navigation sidebar
  - User menu
  - Logout action
  - Profile link

- **landing-pageSub/** & **Landing-pageNotSub/** - Landing page variations
  - Authenticated vs guest views

- **booking-progress/** - Booking status visualization
  - Multi-step progress indicator
  - Status: PENDING → CONFIRMED → PAYMENT → COMPLETED

- **activities-sidebar/** - Activity feed sidebar
  - Recent activities
  - Notifications

- **payment/** - Payment component
  - Card input form
  - Amount display

- **custom-input/** - Reusable input field
  - Form integration
  - Validation display

- **custom-button/** - Reusable button component
  - Multiple styles/states

### Directives

Custom Angular directives for common UI patterns.

### Pipes

Custom pipes for data formatting (if any).

### Models

Type definitions for:
- Reservation
- Ride
- User
- Payment
- etc.

### Utils

Utility functions for:
- Date formatting
- String manipulation
- Validation helpers
- API response parsing

## Services

`src/app/services/` contains shared business logic services.

### booking.service.ts
- Get booking details
- Track booking progress
- Manage booking state

### reservation.service.ts
- Create reservations
- Accept/reject bookings (driver side)
- Cancel reservations
- Get reservation list
- Get pending requests (for drivers)

### ride.service.ts
- Create new rides
- Search rides by location/date
- Get ride details
- Get user's published rides

### payment.service.ts
- Process payments
- Get payment status
- Handle refunds

## Routing

Main routes defined in `app.routes.ts`:

```
/                   → Landing page (guest)
/login              → Login form
/register           → Registration form
/signup             → Alias for /register
/forgot-password    → Password reset
/verify-email       → Email verification

/home               → Dashboard (authenticated)
/dashboard          → Main dashboard
/find-ride          → Ride search
/create-ride        → Publish new ride
/activity           → Booking requests (driver)
/my-bookings        → Booking history (passenger)
/profile            → User profile
/payment            → Payment page
/messages           → Messaging
/leaderboard        → Rankings
/about              → About page

/booking/*          → Lazy-loaded booking module
/Admin/*            → Admin panel (lazy-loaded)
```

**Route Guards:**
- `authGuard` - Requires authentication
- `guestGuard` - For non-authenticated users only

## Authentication Flow

1. User registers on `/register`
2. Verification email sent to inbox
3. User confirms email on `/verify-email`
4. User logs in on `/login`
5. JWT token stored in localStorage
6. Auth interceptor adds token to all requests
7. Protected routes accessible via `authGuard`

## Booking Flow (Passenger)

1. Search rides on `/find-ride`
2. Select ride → View details
3. Click "Book Now"
4. Confirm seats & passenger info
5. Go to `/payment` for payment
6. Complete transaction
7. View booking on `/my-bookings`

## Activity Flow (Driver)

1. Publish ride on `/create-ride`
2. View requests on `/activity`
3. Accept/Reject booking requests
4. Confirmation email sent to passenger automatically
5. Confirmed bookings listed below pending requests

## Data Models

### Reservation
```typescript
{
  id: number
  passenger_id: number
  publication_id: number
  seats: number
  status: 'PENDING' | 'CONFIRMED' | 'CANCELED' | 'REJECTED' | 'COMPLETED'
  created_at: string
  passenger_name: string
  driver_id: number
}
```

### Ride (Publication)
```typescript
{
  id: number
  driver_id: number
  depart: string
  arrivee: string
  date_depart: string
  time_depart: string
  seats_available: number
  price_per_passenger: number
  car_info: string
  created_at: string
}
```

### User
```typescript
{
  id: number
  fullname: string
  email: string
  phone: string
  city: string
  gender: string
  profile_photo?: string
  role: 'passenger' | 'driver'
}
```

## Key Components Deep Dive

### booking-progress Component
- Displays booking status: PENDING → CONFIRMED → PAYMENT → COMPLETED
- Shows step indicators
- Color-coded status badges
- Location, date, time, amount display

### activity Component
- Driver-side request management
- Two sections: pending & confirmed
- Accept/reject buttons with confirmation dialogs
- Auto-refresh on status change
- Empty state handling

### payment Component
- Stripe/payment gateway integration
- Amount calculation (seats × price)
- Card input fields
- Transaction confirmation
- Error handling for failed payments

### sidebar Component
- Mobile/desktop responsive
- User profile section
- Navigation links
- Logout functionality
- Role-based menu items

## File Organization Best Practices

- Components: One folder per component with .ts, .html, .css
- Services: Grouped by domain in `services/`
- Models: Separate `models/` folder for interfaces/types
- Guards: One guard per file in `core/guards/`
- Keep imports organized (Angular → RxJS → App imports)

## Development Workflow

```bash
# Start dev server
npm start

# Build for production
npm build

# Run tests
npm test

# Watch mode
npm run watch
```

## Common Patterns

### HTTP Requests
All services use HttpClient with RxJS Observables:
```typescript
this.http.get(url).subscribe({
  next: (data) => { /* handle success */ },
  error: (err) => { /* handle error */ }
})
```

### Form Validation
Uses Reactive Forms with custom validators:
```typescript
this.form = this.fb.group({
  email: ['', [Validators.required, Validators.email]],
  password: ['', [Validators.required, Validators.minLength(6)]]
})
```

### Route Protection
Guards check user role/permissions:
```typescript
canActivate: [authGuard]  // Requires authentication
canActivate: [guestGuard] // Requires no authentication
```

## Environment Configuration

Set API base URL in component services:
```typescript
private API_URL = 'http://localhost:3000/api'
```

Change to production URL before deployment.

## Performance Considerations

- Lazy load booking module
- Lazy load admin panel
- Use OnPush change detection where possible
- Implement trackBy in *ngFor loops
- Unsubscribe from observables in ngOnDestroy

## Future Improvements

- Add state management (NgRx/Akita)
- Implement PWA features
- Add offline support
- Implement real-time notifications (WebSocket)
- Refactor core services to dedicated folder
- Add unit tests for services
- Add E2E tests for critical flows
