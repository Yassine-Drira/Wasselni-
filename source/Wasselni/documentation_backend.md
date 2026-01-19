# Backend Documentation - Wasselni

## Project Overview

Wasselni backend is a Node.js REST API built with Express that handles carpooling operations including user authentication, ride management, booking workflows, payments, and automated notifications.

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express 5.1.0
- **Database**: MySQL 8.0 (mysql2 3.15.3)
- **Authentication**: JWT (jsonwebtoken 9.0.3)
- **Password Hashing**: bcrypt 6.0.0
- **Email**: Nodemailer 7.0.11
- **Environment**: dotenv 17.2.3
- **Dev Tools**: Nodemon 3.1.11, TypeScript definitions

## Project Structure

```
Backend/
├── src/
│   ├── server.js              # Application entry point
│   ├── db.js                  # MySQL connection pool
│   ├── controllers/           # Request handlers
│   ├── models/                # Database models
│   ├── routes/                # Route definitions
│   ├── middleware/            # Auth & other middleware
│   └── services/              # Business logic & utilities
├── package.json
└── .env                       # Environment variables (create this)
```

## Environment Variables

Required variables in `.env`:

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=Wasselni

# Server
PORT=3000
NODE_ENV=development

# JWT Authentication
JWT_SECRET=your_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_here

# App URL (for email links)
APP_URL=http://localhost:4200

# Email (optional, required for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## Database Connection

**File**: [src/db.js](src/db.js)

Creates a MySQL connection pool with:
- Connection pooling (limit: 10)
- Auto-connection testing on startup
- Promise-based query interface
- Environment-based configuration

```javascript
import mysql from 'mysql2/promise';

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

## Application Entry Point

**File**: [src/server.js](src/server.js)

Main server configuration:
- CORS enabled for `http://localhost:4200`
- JSON body parsing (50mb limit)
- Route mounting
- Health endpoint: `GET /api/health`
- Booking automation initialization on startup
- Default port: 3000

```javascript
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  initializeAutomation(); // Start background jobs
});
```

## Models Layer

Models provide database abstraction using static methods for CRUD operations.

### User Model
**File**: [src/models/User.js](src/models/User.js)

Manages `users` table operations.

**Methods**:
- `create(data)` - Create new user
- `findById(id)` - Get user by ID
- `findByEmail(email)` - Get user by email
- `findAll()` - Get all users
- `update(id, data)` - Update user fields
- `delete(id)` - Delete user

**User Schema**:
```javascript
{
  id: bigint,
  cin: string,
  fullname: string,
  email: string (unique),
  phone: string (unique),
  profile_picture: string (base64 MEDIUMTEXT),
  password_hash: string,
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN',
  mood: 'TALKATIVE' | 'SILENT',
  music: 'NO_MUSIC' | 'MUSIC',
  status: 'ACTIVE' | 'BLOCKED' | 'PENDING',
  created_at: timestamp,
  updated_at: timestamp
}
```

### Reservation Model
**File**: [src/models/Reservation.js](src/models/Reservation.js)

Manages `reservations` table with booking lifecycle.

**Key Methods**:
- `create(data)` - Create booking (status: 'PENDING')
- `findById(id)` - Get reservation details
- `findByPublicationId(publication_id)` - Get all bookings for a ride
- `findByPassengerId(passenger_id)` - Get passenger's bookings
- `findPendingForDriver(driver_id)` - Get driver's pending requests
- `accept(id)` - Driver confirms booking
- `reject(id)` - Driver declines booking
- `confirm(id)` - Mark as confirmed after payment
- `cancel(id)` - Cancel reservation
- `complete(id)` - Mark as completed

**Status Lifecycle**:
```
PENDING → CONFIRMED (driver accepts) → COMPLETED (payment done)
        ↓
      REJECTED (driver declines)
        ↓
      CANCELED (passenger/auto-cancel)
```

### Publication Model
**File**: [src/models/Publication.js](src/models/Publication.js)

Manages `publications` table (rides posted by drivers).

**Key Methods**:
- `create(data)` - Create ride listing
- `findById(id)` - Get ride by ID
- `findAll()` - Get all rides with computed states
- `findByDriverId(driver_id)` - Get driver's rides
- `update(id, data)` - Update ride details
- `decreaseSeats(id, seats)` - Reduce available seats
- `increaseSeats(id, seats)` - Restore seats
- `cancel(id)` - Cancel ride
- `markCompleted(id)` - Complete ride
- `getRideState(publication)` - Compute ride state

**Ride States**:
- `active` - Available for booking
- `full` - No seats available
- `expired` - Date passed
- `cancelled` - Cancelled by driver
- `completed` - Ride finished

### Payment Model
**File**: [src/models/Payment.js](src/models/Payment.js)

Manages `payments` table.

**Methods**:
- `create(data)` - Record payment
- `findById(id)` - Get payment details
- `findByReservationId(reservation_id)` - Get payment for booking
- `updateStatus(id, status)` - Update payment status

## Controllers Layer

Controllers handle HTTP requests and responses, implementing business logic.

### Authentication Controller
**File**: [src/controllers/login.js](src/controllers/login.js)

**Endpoints**:
- `POST /auth/login` - User authentication
- `POST /auth/refresh-token` - Refresh access token
- `POST /auth/logout` - Clear refresh token

**Login Flow**:
1. Validate email & password
2. Verify password with bcrypt
3. Generate access token (15min TTL)
4. Generate refresh token (30d TTL)
5. Set refresh token in HttpOnly cookie
6. Return access token + user data

**Token Structure**:
```javascript
// Access Token (in Authorization header)
{
  userId: number,
  email: string,
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN',
  exp: timestamp
}

// Refresh Token (in HttpOnly cookie)
{
  userId: number,
  exp: timestamp
}
```

### Ride Controller
**File**: [src/controllers/ride_controller.js](src/controllers/ride_controller.js)

**Endpoints**:
- `POST /api/rides` - Create ride (driver)
- `GET /api/rides` - Search all rides
- `GET /api/rides/my` - Get driver's rides
- `GET /api/rides/:id` - Get ride details
- `PUT /api/rides/:id` - Update ride
- `DELETE /api/rides/:id` - Cancel ride

**Create Ride**:
- Extracts `driver_id` from JWT
- Ensures driver profile exists
- Stores ride with status 'ACTIVE'
- Initial `places_available = places_total`

**Get All Rides**:
- Returns active rides with driver info
- Includes driver rating, verification, photo
- Parses filters JSON for frontend

### Reservation Controller
**File**: [src/controllers/reservation_controller.js](src/controllers/reservation_controller.js)

Implements 3-step booking workflow.

**Endpoints**:
- `POST /api/reservations` - Request booking (Step 3)
- `GET /api/reservations/passenger/my-bookings` - Passenger's bookings
- `GET /api/reservations/driver/pending-requests` - Driver's pending
- `GET /api/reservations/:id` - Booking details
- `PUT /api/reservations/:id/accept` - Driver confirms (Step 4)
- `PUT /api/reservations/:id/reject` - Driver declines
- `PUT /api/reservations/:id/cancel` - Passenger cancels
- `DELETE /api/reservations/:id` - Delete booking

**Booking Workflow**:

**STEP 3: Passenger Requests Seat**
```javascript
POST /api/reservations
{
  publication_id: number,
  seats: number
}
```
- Creates reservation with status 'PENDING'
- Does NOT decrease seat count yet
- Notifies driver immediately
- Sends email to driver

**STEP 4: Driver Confirms**
```javascript
PUT /api/reservations/:id/accept
```
- Updates status to 'CONFIRMED'
- Decreases available seats
- Notifies passenger
- Sends confirmation email
- Payment window starts (24 hours)

**STEP 5: Payment & Completion**
- Handled by payment controller
- Updates status to 'COMPLETED'
- Booking fully confirmed

### Payment Controller
**File**: [src/controllers/payment_controller.js](src/controllers/payment_controller.js)

**Endpoints**:
- `POST /api/payments/complete` - Complete payment
- `GET /api/payments/history?role=passenger` - Payment history
- `GET /api/payments/reservation/:reservation_id` - Get payment

**Complete Payment Flow**:
1. Verify reservation is CONFIRMED
2. Calculate amount (seats × price)
3. Update reservation to COMPLETED
4. Create payment record
5. Notify driver of payment
6. Send receipt email

### Profile Controller
**File**: [src/controllers/profile_controller.js](src/controllers/profile_controller.js)

**Endpoints**:
- `GET /api/profile/me` - Current user profile
- `PUT /api/profile/me` - Update profile
- `PUT /api/profile/preferences` - Update passenger preferences

### Verification Controller
**File**: [src/controllers/verification_controller.js](src/controllers/verification_controller.js)

Email verification for registration.

**Endpoints**:
- `POST /verify/send-code` - Send verification code
- `POST /verify/verify-code` - Confirm code
- `POST /verify/resend-code` - Resend code

**Flow**:
1. User registers → stored in `pending_users`
2. 6-digit code sent to email
3. Code verified → move to `users` table
4. Status set to 'ACTIVE'

### Password Reset Controller
**File**: [src/controllers/forgot_password.js](src/controllers/forgot_password.js)

**Endpoints**:
- `POST /auth/request` - Request reset
- `POST /auth/verify-code` - Verify reset code
- `POST /auth/reset` - Set new password
- `POST /auth/resend` - Resend code

## Middleware

### Authentication Middleware
**File**: [src/middleware/auth.middleware.js](src/middleware/auth.middleware.js)

Two middleware functions:

**1. verifyToken (soft auth)**
```javascript
// Checks for token but allows request to continue if missing
// Used for optional auth routes
```

**2. requireAuth (strict auth)**
```javascript
// Requires valid token, returns 401 if missing/invalid
// Used for protected routes
```

**Usage**:
```javascript
router.use(verifyToken);  // Apply to all routes
router.get('/me', requireAuth, getProfile);  // Specific route
```

**Token Extraction**:
- Reads `Authorization: Bearer <token>` header
- Verifies with `JWT_SECRET`
- Sets `req.user` with decoded data:
  ```javascript
  req.user = {
    id: userId,
    email: email,
    role: 'PASSENGER' | 'DRIVER' | 'ADMIN'
  }
  ```

## Services Layer

Services contain reusable business logic and utilities.

### Booking Automation Service
**File**: [src/services/bookingAutomation.js](src/services/bookingAutomation.js)

Handles automated booking lifecycle management.

**Background Jobs**:

**1. Check Expired Bookings** (runs hourly)
- Finds CONFIRMED bookings >24h old with no payment
- Auto-cancels and restores seats
- Notifies passenger and driver
- Sends auto-cancel email

**2. Send Payment Reminders** (runs hourly)
- 12-hour reminder: soft nudge
- 2-hour reminder: urgent warning
- Creates notifications + sends emails

**3. Send Ride Reminders** (runs daily at 9 AM)
- Finds rides departing tomorrow
- Notifies driver and passengers
- Sends reminder emails

**Initialization**:
```javascript
initializeAutomation(); // Called in server.js
```

### Notification Service
**File**: [src/services/notificationsService.js](src/services/notificationsService.js)

Centralized notification and email sending.

**Functions**:
- `createNotification(user_id, type, message, meta)` - In-app notification
- `sendBookingRequestEmail()` - Driver receives booking request
- `sendBookingConfirmedEmail()` - Passenger booking confirmed
- `sendBookingRejectedEmail()` - Passenger booking declined
- `sendPaymentReminderEmail()` - Payment deadline reminder
- `sendBookingAutoCancelledEmail()` - Auto-cancel notification
- `sendRideReminderEmail()` - Ride happening tomorrow

### Email Service
**File**: [src/services/emailService.js](src/services/emailService.js)

Nodemailer transport configuration.

```javascript
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});
```

**Function**:
- `sendEmail(to, subject, html)` - Send HTML email

### Verification Service
**File**: [src/services/verificationService.js](src/services/verificationService.js)

Generates and manages verification codes.

**Functions**:
- `generateCode()` - Random 6-digit code
- `storeCode(email, code)` - Save to DB with 15min expiry
- `verifyCode(email, code)` - Validate code

## Routes

All routes are mounted in [src/server.js](src/server.js).

### Route Mounting
```javascript
app.use('/', usersRouter);              // /users
app.use('/', driverRouter);             // /driver
app.use('/verify', verificationsRouter); // /verify/*
app.use('/auth', authenticationRouter);  // /auth/*
app.use('/register', registerRoutes);    // /register/*
app.use('/api/rides', ridesRouter);      // /api/rides/*
app.use('/api/reservations', reservationsRouter);
app.use('/api/profile', profileRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/chatbot', chatbotRoutes);
```

### Complete API Reference

#### Authentication Routes
**Base**: `/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/login` | None | User login |
| POST | `/refresh-token` | Cookie | Refresh access token |
| POST | `/logout` | None | Clear refresh token |
| POST | `/request` | None | Request password reset |
| POST | `/verify-code` | None | Verify reset code |
| POST | `/reset` | None | Reset password |
| POST | `/resend` | None | Resend reset code |

#### User Management
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/users` | None | Create user |
| POST | `/driver` | None | Create driver |

#### Verification Routes
**Base**: `/verify`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/send-code` | None | Send verification code |
| POST | `/verify-code` | None | Verify email code |
| POST | `/resend-code` | None | Resend code |

#### Ride Routes
**Base**: `/api/rides`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | Bearer | Search all rides |
| GET | `/my` | Bearer | Get driver's rides |
| GET | `/:id` | Bearer | Get ride details |
| POST | `/` | Bearer | Create ride |
| PUT | `/:id` | Bearer | Update ride |
| DELETE | `/:id` | Bearer | Cancel ride |

#### Reservation Routes
**Base**: `/api/reservations`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | Bearer | Create booking |
| GET | `/passenger/my-bookings` | Bearer | Passenger's bookings |
| GET | `/driver/pending-requests` | Bearer | Driver's pending |
| GET | `/:id` | Bearer | Get booking details |
| PUT | `/:id/accept` | Bearer | Driver accepts |
| PUT | `/:id/reject` | Bearer | Driver rejects |
| PUT | `/:id/cancel` | Bearer | Passenger cancels |
| DELETE | `/:id` | Bearer | Delete booking |

#### Payment Routes
**Base**: `/api/payments`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/complete` | Bearer | Complete payment |
| GET | `/history?role=passenger` | Bearer | Payment history |
| GET | `/reservation/:reservation_id` | Bearer | Get payment |

#### Booking Progress
**Base**: `/api/bookings`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/progress/:reservation_id` | Bearer | Get booking status |

#### Profile Routes
**Base**: `/api/profile`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/me` | Bearer | Current user |
| PUT | `/me` | Bearer | Update profile |
| PUT | `/preferences` | Bearer | Update preferences |

#### Health Check
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | None | Server status |

## Request/Response Examples

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "fullname": "John Doe",
    "email": "user@example.com",
    "role": "PASSENGER",
    "status": "ACTIVE"
  }
}
```

### Create Ride
```http
POST /api/rides
Authorization: Bearer <token>
Content-Type: application/json

{
  "departure": "Tunis",
  "destination": "Sousse",
  "date": "2025-12-25",
  "time": "14:00",
  "seats": 3,
  "price": 15.00,
  "description": "Direct route, AC available"
}
```

### Request Booking
```http
POST /api/reservations
Authorization: Bearer <token>
Content-Type: application/json

{
  "publication_id": 5,
  "seats": 2
}
```

**Response**:
```json
{
  "success": true,
  "message": "Booking request sent successfully",
  "reservation": {
    "id": 12,
    "publication_id": 5,
    "passenger_id": 3,
    "seats": 2,
    "status": "PENDING"
  },
  "next_step": {
    "action": "WAIT_FOR_DRIVER",
    "description": "The driver will review your request."
  }
}
```

## Error Handling

Standard error responses:

```json
{
  "error": "Error message describing what went wrong"
}
```

**HTTP Status Codes**:
- `200` - Success
- `201` - Created
- `400` - Bad request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not found
- `500` - Server error

## Database Schema Overview

**Key Tables**:
- `users` - All users (passengers, drivers, admins)
- `passenger_profiles` - Passenger-specific data (1:1 users)
- `driver_profiles` - Driver-specific data (1:1 users)
- `vehicles` - Driver vehicles (N:1 driver_profiles)
- `publications` - Ride listings
- `reservations` - Bookings
- `payments` - Payment records
- `notifications` - In-app notifications
- `verification_codes` - Email verification codes
- `pending_users` - Users awaiting verification
- `pending_driver_profiles` - Drivers awaiting verification

**Foreign Keys**:
- `publications.driver_id` → `driver_profiles.user_id`
- `reservations.publication_id` → `publications.id`
- `reservations.passenger_id` → `passenger_profiles.user_id`
- `payments.reservation_id` → `reservations.id`

See [myshema.sql](../myshema.sql) for complete DDL.

## Development Workflow

### Start Development Server
```bash
cd Backend
npm install
npm run dev  # Uses nodemon for auto-restart
```

### Production Start
```bash
npm start  # Uses node directly
```

### Environment Setup
1. Copy `.env.example` to `.env` (if exists)
2. Fill in database credentials
3. Set JWT secrets (use strong random strings)
4. Configure SMTP if email needed

### Database Initialization
```bash
mysql -u root -p Wasselni < ../myshema.sql
```

## Security Best Practices

**Implemented**:
- ✅ Password hashing with bcrypt (salt rounds: 10)
- ✅ JWT with short access token TTL (15min)
- ✅ HttpOnly cookies for refresh tokens
- ✅ CORS restricted to frontend origin
- ✅ Environment variables for secrets
- ✅ SQL injection prevention (parameterized queries)
- ✅ Input validation in controllers

**Recommended for Production**:
- [ ] Rate limiting on auth endpoints
- [ ] HTTPS enforcement (`secure: true` cookies)
- [ ] Helmet.js for security headers
- [ ] Input sanitization library
- [ ] SQL query logging for audit
- [ ] API request logging (Morgan)
- [ ] Error stack hiding in production

## Testing

Currently no automated tests. Recommended setup:

```bash
npm install --save-dev jest supertest
```

**Test Structure**:
```
Backend/
├── src/
└── tests/
    ├── unit/
    │   ├── models/
    │   ├── services/
    │   └── middleware/
    └── integration/
        └── routes/
```

## Deployment

### Production Environment Variables
```env
NODE_ENV=production
PORT=3000
DB_HOST=production-db-host
JWT_SECRET=<strong-random-secret>
JWT_REFRESH_SECRET=<different-strong-secret>
APP_URL=https://yourdomain.com
```

### Process Manager (PM2)
```bash
npm install -g pm2
pm2 start src/server.js --name wasselni-api
pm2 save
pm2 startup
```

### Nginx Reverse Proxy
```nginx
location /api {
    proxy_pass http://localhost:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
}
```

## Monitoring & Logging

**Health Check**:
```bash
curl http://localhost:3000/api/health
```

**Expected Response**:
```json
{
  "status": "Server is running"
}
```

**Console Logs**:
- Database connection status
- Route access logs
- Error stack traces
- Booking workflow steps

## Common Issues & Solutions

**Issue**: `JWT_SECRET not configured`
- **Fix**: Add `JWT_SECRET` and `JWT_REFRESH_SECRET` to `.env`

**Issue**: `MySQL connection failed`
- **Fix**: Verify MySQL service running, check credentials in `.env`

**Issue**: `CORS error from frontend`
- **Fix**: Update CORS origin in `server.js` to match frontend URL

**Issue**: Email not sending
- **Fix**: Check SMTP credentials, Gmail may require "App Password"

**Issue**: `ER_NO_SUCH_TABLE`
- **Fix**: Import schema: `mysql -u root -p Wasselni < myshema.sql`

## Related Documentation

- [Frontend Documentation](../Frontend/FRONTEND_DOCUMENTATION.md)
- [Technical Documentation](../TECHNICAL_DOCUMENTATION.md)
- [Windows Setup Guide](../RUN_FULL_APP_WINDOWS.md)
- [Database Schema](../myshema.sql)

## API Versioning

Current version: **v1** (implicit)

All routes use `/api/*` prefix. Future versions can be namespaced:
- `/api/v2/rides`
- `/api/v2/reservations`

## Performance Considerations

- Database connection pooling (max 10 connections)
- Index on frequently queried columns (email, phone, date_depart)
- JSON body size limit: 50MB
- Background jobs run at low-traffic hours
- Consider Redis for session management at scale

## Future Enhancements

- [ ] Real-time notifications (Socket.io)
- [ ] File upload for profile pictures (multer)
- [ ] SMS verification (Twilio)
- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Admin dashboard API
- [ ] Analytics endpoints
- [ ] API rate limiting
- [ ] Request validation (Joi/express-validator)
- [ ] API documentation (Swagger/OpenAPI)
