import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import usersRouter from './routes/users.js';
import driverRouter from './routes/drivers.js';
import verificationsRouter from './routes/verifications.js';
import registerRoutes from './routes/register.js';
import chatbotRoutes from './routes/chatbot.js';
import authenticationRouter from './routes/authentication.js';
import ridesRouter from './routes/rides.js';
import reservationsRouter from './routes/reservations.js';
import profileRouter from './routes/profile.js';
import paymentsRouter from './routes/payments.js';
import bookingsRouter from './routes/bookings.js';
import messagesRouter from './routes/messages.js';
import conversationsRouter from './routes/conversations.js';
import db from './db.js';  // <-- import your db connection
import paymentRouter from './routes/payments.js';
import { initializeAutomation } from './services/bookingAutomation.js';

dotenv.config();
const app = express();


app.use(cors({
  origin: 'http://localhost:4200', // frontend URL
  credentials: true // allow sending cookies (HttpOnly refresh token)
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
app.use('/', usersRouter);
app.use('/', driverRouter);
app.use("/verify", verificationsRouter);
app.use("/chatbot", chatbotRoutes);
app.use("/auth", authenticationRouter);
app.use('/register', registerRoutes);
app.use('/api/rides', ridesRouter);
app.use('/api/reservations', reservationsRouter);
app.use('/',paymentRouter)
app.use('/api/profile', profileRouter);
//app.use('/api/payments', paymentsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/messages', messagesRouter);
app.use('/conversations', conversationsRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  
  // Initialize booking automation (reminders, expiry checks, etc.)
  initializeAutomation();
});
