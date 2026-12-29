import { useEffect, useState } from "react";
import { donationLedger, isPreviewDonationLedger } from "./fundraising";

const preview = {
  donations: donationLedger,
  totalVnd: null,
  totalUnavailable: false,
  estimated: false,
  currencyCount: 0,
  isPreview: isPreviewDonationLedger,
};

function toAmount({ currency, amountMinor }) {
  return Number(amountMinor) / (currency === "VND" ? 1 : 100);
}

export function useDonationLedger(revision = 0) {
  const [ledger, setLedger] = useState(preview);
  useEffect(() => {
    let controller;
    async function load() {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch("/donations", { signal: request.signal });
        if (!response.ok) throw new Error("Donation totals unavailable");
        const data = await response.json();
        if (request.signal.aborted) return;
        if (!/^\d+$/u.test(String(data.totalVnd))) throw new Error("Invalid donation total");
        setLedger({
          donations: data.rows.map((item) => ({ ...item, amount: toAmount(item) })),
          totalVnd: data.totalVnd,
          totalUnavailable: false,
          estimated: data.estimated,
          currencyCount: data.totals.length,
          isPreview: false,
        });
      } catch {
        if (!request.signal.aborted) {
          setLedger((previous) => previous.totalVnd === null ? { ...previous, totalUnavailable: true } : previous);
        }
      }
    }
    load();
    window.addEventListener("focus", load);
    return () => {
      window.removeEventListener("focus", load);
      controller?.abort();
    };
  }, [revision]);
  return ledger;
}

export async function postPayPalDonation(action, body) {
  const response = await fetch(`/donations/paypal/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json();
}
