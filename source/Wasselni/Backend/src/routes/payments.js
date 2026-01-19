import express from 'express';
const Router =express.Router();
import { getCheckoutSession } from '../controllers/payment_controller_paymee.js';
Router.post("/payment_paymee",getCheckoutSession);

import { requireAuth } from '../middleware/auth.middleware.js';
import { 
  completePayment, 
  getPaymentHistory, 
  getPaymentByReservation 
} from '../controllers/payment_controller.js';

const router = express.Router();

// Complete payment after driver accepts booking
router.post('/complete', requireAuth, completePayment);

// Get payment history (as passenger or driver)
// Query param: ?role=passenger or ?role=driver
router.get('/history', requireAuth, getPaymentHistory);

// Get payment for specific reservation
router.get('/reservation/:reservation_id', requireAuth, getPaymentByReservation);

export default Router;
