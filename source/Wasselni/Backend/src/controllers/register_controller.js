import PendingUser from "../models/pending_user.js";
import User from "../models/User.js";
import PendingDriverProfile from "../models/pending_driver.js";
import { generateCode, storeVerificationCode, sendEmailCode } from "../services/verificationService.js";

export const register = async (req, res) => {
  try {
    const {
      cin,
      fullname,
      email,
      phone,
      profile_picture,
      password_hash,
      role,
      mood,
      music,
      bio // only if driver
    } = req.body;

 
/*
    const existingEmailPending = await PendingUser.findByEmail(email);
    const existingEmailUser = await User.findByEmail(email);

    if (existingEmailPending || existingEmailUser) {
      console.log("Existing email found:", existingEmailPending, existingEmailUser);
      return res.status(400).json({ error: "Email already in use." });
    }

    const existingCINPending = await PendingUser.findByCin(cin);
    const existingCINUser = await User.findByCin(cin);

    if (existingCINPending || existingCINUser) {
      return res.status(400).json({ error: "CIN already in use." });
    }*/

   // 1. Create pending user
    const pendingUser = await PendingUser.create({
      cin,
      fullname,
      email,
      phone,
      profile_picture,
      password_hash,
      role,
      mood,
      music
    });
    console.log('failed here');

    // 2. If DRIVER → create pending_driver_profile
    if (role === "DRIVER") {
      await PendingDriverProfile.create(pendingUser.id, { bio });
    }

    // 3. Generate verification code
    const verificationCode = generateCode();

    // 4. Store code in DB
    await storeVerificationCode(email, verificationCode);

    // 5. Send code via email
    await sendEmailCode(email, verificationCode);

    return res.status(200).json({
      message: "Verification code sent.",
      pending_id: pendingUser.id
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message});
  }
};