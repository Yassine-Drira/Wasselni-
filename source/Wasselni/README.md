# Run the Full App on Windows (Backend + Frontend + MySQL)

This guide walks a non-technical user through setting up the database, configuring the backend, and running the Angular frontend on Windows.

## 1) Prerequisites
- Node.js 18 or 20 (LTS) from https://nodejs.org
- Git (optional, for cloning) from https://git-scm.com
- MySQL Server 8.0 (Community) from https://dev.mysql.com/downloads/mysql/
- Angular CLI (installed globally)

Install Angular CLI after Node.js:
```powershell
npm install -g @angular/cli
```

## 2) Install and Start MySQL (Windows)
1. Run the MySQL installer and choose “MySQL Server” (Workbench optional).
2. During setup, set a root password and remember it.
3. After installation, ensure the Windows Service is running:
   - Press Win, type "Services", open it.
   - Find "MySQL80" and make sure its status is "Running".

## 3) Create Database and User
Open a PowerShell window and start the MySQL shell (adjust path if needed):
```powershell
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -h localhost -u root -p
```
Enter your root password when prompted, then run:
```sql
-- Create database
CREATE DATABASE IF NOT EXISTS Wasselni CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- Option A: use root (simpler for local dev)
-- Just note your root password for the .env

-- Option B: create a dedicated app user
CREATE USER IF NOT EXISTS 'wasselni_user'@'localhost' IDENTIFIED BY 'StrongLocalPassword!';
GRANT ALL PRIVILEGES ON Wasselni.* TO 'wasselni_user'@'localhost';
FLUSH PRIVILEGES;
```
Type `exit;` to leave the MySQL shell.

## 4) Import the Schema
Use the included SQL file to create all required tables:
```powershell
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -h localhost -u root -p Wasselni < .\myshema.sql
```
- Replace `root` if you created `wasselni_user` and enter that password.
- If MySQL is in a different path, update the command accordingly.

## 5) Backend Setup
1. Open a terminal in the Backend folder:
```powershell
cd .\Backend
npm install
```
2. Create a `.env` file in the Backend folder with these values:
```
# Database
DB_HOST=localhost
DB_USER=root          # or wasselni_user
DB_PASSWORD=your_password_here
DB_NAME=Wasselni

# Server
PORT=3000
NODE_ENV=development

# JWT (required for auth/login)
JWT_SECRET=change_me_dev_secret
JWT_REFRESH_SECRET=change_me_dev_refresh

# App URL (used in notifications and links)
APP_URL=http://localhost:4200

# SMTP (optional; required only if email sending is needed)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
```
3. Start the backend (dev mode with auto-restart):
```powershell
npm run dev
```
You should see `Server running on http://localhost:3000` and `MySQL connected successfully`.

### Health Check
In a browser, open:
- http://localhost:3000/api/health
You should see `{ "status": "Server is running" }`.

## 6) Frontend Setup
1. Open a second terminal in the Frontend folder:
```powershell
cd .\Frontend
npm install
npm start
```
2. The Angular dev server runs at:
- http://localhost:4200

The backend already allows CORS from `http://localhost:4200`.

## 7) Try the App
- With backend running on port 3000 and frontend on 4200, open the browser at http://localhost:4200.
- Use the app UI (register, login, find rides, etc.).

## 8) Common Issues & Fixes
- Port in use:
  - Backend: set `PORT=3001` in `.env` and restart.
  - Frontend: Angular will offer a different port or run `npm start -- --port 4201`.
- MySQL authentication:
  - If you see login/auth plugin errors, ensure the user uses native `mysql_native_password` or update your MySQL client.
- Connection refused:
  - Verify MySQL service is running.
  - Double-check `.env` values (host, user, password, DB name).
- CORS errors:
  - Backend is configured to allow `http://localhost:4200`. If you change the frontend port, update CORS in [Backend/src/server.js](Backend/src/server.js).
- Missing environment values:
  - Auth requires `JWT_SECRET` and `JWT_REFRESH_SECRET`.
  - Email sending requires SMTP settings (optional for basic use).

## 9) Useful Commands (Windows)
```powershell
# Start backend (from Backend/)
npm run dev

# Start frontend (from Frontend/)
npm start

# Import DB schema (from repo root)
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -h localhost -u root -p Wasselni < .\myshema.sql
```

## 10) What’s Running
- Backend: Express on http://localhost:3000
- Frontend: Angular dev server on http://localhost:4200
- Database: MySQL (database `Wasselni`)

This completes a working local setup for the full application on Windows without any external services.
