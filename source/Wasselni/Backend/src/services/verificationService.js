import db from "../db.js";
import { sendVerificationCode } from "./emailService.js";

// generate 6-digit numeric code
export const generateCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const storeVerificationCode = async (email, code) => {
  const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

  await db.query(
    "INSERT INTO verification_codes (email, code, expires_at) VALUES (?, ?, ?)",
    [email, code, expires]
  );
};

export const getVerificationCode = async (email) => {
  const [rows] = await db.query(
    "SELECT * FROM verification_codes WHERE email = ? ORDER BY id DESC LIMIT 1",
    [email]
  );

  return rows[0];
};

export const deleteVerificationCode = async (email) => {
  await db.query("DELETE FROM verification_codes WHERE email = ?", [email]);
};

// later replace this with nodemailer
export const sendEmailCode = async (email, code) => {
  sendVerificationCode(email, code);
};

export const resendVerificationCode = async (email) => {
  // Check if pending user exists
  const [rows] = await db.query(
    "SELECT * FROM pending_users WHERE email = ?",
    [email]
  );

  if (rows.length === 0) {
    throw new Error("No pending registration found for this email");
  }

  // Generate new code
  const newCode = generateCode();
  const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

  // Update pending_user table with new code and expiration
  await db.query(
    "UPDATE verification_codes SET code = ?, expires_at = ? WHERE email = ?",
    [newCode, expires, email]
  );

  // Send new code via email
  await sendEmailCode(email, newCode);

  return newCode;
}