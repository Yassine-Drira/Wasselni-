import express from 'express';
import { login, refreshToken, logout } from '../controllers/login.js';
import { requestPasswordReset, resetPassword, verifyResetCode, resendResetCode } from '../controllers/forgot_password.js';

const router = express.Router();

// POST /login → authenticate user and provide tokens
router.post('/login', login);

// POST /refresh-token → refresh access token using refresh token
router.post('/refresh-token', refreshToken);

router.post('/logout', logout);

router.post('/request', requestPasswordReset);
router.post('/reset', resetPassword);
router.post('/verify-code', verifyResetCode);
router.post('/resend', resendResetCode);


export default router;