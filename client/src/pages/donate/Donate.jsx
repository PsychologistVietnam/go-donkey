import { useSiteCopy, useSiteLanguage } from "../../routing/useSiteCopy";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { fundraising } from "../../data/fundraising";
import { postPayPalDonation, useDonationLedger } from "../../data/useDonationLedger";
import { preparePayPalCheckout } from "../../data/paypalCheckout";
import { getDisplayLocale, getLocalizedPath } from "../../routing/paths";
import "./Donate.css";
const amountOptions = {
  VND: [100_000, 250_000, 500_000],
  USD: [5, 10, 100],
  EUR: [5, 10, 100],
};
const defaultCurrencies = { vi: "VND", en: "USD", nl: "EUR" };
const internationalRatesInCents = [1, 5, 10, 25, 50, 100];
const sponsorshipRates = {
  VND: [500, 1_000, 2_000, 5_000, 10_000, 20_000],
  USD: internationalRatesInCents,
  EUR: internationalRatesInCents,
};
const sponsorshipDistances = [50, 100, 500, 3_450];
const journeyDistanceKm = 3_450;
const annualHotlineBudget = [
  { title: "Volunteer Reimbursements", millions: 150, description: "Small reimbursements for our hotline volunteers." },
  { title: "Marketing & Outreach", millions: 60, description: "Reach more people who need support." },
  { title: "24/7 Hotline Expansion", millions: 200, description: "Make support available around the clock." },
  { title: "Operations & Training", millions: 160, description: "Maintenance, training and domain costs." },
];
const annualFundingGoal = annualHotlineBudget.reduce((sum, item) => sum + item.millions, 0);
const hopeTeamNotes = [
  "If today feels heavy, reaching out to someone you trust can be a first step.",
  "Sometimes the most helpful thing we can do is listen and give someone time to speak.",
  "Thank you for making space for conversations about mental health in your community.",
];

function closeOnBackdrop(event) {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;
  const { top, bottom, left, right } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
}

function closeOnCancel(event) {
  event.preventDefault();
  event.currentTarget.close();
}

function HopeMessageCard({ message, formatDate }) {
  return (
    <blockquote className="donate-page__hope-message">
      <p>{message.publicMessage}</p>
      <footer>
        <span>{message.displayName}</span>
        {message.date && <time dateTime={message.date}>{formatDate(message.date)}</time>}
      </footer>
    </blockquote>
  );
}

function getDonationSelection(language, currency = defaultCurrencies[language] ?? "USD") {
  return {
    language,
    currency,
    amountChoice: String(amountOptions[currency][1]),
    customAmount: "",
    sponsorshipRate: sponsorshipRates[currency][1],
  };
}

function Donate() {
  const t = useSiteCopy();
  const language = useSiteLanguage();
  const numberFormatter = new Intl.NumberFormat(getDisplayLocale(language, "vi-VN"));
  const internationalNumberFormatter = new Intl.NumberFormat(getDisplayLocale(language, "en-US"));
  const percentageFormatter = new Intl.NumberFormat(getDisplayLocale(language), {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const dateFormatter = new Intl.DateTimeFormat(getDisplayLocale(language), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const formatNumber = (value) => numberFormatter.format(value);
  const formatMoney = (value, currency = fundraising.currency) => {
    const formatter = currency === fundraising.currency ? numberFormatter : internationalNumberFormatter;
    return `${formatter.format(value)} ${currency}`;
  };
  const formatDate = (value) => dateFormatter.format(new Date(value));
  const { hash, search, state } = useLocation();
  const navigate = useNavigate();
  const givingFormRef = useRef(null);
  const thanksDialogRef = useRef(null);
  const messagesDialogRef = useRef(null);
  const messagesTriggerRef = useRef(null);
  const sponsorshipDialogRef = useRef(null);
  const sponsorshipTriggerRef = useRef(null);
  const [sortOrder, setSortOrder] = useState(
    () => new URLSearchParams(search).get("sort") === "newest" ? "date-desc" : "amount-desc",
  );
  const [storedSelection, setSelection] = useState(() => {
    const bankAmount = state?.bankTransferAmount;
    if (typeof bankAmount !== "string") return getDonationSelection(language);
    return { ...getDonationSelection(language, "VND"), amountChoice: "custom", customAmount: bankAmount };
  });
  const selection = storedSelection.language === language ? storedSelection : getDonationSelection(language);
  if (selection !== storedSelection) setSelection(selection);
  const { currency, amountChoice, customAmount, sponsorshipRate } = selection;
  const isBaseCurrency = currency === fundraising.currency;
  const currencyLocale = getDisplayLocale(language, "en-US");
  const currencyOptions = {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 2,
  };
  const currencyFormatter = new Intl.NumberFormat(currencyLocale, { ...currencyOptions, minimumFractionDigits: 0 });
  const fractionalRateFormatter = new Intl.NumberFormat(currencyLocale, { ...currencyOptions, minimumFractionDigits: 2 });
  const unitsPerCurrency = isBaseCurrency ? 1 : 100;
  const formatSponsorshipMoney = isBaseCurrency ? formatMoney : currencyFormatter.format;
  const formatSponsorshipRate = (rate) => {
    const value = rate / unitsPerCurrency;
    return !isBaseCurrency && value < 1 ? fractionalRateFormatter.format(value) : formatSponsorshipMoney(value);
  };
  const [sponsorshipKm, setSponsorshipKm] = useState(sponsorshipDistances[0]);
  const [donationFeedback, setDonationFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paypalCheckout, setPayPalCheckout] = useState(null);
  const [confirmationStatus, setConfirmationStatus] = useState("");
  const [confirmAttempt, setConfirmAttempt] = useState(0);
  const [ledgerRevision, setLedgerRevision] = useState(0);
  const { donations: donationLedger, totalVnd, totalUnavailable, estimated, currencyCount, isPreview: isPreviewData } = useDonationLedger(ledgerRevision);
  const checkoutParams = new URLSearchParams(search);
  const checkoutId = checkoutParams.get("checkout");
  const paypalOrderId = checkoutParams.get("token");
  const checkoutCancelled = checkoutParams.get("paypal") === "cancelled";
  const returnedFromPayPal = Boolean(checkoutId && paypalOrderId && !checkoutCancelled);
  const paypalCheckoutKey = `${language}-${currency}`;
  const paypalPreparing = !isBaseCurrency && paypalCheckout?.key !== paypalCheckoutKey;
  const ledgerDonations = donationLedger.map((donation) => ({
    ...donation,
    displayName: (isPreviewData ? t(donation.displayName) : donation.displayName) || t("Anonymous supporter"),
    publicMessage: (isPreviewData ? t(donation.publicMessage) : donation.publicMessage)?.trim(),
  }));
  const supporterMessages = (isPreviewData ? [] : ledgerDonations)
    .filter((donation) => donation.publicMessage)
    .sort((first, second) => second.date.localeCompare(first.date));
  const hopeMessages = [
    ...supporterMessages,
    ...hopeTeamNotes.map((note, index) => ({
      id: `team-note-${index + 1}`,
      displayName: t("Anonymous"),
      publicMessage: t(note),
    })),
  ].slice(0, 3);
  const linkedDonation = ledgerDonations.find(
    (donation) => hash === `#donation-${encodeURIComponent(donation.id)}`,
  );
  const linkedRowId = linkedDonation ? `donation-${linkedDonation.id}` : "";
  const sponsorshipTotal = (sponsorshipRate * sponsorshipKm) / unitsPerCurrency;

  useEffect(() => {
    if (isBaseCurrency) return;
    let active = true;
    function ready(instance) {
      if (!active) return;
      active = false;
      window.clearTimeout(timeout);
      setPayPalCheckout({ key: paypalCheckoutKey, instance });
    }
    const timeout = window.setTimeout(() => ready(null), 8_000);
    preparePayPalCheckout(language, currency).then(ready, () => ready(null));
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [currency, isBaseCurrency, language, paypalCheckoutKey]);

  useEffect(() => {
    if (!returnedFromPayPal) return;
    let active = true;
    async function confirm() {
      try {
        const { status } = await postPayPalDonation("confirm", { checkoutId, orderId: paypalOrderId });
        if (!active) return;
        setConfirmationStatus(status);
        if (status === "confirmed") {
          setLedgerRevision((revision) => revision + 1);
          thanksDialogRef.current?.showModal();
        }
      } catch {
        if (active) setConfirmationStatus("unavailable");
      }
    }
    confirm();
    return () => { active = false; };
  }, [returnedFromPayPal, checkoutId, paypalOrderId, confirmAttempt]);

  function clearCheckoutReturn() {
    for (const param of ["checkout", "token", "PayerID", "paypal"]) checkoutParams.delete(param);
    navigate({ search: checkoutParams.toString(), hash }, { replace: true });
  }

  useEffect(() => {
    if (hash !== "#donate-ledger" && !hash.startsWith("#donation-")) return;
    const frame = window.requestAnimationFrame(() => {
      const row = linkedRowId && document.getElementById(linkedRowId);
      const target = row || document.getElementById("donate-ledger");
      target?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, linkedRowId]);

  const visibleDonations = [...ledgerDonations].sort((first, second) => {
    if (sortOrder === "amount-desc") {
      const firstCurrency = first.currency || "VND";
      const secondCurrency = second.currency || "VND";
      return firstCurrency.localeCompare(secondCurrency) || second.amount - first.amount;
    }
    if (sortOrder === "date-asc") return first.date.localeCompare(second.date);
    return second.date.localeCompare(first.date);
  });

  function scrollToGivingForm() {
    givingFormRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  }

  async function handleDonationSubmit(event) {
    event.preventDefault();
    if (submitting || paypalPreparing) return;
    const amount = Number(amountChoice === "custom" ? customAmount.replace(",", ".") : amountChoice);
    if (!Number.isFinite(amount) || amount < (isBaseCurrency ? 1_000 : 0.01)) {
      setDonationFeedback(isBaseCurrency ? "Enter an amount of at least 1.000 VND." : "Enter an amount greater than zero.");
      return;
    }
    if (isBaseCurrency) {
      setDonationFeedback("Bank transfer in VND is not available yet.");
      return;
    }
    const fields = new FormData(event.currentTarget);
    setDonationFeedback("");
    setConfirmationStatus("");
    setSubmitting(true);
    const order = postPayPalDonation("orders", {
      currency, amountMinor: Math.round(amount * 100), language,
      email: fields.get("email").trim(), name: fields.get("name"), message: fields.get("message"),
      publishMessage: fields.get("message-visibility") === "public", anonymous: fields.has("anonymous-publicly"),
    }).then((result) => {
      if (result.status !== "created") throw Object.assign(new Error("Order unavailable"), { status: result.status });
      return result;
    });
    // The SDK needs the order promise while the submit click can still open a popup.
    const sdkOrder = order.then(({ orderId }) => ({ orderId }));
    sdkOrder.catch(() => {});
    let finished = false;
    async function handleCheckoutError(error) {
      if (finished) return;
      finished = true;
      if (error?.isRecoverable || error?.code === "ERR_DEV_UNABLE_TO_OPEN_POPUP") {
        try {
          window.location.assign((await order).approvalUrl);
          return;
        } catch (orderError) {
          error = orderError;
        }
      }
      setDonationFeedback(error?.status === "invalid" ? "Please check your donation amount and email." : "PayPal is temporarily unavailable. Please try again.");
      setSubmitting(false);
    }
    try {
      if (!paypalCheckout?.instance) {
        window.location.assign((await order).approvalUrl);
        return;
      }
      const session = paypalCheckout.instance.createPayPalOneTimePaymentSession({
        async onApprove({ orderId }) {
          if (finished) return;
          const result = await order;
          if (result.orderId !== orderId) throw new Error("PayPal returned an unexpected order.");
          finished = true;
          const params = new URLSearchParams({ checkout: result.checkoutId, token: orderId });
          navigate({ pathname: getLocalizedPath("donate/complete", language), search: params.toString() }, { replace: true });
        },
        onCancel() {
          if (finished) return;
          finished = true;
          setDonationFeedback("PayPal checkout was cancelled.");
          setSubmitting(false);
        },
        onError: handleCheckoutError,
      });
      await session.start({ presentationMode: "popup" }, sdkOrder);
    } catch (error) {
      await handleCheckoutError(error);
    }
  }

  function useSponsorshipAmount() {
    setSelection({ ...selection, amountChoice: "custom", customAmount: String(sponsorshipTotal) });
    setDonationFeedback("");
    sponsorshipDialogRef.current?.close();
    scrollToGivingForm();
  }

  function changeCurrency(event) {
    setSelection(getDonationSelection(language, event.target.value));
    setDonationFeedback("");
  }

  function changeCustomAmount(event) {
    const value = event.target.value;
    if (isBaseCurrency) {
      setSelection({ ...selection, customAmount: value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12) });
    } else if (/^\d{0,10}(?:[.,]\d{0,2})?$/.test(value)) {
      setSelection({ ...selection, customAmount: value });
    }
  }

  return (
    <article className="donate-page" aria-labelledby="donate-title">
      <div className="donate-page__hero">
        <div className="donate-page__wrap donate-page__hero-layout">
          <header className="donate-page__hero-copy">
            <span className="donate-page__eyebrow">{t("Support HOPE")}</span>
            <h1 id="donate-title">{t("Every gift helps hope go further.")}</h1>

            <div className="donate-page__total" aria-label={t("Public fundraising summary")}>
              <span className="donate-page__total-label">
                {t(totalUnavailable ? "Donation total unavailable" : estimated ? "Estimated total donations" : "Total donations")}
              </span>
              <strong className="donate-page__total-amount" aria-live="polite">
                <span>{totalVnd === null ? "—" : formatNumber(totalVnd)}</span><small>VND</small>
              </strong>
              <p className="donate-page__total-note">
                {t("USD and EUR donations are converted to VND for the displayed total.")}
              </p>
            </div>
          </header>

          <form id="donate-form" className="donate-page__giving-form" aria-labelledby="donate-giving-title" ref={givingFormRef} onSubmit={handleDonationSubmit} onChange={() => setDonationFeedback("")}>
            <h2 id="donate-giving-title">{t("Make a Donation")}</h2>
            {checkoutCancelled && <p role="status">{t("PayPal checkout was cancelled.")}{" "}<button type="button" onClick={clearCheckoutReturn}>{t("Dismiss")}</button></p>}
            {returnedFromPayPal && confirmationStatus !== "confirmed" && (
              <p role="status">
                {t(confirmationStatus ? "PayPal has not confirmed your donation yet." : "Confirming your donation with PayPal…")}
                {confirmationStatus && <>{" "}<button type="button" onClick={() => {
                  setConfirmationStatus("");
                  setConfirmAttempt((attempt) => attempt + 1);
                }}>{t("Check again")}</button></>}
              </p>
            )}
            <div className="donate-page__currency-picker">
              <label htmlFor="donation-currency">{t("Donation currency")}</label>
              <div className="donate-page__currency-actions">
                <select id="donation-currency" value={currency} onChange={changeCurrency}>
                  {Object.keys(amountOptions).map((code) => <option key={code} value={code}>{code}</option>)}
                </select>
                <button
                  className="donate-page__sponsorship-trigger"
                  ref={sponsorshipTriggerRef}
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => sponsorshipDialogRef.current?.showModal()}
                >
                  {t("Sponsor by kilometre")}
                </button>
              </div>
            </div>
            <fieldset>
              <legend>{t("Donation amount (")}{currency})</legend>
              <div className="donate-page__amount-options">
                <label className={amountChoice === "custom" ? "is-selected" : ""}>
                  <input type="radio" name="donation-amount" value="custom" checked={amountChoice === "custom"} onChange={() => setSelection({ ...selection, amountChoice: "custom" })} />
                  {t("Other")}
                </label>
                {amountOptions[currency].map((amount) => (
                  <label key={amount} className={amountChoice === String(amount) ? "is-selected" : ""}>
                    <input type="radio" name="donation-amount" value={amount} checked={amountChoice === String(amount)} onChange={() => setSelection({ ...selection, amountChoice: String(amount) })} />
                    {isBaseCurrency ? formatNumber(amount) : currencyFormatter.format(amount)}
                  </label>
                ))}
              </div>
              {amountChoice === "custom" && (
                <input
                  className="donate-page__custom-value"
                  name="custom-amount"
                  type="text"
                  inputMode={isBaseCurrency ? "numeric" : "decimal"}
                  value={isBaseCurrency && customAmount ? formatNumber(Number(customAmount)) : customAmount}
                  onChange={changeCustomAmount}
                  required
                  aria-label={t("Enter amount in {currency}", { currency })}
                  placeholder={t("Enter amount in {currency}", { currency })}
                />
              )}
            </fieldset>
            <div className="donate-page__contact-fields">
              <div className="donate-page__field">
                <label htmlFor="donation-name">{t("Name or Organisation")}</label>
                <input id="donation-name" name="name" type="text" autoComplete="name" maxLength={160} placeholder={t("Enter name")} />
              </div>
              {!isBaseCurrency && (
                <div className="donate-page__field">
                  <label htmlFor="donation-email">{t("My email")}</label>
                  <input id="donation-email" name="email" type="email" autoComplete="email" maxLength={254} required />
                </div>
              )}
            </div>
            <div className="donate-page__message-field">
              <label htmlFor="donation-message">{t("Leave a Message of HOPE")}</label>
              <textarea id="donation-message" name="message" rows="4" maxLength={500} placeholder={t("Write a message...")}></textarea>
            </div>
            <fieldset className="donate-page__message-options">
              <legend>{t("Message privacy")}</legend>
              <label><input type="radio" name="message-visibility" value="private" defaultChecked />{" " + t("Keep my message private (HOPE team only)")}</label>
              <label><input type="radio" name="message-visibility" value="public" />{" " + t("Publish my message on the website")}</label>
              <label><input type="checkbox" name="anonymous-publicly" />{" " + t("Keep my name anonymous publicly")}</label>
            </fieldset>
            <button className="donate-page__submit" type="submit" disabled={submitting || paypalPreparing}>
              {t(submitting ? "Opening PayPal…" : paypalPreparing ? "Preparing PayPal…" : "Donate now")} <span aria-hidden="true">→</span>
            </button>
            {donationFeedback && <p className="donate-page__form-feedback" role="status">{t(donationFeedback)}</p>}
          </form>
          <aside className="donate-page__hope-messages" aria-labelledby="donate-messages-title">
            <h2 id="donate-messages-title">{t("Messages of HOPE")}</h2>
            {hopeMessages.slice(0, 2).map((message) => <HopeMessageCard key={message.id} message={message} formatDate={formatDate} />)}
            <button className="donate-page__view-messages" ref={messagesTriggerRef} type="button" onClick={() => messagesDialogRef.current?.showModal()}>{t("View all messages") + " "}<span aria-hidden="true">→</span></button>
          </aside>
        </div>
      </div>

      <dialog
        className="donate-page__dialog donate-page__dialog--compact"
        ref={thanksDialogRef}
        aria-labelledby="donate-thanks-title"
        aria-describedby="donate-thanks-copy"
        onClick={closeOnBackdrop}
        onCancel={closeOnCancel}
        onClose={clearCheckoutReturn}
      >
        <div className="donate-page__dialog-heading">
          <h2 id="donate-thanks-title">{t("Thank you for supporting HOPE!")}</h2>
          <button type="button" aria-label={t("Dismiss")} onClick={() => thanksDialogRef.current?.close()}>×</button>
        </div>
        <p className="donate-page__thank-you-copy" id="donate-thanks-copy">{t("Your gift helps HOPE reach more people who need support.")}</p>
      </dialog>

      <dialog className="donate-page__dialog" ref={messagesDialogRef} aria-labelledby="donate-all-messages-title" onClose={() => messagesTriggerRef.current?.focus()}>
        <div className="donate-page__dialog-heading">
          <h2 id="donate-all-messages-title">{t("Messages of HOPE")}</h2>
          <button type="button" aria-label={t("Close messages")} onClick={() => messagesDialogRef.current?.close()}>×</button>
        </div>
        <div className="donate-page__messages-dialog-list">
          {hopeMessages.map((message) => <HopeMessageCard key={message.id} message={message} formatDate={formatDate} />)}
        </div>
      </dialog>

      <dialog
        className="donate-page__dialog donate-page__dialog--sponsorship"
        ref={sponsorshipDialogRef}
        aria-labelledby="donate-footsteps-title"
        onClick={closeOnBackdrop}
        onCancel={closeOnCancel}
        onClose={() => sponsorshipTriggerRef.current?.focus({ preventScroll: true })}
      >
        <div className="donate-page__footsteps-layout">
          <header className="donate-page__footsteps-heading">
            <div className="donate-page__dialog-heading">
              <h2 id="donate-footsteps-title">{t("Every Kilometre Counts")}</h2>
              <button type="button" aria-label={t("Dismiss")} onClick={() => sponsorshipDialogRef.current?.close()}>×</button>
            </div>
            <p>{formatNumber(journeyDistanceKm)}{" " + t("kilometres. One meaningful mission.")}</p>
            <p>{t("Sponsor our footsteps and help support suicide prevention in Vietnam.")}</p>
          </header>
          <fieldset className="donate-page__sponsorship-rates">
            <legend>{t("How much would you like to sponsor per kilometre?")}</legend>
            <div className={`donate-page__sponsorship-rate-grid${isBaseCurrency ? "" : " donate-page__sponsorship-rate-grid--inline"}`}>
              {sponsorshipRates[currency].map((rate) => (
                <label key={rate} className={sponsorshipRate === rate ? "is-selected" : ""}>
                  <input type="radio" name="sponsorship-rate" value={rate} checked={sponsorshipRate === rate} onChange={() => setSelection({ ...selection, sponsorshipRate: rate })} />
                  <strong>{isBaseCurrency ? formatNumber(rate) : formatSponsorshipRate(rate)}</strong>
                  <span>{isBaseCurrency ? `${currency} / km` : "/ km"}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="donate-page__sponsorship-distance">
            <div className="donate-page__sponsorship-distance-heading">
              <label htmlFor="sponsorship-km">{t("How many kilometres?")}</label>
              <output htmlFor="sponsorship-km">{formatNumber(sponsorshipKm)} km</output>
            </div>
            <input id="sponsorship-km" type="range" min="50" max={journeyDistanceKm} step="50" value={sponsorshipKm} style={{ "--sponsorship-progress": `${((sponsorshipKm - 50) / (journeyDistanceKm - 50)) * 100}%` }} onChange={(event) => setSponsorshipKm(Number(event.target.value))} />
            <div className="donate-page__sponsorship-presets">
              {sponsorshipDistances.map((distance) => (
                <button key={distance} type="button" aria-pressed={sponsorshipKm === distance} onClick={() => setSponsorshipKm(distance)}>{formatNumber(distance)} km</button>
              ))}
            </div>
          </div>
          <div className="donate-page__sponsorship-result">
            <div className="donate-page__sponsorship-total">
              <span>{t("Total sponsorship")}</span>
              <strong>{formatSponsorshipMoney(sponsorshipTotal)}</strong>
              <small>{formatSponsorshipRate(sponsorshipRate)} × {formatNumber(sponsorshipKm)} km</small>
            </div>
            <button className="donate-page__sponsorship-apply" type="button" onClick={useSponsorshipAmount}>{t("Use this amount in the donation form") + " "}<span aria-hidden="true">→</span></button>
          </div>
        </div>
      </dialog>

      <section id="donate-ledger" className="donate-page__ledger donate-page__wrap" aria-labelledby="donate-ledger-title">
        <div className="donate-page__ledger-heading">
          <div>
            <span className="donate-page__eyebrow">{t("Open giving record")}</span>
            <h2 id="donate-ledger-title">{isPreviewData ? t("See how each gift will be recorded.") : t("Every contribution, clearly recorded.")}</h2>
            <p>{isPreviewData ? t("Sort these preview entries by amount or date.") : t("Browse published gifts and messages shared by supporters.")}</p>
          </div>
          <span className="donate-page__record-count" aria-live="polite">{visibleDonations.length} {isPreviewData ? t("preview entries") : t("published gifts")}</span>
        </div>

        <div className="donate-page__controls">
          <label className="donate-page__sort" htmlFor="donation-sort">{t("Sort by")}<select id="donation-sort" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="amount-desc">{t(currencyCount > 1 ? "Highest amount by currency" : "Highest amount")}</option>
              <option value="date-desc">{t("Newest first")}</option>
              <option value="date-asc">{t("Oldest first")}</option>
            </select>
          </label>
        </div>

        {visibleDonations.length > 0 ? (
          <div className="donate-page__table-scroll" role="region" aria-label={isPreviewData ? t("Preview donations") : t("Published donations")} tabIndex={0}>
            <table className="donate-page__table">
              <colgroup>
                <col className="donate-page__table-supporter-column" />
                <col className="donate-page__table-date-column" />
                <col className="donate-page__table-amount-column" />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">{t("Supporter")}</th>
                  <th scope="col">{t("Date")}</th>
                  <th scope="col" className="donate-page__table-amount">{t("Amount")}</th>
                  <th scope="col">{t("Message")}</th>
                </tr>
              </thead>
              <tbody>
                {visibleDonations.map((donation) => (
                  <tr
                    key={donation.id}
                    id={`donation-${donation.id}`}
                    className={`donation-${donation.id}` === linkedRowId ? "donate-page__linked-row" : undefined}
                  >
                    <td>{donation.displayName}</td>
                    <td className="donate-page__table-date"><time dateTime={donation.date}>{formatDate(donation.date)}</time></td>
                    <td className="donate-page__table-amount">{formatMoney(donation.amount, donation.currency)}</td>
                    <td>
                      <span className="donate-page__table-message" title={donation.publicMessage}>
                        {donation.publicMessage || "—"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="donate-page__empty" role="status">
            <span aria-hidden="true">✳</span>
            <h3>{t("No confirmed donations yet.")}</h3>
          </div>
        )}
      </section>

      <section className="donate-page__allocation" aria-labelledby="donate-allocation-title">
        <div className="donate-page__wrap">
          <h2 id="donate-allocation-title">{t("Where Your Support Goes")}</h2>
          <p>{t("The annual funding goal for the hotline is {amount} million VND.", { amount: formatNumber(annualFundingGoal) })}</p>
          <ul className="donate-page__allocation-list">
            {annualHotlineBudget.map(({ title, millions, description }) => {
              const share = millions / annualFundingGoal;
              return (
                <li key={title}>
                  <div className="donate-page__allocation-ring" style={{ "--allocation-share": `${share * 100}%` }}>
                    <strong>{percentageFormatter.format(share)}</strong>
                  </div>
                  <h3>{t(title)}</h3>
                  <strong>{t("{amount} million VND per year", { amount: formatNumber(millions) })}</strong>
                  <p>{t(description)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </article>
  );
}

export default Donate;
