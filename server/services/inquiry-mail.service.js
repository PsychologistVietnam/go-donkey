import nodemailer from "nodemailer";
import { contactEmail } from "../../shared/contact.js";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
const port = Number(SMTP_PORT || 587);
const transport = SMTP_HOST && SMTP_USER && SMTP_PASS && Number.isInteger(port) && port > 0 && port <= 65535
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
    })
  : null;

export async function sendInquiry({ subject, replyTo, text }) {
  if (!transport) {
    throw Object.assign(new Error("SMTP configuration is incomplete or invalid."), {
      code: "SMTP_CONFIG_INVALID",
    });
  }

  const delivery = await transport.sendMail({
    from: { name: "Go Donkey website", address: SMTP_USER },
    to: contactEmail,
    replyTo: { address: replyTo },
    subject,
    text,
  });
  if (!delivery.accepted.length) {
    throw Object.assign(new Error("SMTP did not accept the recipient."), {
      code: "SMTP_RECIPIENT_REJECTED",
    });
  }
}

export async function sendDonationEmail({ to, subject, text, reference }) {
  if (!transport) {
    throw Object.assign(new Error("SMTP configuration is incomplete or invalid."), { code: "SMTP_CONFIG_INVALID" });
  }
  const delivery = await transport.sendMail({
    from: { name: "Go Donkey", address: SMTP_USER },
    to: { address: to },
    subject,
    text,
    messageId: `<donation-${reference}@godonkey.org>`,
  });
  if (!delivery.accepted.length) {
    throw Object.assign(new Error("SMTP did not accept the recipient."), { code: "SMTP_RECIPIENT_REJECTED" });
  }
  return { smtpStatus: Number(/^\d{3}/u.exec(delivery.response ?? "")?.[0]) || undefined };
}
