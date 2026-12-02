import "server-only";
import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

export type Mail = { to: string; subject: string; text: string; html?: string };
export type SendResult = { delivered: boolean };

const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM);
const prod = process.env.NODE_ENV === "production";

/**
 * Transactional mail. Adapters:
 *  - SMTP (set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM) — works with any provider.
 *  - Console (development only): prints the message, including links, to the server log.
 *  - Unconfigured production: logs an error and reports delivered=false. Never pretends to send.
 */
export async function sendMail(mail: Mail): Promise<SendResult> {
  if (smtpConfigured) {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    try {
      await transport.sendMail({ from: process.env.MAIL_FROM, ...mail });
      return { delivered: true };
    } catch (err) {
      console.error("mail send failed", err);
      return { delivered: false };
    }
  }
  if (!prod) {
    console.log(`\n[mail:console] To: ${mail.to}\nSubject: ${mail.subject}\n${mail.text}\n`);
    return { delivered: false };
  }
  console.error("mail NOT sent: SMTP is not configured (SMTP_HOST / MAIL_FROM)");
  return { delivered: false };
}

const link = (path: string, token: string) => `${siteConfig.url}${path}?token=${encodeURIComponent(token)}`;
const sign = `\n\n— ${siteConfig.name}`;

export const mails = {
  verifyEmail: (to: string, name: string, token: string): Mail => ({
    to,
    subject: "Verify your email address",
    text: `Hi ${name},\n\nConfirm your email address to finish setting up your account:\n${link("/account/verify-email", token)}\n\nThe link expires in 24 hours. If you did not create an account, ignore this email.${sign}`,
  }),
  resetPassword: (to: string, name: string, token: string): Mail => ({
    to,
    subject: "Reset your password",
    text: `Hi ${name},\n\nUse this link to choose a new password:\n${link("/account/reset-password", token)}\n\nThe link expires in 1 hour and works once. If you did not ask for this, ignore this email; your password is unchanged.${sign}`,
  }),
  alreadyRegistered: (to: string, name: string): Mail => ({
    to,
    subject: "You already have an account",
    text: `Hi ${name},\n\nSomeone tried to register with this email address, but an account already exists. You can sign in at ${siteConfig.url}/account/login, or reset your password at ${siteConfig.url}/account/forgot-password.\n\nIf this was not you, no action is needed.${sign}`,
  }),
};
