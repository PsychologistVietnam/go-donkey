import { randomUUID } from "node:crypto";
import { contactEmail } from "../../shared/contact.js";
import * as donations from "../models/donation.model.js";
import { createPayPalDonationOrder, capturePayPalDonationOrder, paypalEnvironment } from "./paypal.service.js";
import { sendDonationEmail } from "./inquiry-mail.service.js";
import { getVietnamTimestamp, log, warn, safeLogCode } from "../utils/logger.js";

const languages = ["en", "vi", "nl"];
const thankYouMessages = {
  en: {
    subject: "Thank you for supporting HOPE",
    greeting: (name) => name ? `Dear ${name},` : "Hello,",
    text: (amount) => `Thank you so much for your donation of ${amount}. Your support encourages us to keep walking, open more conversations about mental health across Vietnam, and help HOPE be there for people who need someone to listen.`,
  },
  vi: {
    subject: "Cảm ơn bạn đã ủng hộ HOPE",
    greeting: (name) => name ? `Chào ${name},` : "Chào bạn,",
    text: (amount) => `Cảm ơn bạn rất nhiều vì đã ủng hộ ${amount}. Sự đồng hành của bạn tiếp thêm động lực để Go Donkey tiếp tục hành trình, mở thêm những cuộc trò chuyện về sức khỏe tinh thần trên khắp Việt Nam và giúp HOPE ở bên những người đang cần được lắng nghe.`,
  },
  nl: {
    subject: "Bedankt voor je steun aan HOPE",
    greeting: (name) => name ? `Beste ${name},` : "Hallo,",
    text: (amount) => `Heel erg bedankt voor je donatie van ${amount}. Jouw steun geeft ons de moed om verder te lopen, in heel Vietnam vaker over mentale gezondheid te praten en HOPE te helpen er te zijn voor mensen die iemand nodig hebben die luistert.`,
  },
};
const locale = { en: "en-US", vi: "vi-VN", nl: "nl-NL" };

function getSiteOrigin() {
  const production = process.env.NODE_ENV === "production";
  const url = new URL(process.env.DONATION_SITE_URL || (production ? "https://godonkey.org" : "http://localhost:5173"));
  if (url.protocol === "https:" || (!production && url.protocol === "http:" && url.hostname === "localhost")) {
    return url.origin;
  }
  throw new Error("Invalid DONATION_SITE_URL.");
}

export async function startDonation(input) {
  const environment = paypalEnvironment();
  if (!environment || (environment === "live" && !process.env.PAYPAL_WEBHOOK_ID)) {
    return { status: "unavailable" };
  }
  const { currency, amountMinor, language, email, name, message, publishMessage, anonymous } = input ?? {};
  if (!["USD", "EUR"].includes(currency) || !Number.isSafeInteger(amountMinor) || amountMinor < 1
    || amountMinor > 999_999_999_999 || !languages.includes(language)
    || typeof email !== "string" || email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/u.test(email)
    || typeof name !== "string" || name.length > 160 || typeof message !== "string" || message.length > 500
    || typeof publishMessage !== "boolean" || typeof anonymous !== "boolean") {
    return { status: "invalid" };
  }
  const checkoutId = randomUUID();
  const path = language === "en" ? "/donate" : `/${language}/donate`;
  const returnUrl = new URL(`${path}/complete`, getSiteOrigin());
  returnUrl.searchParams.set("checkout", checkoutId);
  const cancelUrl = new URL(path, returnUrl);
  cancelUrl.searchParams.set("paypal", "cancelled");
  const provider = `paypal-${environment}`;
  const { orderId, approvalUrl } = await createPayPalDonationOrder({
    currency, amountMinor, requestId: checkoutId, returnUrl: returnUrl.href, cancelUrl: cancelUrl.href,
  });
  // The browser receives the approval URL only after the expected amount and donor details are stored.
  await donations.savePayPalDonation({
    provider, checkoutId, orderId, currency, amountMinor, language, email, name: name.trim() || null,
    message: message.trim() || null, publishMessage, anonymous,
  });
  log("[Donation] Pending donation saved", { environment, currency, amountMinor });
  return { status: "created", approvalUrl, orderId, checkoutId };
}

async function deliverDonationEmail(donationId, recipient, email) {
  const details = { donationId, recipient };
  try {
    if (!(await donations.claimDonationEmail(donationId, recipient))) return;
    let delivery;
    try {
      delivery = await sendDonationEmail(email);
    } catch (error) {
      warn("[Donation] Email failed", {
        ...details,
        code: safeLogCode(error.code),
        smtpStatus: Number.isInteger(error.responseCode) ? error.responseCode : undefined,
      });
      await donations.finishDonationEmail(donationId, recipient, false);
      return;
    }
    await donations.finishDonationEmail(donationId, recipient, true);
    log("[Donation] Email accepted by SMTP", { ...details, smtpStatus: delivery.smtpStatus });
  } catch (error) {
    warn("[Donation] Email state could not be updated", { ...details, code: safeLogCode(error.code) });
  }
}

async function sendDonationEmails(donation, environment) {
  const language = languages.includes(donation.donor_language) ? donation.donor_language : "en";
  const template = thankYouMessages[language];
  const subjectPrefix = environment === "sandbox" ? "[Sandbox] " : "";
  const formatAmount = (displayLocale) => {
    const value = new Intl.NumberFormat(displayLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      .format(Number(donation.amount_minor) / 100);
    return `${value} ${donation.currency_code}`;
  };
  const date = new Date(donation.donated_at ?? NaN);
  const time = Number.isFinite(date.getTime()) ? `${getVietnamTimestamp(date)} (Vietnam time, UTC+7)` : "Unavailable";
  await Promise.all([
    deliverDonationEmail(donation.id, "staff", {
      to: contactEmail,
      subject: `${subjectPrefix}New donation on GoDonkey`,
      text: [
        "You have received a new donation through the GoDonkey website.",
        "",
        `Amount · ${formatAmount(locale.en)}`,
        `Name · ${donation.display_name || "Name not provided"}`,
        `Email · ${donation.email}`,
        `Donation time · ${time}`,
        "",
        "Message",
        donation.note || "No message was provided.",
      ].join("\n"),
      reference: `${donation.checkout_id}-staff`,
    }),
    deliverDonationEmail(donation.id, "donor", {
      to: donation.email,
      subject: `${subjectPrefix}${template.subject}`,
      text: `${template.greeting(donation.display_name)}\n\n${template.text(formatAmount(locale[language]))}\n\nGo Donkey`,
      reference: donation.checkout_id,
    }),
  ]);
}

export async function completeDonation(orderId, checkoutId) {
  const environment = paypalEnvironment();
  if (!environment || typeof orderId !== "string" || !/^[A-Z0-9]{1,36}$/u.test(orderId)) return "missing";
  const provider = `paypal-${environment}`;
  let donation = await donations.findPayPalDonation(provider, orderId);
  if (!donation || (checkoutId !== undefined && donation.checkout_id !== checkoutId)) return "missing";
  if (donation.status === "pending") {
    const capture = await capturePayPalDonationOrder({
      orderId, currency: donation.currency_code, amountMinor: Number(donation.amount_minor),
    });
    log("[Donation] PayPal capture checked", { donationId: donation.id, status: safeLogCode(capture.status) });
    if (capture.status !== "COMPLETED") return "pending";
    await donations.confirmPayPalDonation(donation.id, capture.captureId, capture.capturedAt);
    log("[Donation] Donation confirmed in MySQL", { donationId: donation.id });
    donation = await donations.findPayPalDonation(provider, orderId);
  }
  if (donation?.status !== "confirmed") return "missing";
  await sendDonationEmails(donation, environment);
  return "confirmed";
}
