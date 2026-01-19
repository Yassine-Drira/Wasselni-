import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { generateCode, storeVerificationCode, getVerificationCode, deleteVerificationCode, sendEmailCode } from '../services/verificationService.js';

/**
 * Step 1: Request password reset - send verification code
 */
export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required.' });
    }

    // 1. Check if user exists
    const [users] = await User.findByEmail(email);
    
    if (!users || users.length === 0) {
      // Don't reveal if user exists or not (security)
      return res.status(200).json({ 
        message: 'If an account exists with this email, a verification code has been sent.'
      });
    }

    const user = users;


    // 3. Generate verification code
    const verificationCode = generateCode();

    // 4. Store code in DB with 10-minute expiration
    await storeVerificationCode(email, verificationCode);

    // 5. Send code via email
    await sendEmailCode(email, verificationCode);

    return res.status(200).json({
      message: 'Verification code sent to your email.'
    });

  } catch (err) {
    console.error('Password reset request error:', err);
    return res.status(500).json({ error: 'Failed to process password reset request.' });
  }
};

/**
 * Step 2: Verify code (optional endpoint to validate before password reset)
 */
export const verifyResetCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email and code are required.' });
    }

    // 1. Get stored verification code
    const stored = await getVerificationCode(email);

    if (!stored) {
      return res.status(400).json({ error: 'No verification code found or code expired.' });
    }

    // 2. Check if code matches
    if (stored.code !== code) {
      return res.status(400).json({ error: 'Invalid verification code.' });
    }

    // 3. Check if expired
    if (stored.expires_at < new Date()) {
      await deleteVerificationCode(email);
      return res.status(400).json({ error: 'Verification code expired.' });
    }

    return res.status(200).json({
      message: 'Verification code is valid.',
      valid: true
    });

  } catch (err) {
    console.error('Verify reset code error:', err);
    return res.status(500).json({ error: 'Failed to verify code.' });
  }
};

/**
 * Step 3: Reset password with verified code
 */
export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Email, code, and new password are required.' });
    }

    // 1. Validate password length
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    // 2. Verify the code first
    const stored = await getVerificationCode(email);

    if (!stored) {
      return res.status(400).json({ error: 'No verification code found or code expired.' });
    }

    if (stored.code !== code) {
      return res.status(400).json({ error: 'Invalid verification code.' });
    }

    if (stored.expires_at < new Date()) {
      await deleteVerificationCode(email);
      return res.status(400).json({ error: 'Verification code expired.' });
    }

    // 3. Find user
    const [users] = await User.findByEmail(email);
    
    if (!users || users.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const user = users[0];

    // 4. Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 5. Update password in database
    await User.update(users.id, { password_hash: hashedPassword });

    // 6. Delete verification code
    await deleteVerificationCode(email);

    return res.status(200).json({
      message: 'Password reset successfully.'
    });

  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Failed to reset password.' });
  }
};

/**
 * Resend password reset code
 */
export const resendResetCode = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required.' });
    }

    // 1. Check if user exists
    const [users] = await User.findByEmail(email);
    
    if (!users || users.length === 0) {
      // Don't reveal if user exists or not
      return res.status(200).json({ 
        message: 'If an account exists with this email, a verification code has been sent.'
      });
    }

    const user = users[0];

    // 2. Delete any existing verification codes for this email
    await deleteVerificationCode(email);

    // 3. Generate new code
    const verificationCode = generateCode();

    // 4. Store new code
    await storeVerificationCode(email, verificationCode);

    // 5. Send code via email
    await sendEmailCode(email, verificationCode);

    return res.status(200).json({
      message: 'New verification code sent to your email.'
    });

  } catch (err) {
    console.error('Resend reset code error:', err);
    return res.status(500).json({ error: 'Failed to resend code.' });
  }
};