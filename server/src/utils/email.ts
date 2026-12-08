import nodemailer from "nodemailer";
import { logger } from "../config/logger.js";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT ?? 587);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
const SMTP_FROM = process.env.SMTP_FROM || "KANHAIYA Portal <no-reply@kanhaiya.example>";

const isConfigured = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASSWORD);

const transporter = isConfigured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465, // true for port 465 (implicit TLS), false for 587/others (STARTTLS)
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    })
  : null;

async function sendEmail(to: string, subject: string, html: string, textFallback: string) {
  if (!transporter) {
    logger.warn(`SMTP not configured — email NOT sent. Would have sent to ${to}: "${subject}"`);
    logger.info(textFallback);
    return;
  }

  try {
    await transporter.sendMail({ from: SMTP_FROM, to, subject, html, text: textFallback });
  } catch (error) {
    // Never let an email failure break registration/login flows — log and
    // keep the OTP visible in the console as a fallback.
    logger.error("Failed to send email", { error, to, subject });
    logger.info(textFallback);
  }
}

export async function sendOtpEmail(to: string, code: string, purposeLabel: string) {
  const subject = `KANHAIYA — Your verification code`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto;">
      <h2 style="color:#2563EB;">KANHAIYA Property Registration</h2>
      <p>Use the code below to ${purposeLabel}:</p>
      <p style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color:#0F172A;">${code}</p>
      <p style="color:#475569; font-size: 13px;">This code expires in ${process.env.OTP_EXPIRY_MINUTES ?? 10} minutes. If you didn't request this, you can safely ignore this email.</p>
    </div>`;
  const text = `Your KANHAIYA verification code is: ${code} (expires in ${process.env.OTP_EXPIRY_MINUTES ?? 10} minutes)`;

  await sendEmail(to, subject, html, text);
}
