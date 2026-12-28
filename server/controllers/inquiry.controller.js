import { prepareInquiry } from "../services/inquiry.service.js";
import { sendInquiry } from "../services/inquiry-mail.service.js";
import { warn } from "../utils/logger.js";

function diagnosticCode(value) {
  return typeof value === "string" && /^[A-Z][A-Z0-9_]{1,39}$/.test(value) ? value : undefined;
}

export async function submitInquiry(req, res) {
  if (!req.is("application/json")) {
    return res.status(415).json({ success: false, message: "Please send the form as JSON." });
  }

  const inquiry = prepareInquiry(req.body);
  if (!inquiry) {
    return res.status(400).json({ success: false, message: "Please check the form fields and try again." });
  }

  try {
    await sendInquiry(inquiry);
    return res.json({ success: true });
  } catch (error) {
    const status = error?.responseCode;
    warn("Contact form delivery failed.", {
      code: diagnosticCode(error?.code) ?? "UNKNOWN",
      networkCode: diagnosticCode(error?.originalCode),
      timeoutType: diagnosticCode(error?.timeoutType),
      smtpStatus: Number.isInteger(status) && status >= 400 && status <= 599 ? status : undefined,
    });
  }

  return res.status(503).json({
    success: false,
    message: "We could not send your message right now. Please try again later.",
  });
}
