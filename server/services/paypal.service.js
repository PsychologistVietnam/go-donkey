const paypalOrigins = {
  sandbox: "https://api-m.sandbox.paypal.com",
  live: "https://api-m.paypal.com",
};
const orderPath = "/v2/checkout/orders";
const supportedCurrencies = new Set(["USD", "EUR"]);
const orderIdPattern = /^[A-Z0-9]{1,36}$/u;

function logPayPalResponse(operation, response, data) {
  const details = {
    operation,
    environment: paypalEnvironment(),
    httpStatus: response.status,
    debugId: safeLogCode(response.headers.get("paypal-debug-id")) ?? safeLogCode(data?.debug_id),
  };
  if (response.ok) {
    log("[PayPal] API response", {
      ...details,
      status: safeLogCode(data?.status ?? data?.verification_status),
    });
    return;
  }
  warn("[PayPal] API rejected request", {
    ...details,
    code: safeLogCode(data?.name ?? data?.error),
    issues: Array.isArray(data?.details) ? data.details.map((detail) => safeLogCode(detail?.issue)).filter(Boolean) : [],
  });
}

export function paypalEnvironment() {
  const environment = process.env.PAYPAL_ENV;
  return Object.hasOwn(paypalOrigins, environment) ? environment : null;
}

export async function getPayPalAccessToken() {
  const {
    PAYPAL_CLIENT_ID: clientId,
    PAYPAL_CLIENT_SECRET: clientSecret,
  } = process.env;

  const origin = paypalOrigins[paypalEnvironment()];
  if (!origin || !clientId?.trim() || !clientSecret?.trim()) {
    throw new Error("Set PAYPAL_ENV, PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.");
  }

  const credentials = Buffer.from(`${clientId.trim()}:${clientSecret.trim()}`, "utf8").toString("base64");
  let response;
  try {
    response = await fetch(`${origin}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
    });
  } catch (error) {
    warn("[PayPal] Token request failed", { code: safeLogCode(error.cause?.code ?? error.name) });
    throw new Error("PayPal could not be reached or did not respond in time.");
  }

  const data = await response.json().catch(() => null);
  logPayPalResponse("access token", response, data);
  if (!response.ok) {
    throw new Error(`PayPal rejected the token request (HTTP ${response.status}).`);
  }

  if (typeof data?.access_token !== "string" || !data.access_token.trim()) {
    throw new Error("PayPal did not return an access token.");
  }

  return data.access_token;
}

function donationAmount(currency, amountMinor) {
  if (!supportedCurrencies.has(currency) || !Number.isSafeInteger(amountMinor) || amountMinor < 1) {
    throw new Error("PayPal donations require a positive amount in USD or EUR.");
  }

  const decimalAmount = String(amountMinor).padStart(3, "0");
  return {
    currency_code: currency,
    value: `${decimalAmount.slice(0, -2)}.${decimalAmount.slice(-2)}`,
  };
}

async function requestPayPal(accessToken, path, { requestId, body } = {}) {
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/json",
  };
  const isPost = requestId !== undefined || body !== undefined;
  const operation = path === orderPath ? "create order"
    : path.endsWith("/capture") ? "capture order"
    : isPost ? "verify webhook" : "get order";
  if (requestId) headers["PayPal-Request-Id"] = requestId;
  if (isPost) {
    headers["Content-Type"] = "application/json";
    headers.Prefer = "return=representation";
  }
  let response;
  try {
    response = await fetch(`${paypalOrigins[paypalEnvironment()]}${path}`, {
      method: isPost ? "POST" : "GET",
      headers,
      body: isPost ? JSON.stringify(body ?? {}) : undefined,
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
    });
  } catch (error) {
    warn("[PayPal] API request failed", { operation, code: safeLogCode(error.cause?.code ?? error.name) });
    throw new Error("PayPal API request did not complete.");
  }

  const data = await response.json().catch(() => null);
  logPayPalResponse(operation, response, data);
  if (!response.ok) {
    throw new Error(`PayPal rejected the API request (HTTP ${response.status}).`);
  }
  return data;
}

async function requestOrder(...args) {
  const order = await requestPayPal(...args);
  if (typeof order?.id !== "string" || !orderIdPattern.test(order.id)) {
    throw new Error("PayPal did not return a valid order.");
  }
  return order;
}

export async function createPayPalDonationOrder({ currency, amountMinor, requestId, returnUrl, cancelUrl }) {
  const amount = donationAmount(currency, amountMinor);
  if (!requestId) throw new Error("A stable request ID is required to create a PayPal order.");
  const accessToken = await getPayPalAccessToken();
  const order = await requestOrder(accessToken, orderPath, {
    requestId,
    body: {
      intent: "CAPTURE",
      purchase_units: [{ amount, description: "Go Donkey · Support HOPE" }],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: "Go Donkey",
            landing_page: "GUEST_CHECKOUT",
            shipping_preference: "NO_SHIPPING",
            user_action: "PAY_NOW",
            return_url: returnUrl,
            cancel_url: cancelUrl,
          },
        },
      },
    },
  });
  const approvalLink = order.links?.find(({ rel }) => rel === "payer-action" || rel === "approve");
  const approvalUrl = URL.parse(approvalLink?.href ?? "");
  const allowedOrigins = paypalEnvironment() === "sandbox"
    ? ["https://www.sandbox.paypal.com", "https://sandbox.paypal.com"]
    : ["https://www.paypal.com", "https://paypal.com"];
  if (!allowedOrigins.includes(approvalUrl?.origin)) {
    throw new Error("PayPal did not return a valid approval link.");
  }
  return { orderId: order.id, approvalUrl: approvalUrl.href };
}

function verifyOrderAmount(order, orderId, amount) {
  const [purchaseUnit] = order.purchase_units ?? [];
  if (order.id !== orderId || order.purchase_units?.length !== 1
    || purchaseUnit?.amount?.currency_code !== amount.currency_code
    || purchaseUnit.amount.value !== amount.value) {
    throw new Error("The PayPal order does not match the donation.");
  }
  return purchaseUnit;
}

export async function capturePayPalDonationOrder({ orderId, currency, amountMinor }) {
  if (typeof orderId !== "string" || !orderIdPattern.test(orderId)) {
    throw new Error("Invalid PayPal order ID.");
  }
  const amount = donationAmount(currency, amountMinor);
  const accessToken = await getPayPalAccessToken();
  const path = `${orderPath}/${orderId}`;
  const order = await requestOrder(accessToken, path);
  let purchaseUnit = verifyOrderAmount(order, orderId, amount);
  // Retries inspect existing captures before asking PayPal to capture again.
  if (order.status === "APPROVED" && !purchaseUnit.payments?.captures?.length) {
    const capturedOrder = await requestOrder(accessToken, `${path}/capture`, { requestId: `capture-${orderId}` });
    if (capturedOrder.id !== orderId || capturedOrder.purchase_units?.length !== 1) {
      throw new Error("The PayPal capture response does not match the order.");
    }
    [purchaseUnit] = capturedOrder.purchase_units;
  }
  const captures = purchaseUnit.payments?.captures ?? [];
  if (!captures.length) return { status: "unconfirmed" };
  const [capture] = captures;
  if (captures.length !== 1 || !capture.id
    || capture.amount?.currency_code !== amount.currency_code || capture.amount.value !== amount.value) {
    throw new Error("The PayPal capture does not match the donation.");
  }
  const timestamp = Date.parse(capture.update_time ?? capture.create_time);
  const capturedAt = Number.isFinite(timestamp) ? new Date(timestamp).toISOString().slice(0, 19).replace("T", " ") : null;
  return { status: capture.status, captureId: capture.id, capturedAt };
}

export async function verifyPayPalWebhook(headers, event) {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  const fields = {
    transmission_id: headers["paypal-transmission-id"],
    transmission_time: headers["paypal-transmission-time"],
    cert_url: headers["paypal-cert-url"],
    auth_algo: headers["paypal-auth-algo"],
    transmission_sig: headers["paypal-transmission-sig"],
  };
  if (!webhookId || !Object.values(fields).every((value) => typeof value === "string" && value)) {
    return false;
  }
  const accessToken = await getPayPalAccessToken();
  const result = await requestPayPal(accessToken, "/v1/notifications/verify-webhook-signature", {
    body: { ...fields, webhook_id: webhookId, webhook_event: event },
  });
  return result?.verification_status === "SUCCESS";
}
import { log, warn, safeLogCode } from "../utils/logger.js";

