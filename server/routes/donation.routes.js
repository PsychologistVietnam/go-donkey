import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { confirmDonation, createDonation, getPayPalCheckoutConfig, listDonations, paypalWebhook } from "../controllers/donation.controller.js";

const router = Router();
const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { status: "limited" },
});

router.get("/", listDonations);
router.get("/paypal/config", getPayPalCheckoutConfig);
router.post("/paypal/orders", checkoutLimiter, createDonation);
router.post("/paypal/confirm", checkoutLimiter, confirmDonation);
router.post("/paypal/webhook", paypalWebhook);

export default router;
