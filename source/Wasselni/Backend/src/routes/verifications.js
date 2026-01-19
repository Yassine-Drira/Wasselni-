import express from 'express';
import { sendEmail, verifyCode, resendCode } from '../controllers/verification_controller.js';

const router = express.Router();

router.post('/send-code', sendEmail);
router.post('/verify-code', verifyCode);
router.post('/resend-code', resendCode);

export default router;
