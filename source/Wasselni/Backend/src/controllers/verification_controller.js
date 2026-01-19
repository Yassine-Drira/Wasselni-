import bcrypt from 'bcrypt';
import PendingUser from "../models/pending_user.js";
import PendingDriverProfile from "../models/pending_driver.js";
import User from "../models/User.js";
import DriverProfile from "../models/Driver.js";
import { getVerificationCode, deleteVerificationCode, sendEmailCode, resendVerificationCode } from "../services/verificationService.js";

export const verifyCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    // 1. Check stored verification code
    const stored = await getVerificationCode(email);

    if (!stored) {
      return res.status(400).json({ error: "No verification code found." });
    }

    if (stored.code !== code) {
      return res.status(400).json({ error: "Invalid verification code." });
    }

    if (stored.expires_at < new Date()) {
      return res.status(400).json({ error: "Verification code expired." });
    }

    // 2. Retrieve pending user
    const pendingUser = await PendingUser.findByEmail(email);
    if (!pendingUser) {
      return res.status(400).json({ error: "Pending account not found." });
    }

    const hashedPassword = await bcrypt.hash(pendingUser.password_hash, 8);


    // 3. Move pending user → real users table
    const user = await User.create({
      cin: pendingUser.cin,
      fullname: pendingUser.fullname,
      email: pendingUser.email,
      phone: pendingUser.phone,
      profile_picture:  pendingUser.profile_picture,
      password_hash: hashedPassword,
      role: pendingUser.role,
      mood: pendingUser.mood,
      music: pendingUser.music,
      status: "ACTIVE"
    });

    // 4. If driver → move pending driver profile
    if (pendingUser.role === "DRIVER") {
      const pendingDriver = await PendingDriverProfile.findByPendingUserId(pendingUser.id);

      await DriverProfile.create(user.id, pendingDriver.bio);


      // delete pending driver profile
      await PendingDriverProfile.delete(pendingUser.id);
    }

    // 5. Delete pending user + verification code
    await PendingUser.delete(pendingUser.id);
    await deleteVerificationCode(email);

    return res.status(200).json({
      message: "Account verified successfully.",
      user_id: user.id
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Verification failed." });
  }
};

export const sendEmail = (email , code) => {
    sendEmailCode(email, code);
}

export const resendCode = async (req, res) => {
  try {
    const { email } = req.body;

    const newCode = await resendVerificationCode(email);

    return res.status(200).json({
      message: "Verification code resent.",
     
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to resend verification code." });
  }
}