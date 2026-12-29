import { warn } from "../utils/logger.js";

// Vietcombank transfer-buying rates published on 29 December 2026.
// Keep a reference available if the public feed cannot be reached at startup.
const publishedRates = { USD: 2_572_000n, EUR: 2_719_751n };
const rateFeed = "https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx";
const refreshIntervalMs = 60 * 60 * 1000;
let rates = publishedRates;
let refreshAfter = 0;
let refreshInProgress;

function readTransferRate(xml, currency) {
  const rateRow = xml.match(/<Exrate\s[^>]+>/gu)?.find((row) => row.includes(`CurrencyCode="${currency}"`));
  const value = rateRow?.match(/\bTransfer="([^"]+)"/u)?.[1].replaceAll(",", "");
  if (!value || !/^\d+(?:\.\d{1,2})?$/u.test(value)) throw new Error("Invalid transfer rate.");
  const [whole, fraction = ""] = value.split(".");
  const hundredths = BigInt(whole + fraction.padEnd(2, "0"));
  if (hundredths <= 0n) throw new Error("Missing transfer rate.");
  return hundredths;
}

async function refreshRates() {
  try {
    const response = await fetch(rateFeed, { signal: AbortSignal.timeout(3500) });
    if (!response.ok) throw new Error("Bank rate feed unavailable.");
    const xml = await response.text();
    rates = { USD: readTransferRate(xml, "USD"), EUR: readTransferRate(xml, "EUR") };
    refreshAfter = Date.now() + refreshIntervalMs;
  } catch {
    refreshAfter = Date.now() + 5 * 60 * 1000;
    warn("[Donation] Using last known Vietcombank transfer rates.");
  }
}

export async function getDonationTotalInVnd(totals) {
  const byCurrency = Object.fromEntries(totals.map(({ currency, amountMinor }) => [currency, BigInt(amountMinor)]));
  const vnd = byCurrency.VND ?? 0n;
  const usd = byCurrency.USD ?? 0n;
  const eur = byCurrency.EUR ?? 0n;
  if (!usd && !eur) return { totalVnd: vnd.toString(), estimated: false };

  if (Date.now() >= refreshAfter) {
    refreshInProgress ??= refreshRates().finally(() => { refreshInProgress = undefined; });
    await refreshInProgress;
  }

  // Foreign donations and exchange rates both use two decimal places.
  const convertedVnd = (usd * rates.USD + eur * rates.EUR + 5_000n) / 10_000n;
  return { totalVnd: (vnd + convertedVnd).toString(), estimated: true };
}
