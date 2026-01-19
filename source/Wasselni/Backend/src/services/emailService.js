import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send an email
 * @param {string} to - recipient email
 * @param {string} subject - email subject
 * @param {string} text - plain text
 * @param {string} html - html content
 */
export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    await transporter.sendMail({
      from: `"MyApp" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    });
  } catch (err) {
    console.error("Email sending failed:", err);
    throw err;
  }
};

/**
 * Send verification code
 * @param {string} email
 * @param {string} code
 */
export const sendVerificationCode = async (email, code) => {
  const subject = "Your Verification Code";
  const text = `Your verification code is: ${code}`;
  const html = `<h2>Your verification code:</h2><h1>${code}</h1>`;

  return sendEmail({ to: email, subject, text, html });
};
