import nodemailer from "nodemailer";
import env from "../configs/config.js";

const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASS,
  },
});

async function sendVerificationEmail(to, token) {
  console.log("token: ", token);
  const verificationUrl = `http://localhost:${env.APP_PORT}${env.API_BASE_PATH}/auth/verify-email?token=${token}`;
  console.log("verificationUrl: ", verificationUrl);
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Verify your email",
    html: `
      <h3>Welcome!</h3>
      <p>Please verify your email by clicking the link below:</p>
      <a href="${verificationUrl}">Verify Email</a>
    `,
  });
}

export default { sendVerificationEmail };
