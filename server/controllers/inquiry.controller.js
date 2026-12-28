import { prepareInquiry } from "../services/inquiry.service.js";
import { sendInquiry } from "../services/inquiry-mail.service.js";
import { warn } from "../utils/logger.js";

export async function submitInquiry(req, res) {
  if (!req.is("application/json")) {
    return res.status(415).json({ success: false, message: "Please send the form as JSON." });
  }

  const inquiry = prepareInquiry(req.body);
  if (!inquiry) {
    return res.status(400).json({ success: false, message: "Please check the form fields and try again." });
  }

  try {
    if (await sendInquiry(inquiry)) {
      return res.json({ success: true });
    }
  } catch {
    warn("Contact form delivery failed.");
  }

  return res.status(503).json({
    success: false,
    message: "We could not send your message right now. Please try again later.",
  });
}
