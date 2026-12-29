import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { postPayPalDonation } from "../../data/useDonationLedger";
import { getLocalizedPath } from "../../routing/paths";
import { useSiteCopy, useSiteLanguage } from "../../routing/useSiteCopy";
import "./Donate.css";

export default function DonationComplete() {
  const t = useSiteCopy();
  const language = useSiteLanguage();
  const [params] = useSearchParams();
  const checkoutId = params.get("checkout");
  const orderId = params.get("token");
  const hasReference = Boolean(checkoutId && orderId);
  const [confirmation, setConfirmation] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const confirmationKey = JSON.stringify([checkoutId, orderId, attempt]);
  const status = confirmation?.key === confirmationKey ? confirmation.status : "checking";
  const confirmed = hasReference && status === "confirmed";
  const checking = hasReference && status === "checking";
  const donatePath = getLocalizedPath("donate", language);
  const returnUrl = `${donatePath}?${new URLSearchParams({ checkout: checkoutId, token: orderId })}`;

  useEffect(() => {
    if (!hasReference) return;
    let active = true;
    async function confirm() {
      try {
        const result = await postPayPalDonation("confirm", { checkoutId, orderId });
        if (active) setConfirmation({ key: confirmationKey, status: result.status });
      } catch {
        if (active) setConfirmation({ key: confirmationKey, status: "unconfirmed" });
      }
    }
    confirm();
    return () => { active = false; };
  }, [checkoutId, orderId, hasReference, confirmationKey]);

  useEffect(() => {
    if (!confirmed) return;
    const timer = window.setTimeout(() => window.location.replace(returnUrl), 2_000);
    return () => window.clearTimeout(timer);
  }, [confirmed, returnUrl]);

  return (
    <article className="donate-page" aria-labelledby="donation-result-title">
      <header className="donate-page__hero">
        <div className="donate-page__wrap donate-page__status-layout">
          <div role="status">
            <h1 id="donation-result-title">{t(confirmed ? "Payment successful" : "Donation status")}</h1>
            <p>{t(confirmed ? "Your donation is confirmed. You’ll return to the Donate page shortly."
              : checking ? "Confirming your donation with PayPal…" : "PayPal has not confirmed your donation yet.")}</p>
          </div>
          {hasReference && !checking && !confirmed && (
            <button type="button" onClick={() => setAttempt((value) => value + 1)}>{t("Check again")}</button>
          )}
          {!checking && <a href={confirmed ? returnUrl : donatePath}>{t("Back to Donate")}</a>}
        </div>
      </header>
    </article>
  );
}
