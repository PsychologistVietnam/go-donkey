import { getDonationLedger } from "../models/donation.model.js";
import { startDonation, completeDonation } from "../services/donation.service.js";
import { paypalEnvironment, verifyPayPalWebhook } from "../services/paypal.service.js";
import { getDonationTotalInVnd } from "../services/donation-exchange.service.js";
import { log, warn, safeLogCode } from "../utils/logger.js";

export function getPayPalCheckoutConfig(req, res) {
  const environment = paypalEnvironment();
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim();
  if (!environment || !clientId) {
    return res.status(503).json({ status: "unavailable" });
  }
  return res.set("Cache-Control", "no-store").json({ clientId, environment });
}

export async function listDonations(req, res) {
  try {
    const ledger = await getDonationLedger(paypalEnvironment() === "sandbox");
    const summary = await getDonationTotalInVnd(ledger.totals);
    res.set("Cache-Control", "no-store").json({ ...ledger, ...summary });
  } catch (error) {
    warn("[Donation] Ledger could not be loaded", { code: safeLogCode(error.code) });
    res.status(503).json({ status: "unavailable" });
  }
}

export async function createDonation(req, res) {
  try {
    const result = await startDonation(req.body);
    const status = { created: 201, invalid: 400, unavailable: 503 };
    res.status(status[result.status]).json(result);
  } catch (error) {
    warn("[Donation] Checkout could not be created", { code: safeLogCode(error.code) });
    res.status(503).json({ status: "unavailable" });
  }
}

export async function confirmDonation(req, res) {
  const { orderId, checkoutId } = req.body ?? {};
  if (typeof checkoutId !== "string" || !/^[a-f0-9-]{36}$/u.test(checkoutId)) {
    return res.status(400).json({ status: "invalid" });
  }
  try {
    const status = await completeDonation(orderId, checkoutId);
    res.status(status === "missing" ? 404 : 200).json({ status });
  } catch (error) {
    warn("[Donation] Checkout could not be confirmed", { code: safeLogCode(error.code) });
    res.status(503).json({ status: "unavailable" });
  }
}

export async function paypalWebhook(req, res) {
  const event = req.body;
  if (typeof event?.id !== "string" || !/^[A-Z0-9-]{1,80}$/u.test(event.id)) return res.sendStatus(400);
  const orderId = {
    "CHECKOUT.ORDER.APPROVED": event.resource?.id,
    "PAYMENT.CAPTURE.COMPLETED": event.resource?.supplementary_data?.related_ids?.order_id,
  }[event.event_type];
  if (typeof orderId !== "string") return res.sendStatus(204);
  try {
    if (!(await verifyPayPalWebhook(req.headers, event))) {
      warn("[Donation] PayPal webhook verification failed", { event: event.event_type });
      return res.sendStatus(403);
    }
    const status = await completeDonation(orderId);
    log("[Donation] PayPal webhook processed", { event: event.event_type, status });
    return res.sendStatus(status === "pending" && event.event_type === "PAYMENT.CAPTURE.COMPLETED" ? 503 : 204);
  } catch (error) {
    warn("[Donation] PayPal webhook processing failed", { event: event.event_type, code: safeLogCode(error.code) });
    return res.sendStatus(503);
  }
}
