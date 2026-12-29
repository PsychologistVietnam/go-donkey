import { useSiteCopy, useSiteLanguage } from "../../routing/useSiteCopy";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { donationLedger, fundraising, isPreviewDonationLedger as isPreviewData } from "../../data/fundraising";
import { getDisplayLocale } from "../../routing/paths";
import "./Donate.css";
const amountOptions = [100_000, 250_000, 500_000];
const sponsorshipRates = [500, 1_000, 2_000, 5_000, 10_000, 20_000];
const sponsorshipDistances = [50, 100, 500, 3_450];
const journeyDistanceKm = 3_450;
const donationRegions = [
  { id: "vietnam", label: "Vietnam", icon: "fa-location-dot" },
  { id: "worldwide", label: "World Wide", icon: "fa-globe" },
];
const paymentUnavailable = "Online giving is not available yet. No payment was made.";
function HopeMessageCard({ donation, formatDate }) {
  return (
    <blockquote className="donate-page__hope-message">
      <p>{donation.publicMessage}</p>
      <footer><span>{donation.displayName}</span><time dateTime={donation.date}>{formatDate(donation.date)}</time></footer>
    </blockquote>
  );
}

function previewMessage(message) {
  if (!message) return "—";

  const words = message.split(/\s+/u);
  return words.length > 3 ? `${words.slice(0, 3).join(" ")}…` : message;
}

function Donate() {
  const t = useSiteCopy();
  const language = useSiteLanguage();
  const numberFormatter = new Intl.NumberFormat(getDisplayLocale(language, "vi-VN"));
  const dateFormatter = new Intl.DateTimeFormat(getDisplayLocale(language), { day: "numeric", month: "short", year: "numeric" });
  const formatNumber = (value) => numberFormatter.format(value);
  const formatDate = (value) => dateFormatter.format(new Date(value));
  const { hash, search } = useLocation();
  const givingFormRef = useRef(null);
  const regionDialogRef = useRef(null);
  const messagesDialogRef = useRef(null);
  const messagesTriggerRef = useRef(null);
  const [sortOrder, setSortOrder] = useState(
    () => new URLSearchParams(search).get("sort") === "newest" ? "date-desc" : "amount-desc",
  );
  const [amountChoice, setAmountChoice] = useState("250000");
  const [customAmount, setCustomAmount] = useState("");
  const [sponsorshipRate, setSponsorshipRate] = useState(1_000);
  const [sponsorshipKm, setSponsorshipKm] = useState(2_850);
  const [donationFeedback, setDonationFeedback] = useState("");
  const [donationRegion, setDonationRegion] = useState(null);
  const ledgerDonations = donationLedger.map((donation) => ({
    ...donation,
    displayName: (isPreviewData ? t(donation.displayName) : donation.displayName) || t("Anonymous supporter"),
    publicMessage: (isPreviewData ? t(donation.publicMessage) : donation.publicMessage)?.trim(),
  }));
  const hopeMessages = ledgerDonations
    .filter((donation) => donation.publicMessage)
    .sort((first, second) => second.date.localeCompare(first.date));
  const linkedDonation = ledgerDonations.find(
    (donation) => hash === `#donation-${encodeURIComponent(donation.id)}`,
  );
  const linkedRowId = linkedDonation ? `donation-${linkedDonation.id}` : "";
  const totalAmount = fundraising.raised;
  const progress = fundraising.goal > 0 ? Math.min(100, (totalAmount / fundraising.goal) * 100) : 0;
  const sponsorshipTotal = sponsorshipRate * sponsorshipKm;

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
    if (sortOrder === "amount-desc") return second.amount - first.amount;
    if (sortOrder === "date-asc") return first.date.localeCompare(second.date);
    return second.date.localeCompare(first.date);
  });

  function scrollToGivingForm() {
    givingFormRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  }

  function selectDonationRegion(region) {
    setDonationRegion(region);
    regionDialogRef.current?.close();
    setDonationFeedback(paymentUnavailable);
  }

  function handleDonationSubmit(event) {
    event.preventDefault();
    if (amountChoice === "custom" && Number(customAmount) < 1_000) {
      setDonationFeedback("Enter an amount of at least 1.000 VND.");
      return;
    }
    setDonationFeedback("");
    regionDialogRef.current?.showModal();
  }

  function useSponsorshipAmount() {
    setAmountChoice("custom");
    setCustomAmount(String(sponsorshipTotal));
    setDonationFeedback("");
    scrollToGivingForm();
  }

  return (
    <article className="donate-page" aria-labelledby="donate-title">
      <header className="donate-page__hero">
        <div className="donate-page__wrap donate-page__hero-layout editorial-split">
          <div className="donate-page__hero-copy">
            <span className="donate-page__eyebrow">{t("Support HOPE")}</span>
            <h1 id="donate-title">{t("Every gift helps hope go further.")}</h1>
          </div>

          <div className="donate-page__total" aria-label={t("Public fundraising summary")}>
            <span className="donate-page__total-label">{t("Total donations")}</span>
            <strong className="donate-page__total-amount">
              <span>{formatNumber(totalAmount)}</span><small>{fundraising.currency}</small>
            </strong>
            <div className="donate-page__goal">
              <span>{t("Fundraising goal")}</span>
              <strong>{formatNumber(fundraising.goal)} {fundraising.currency}</strong>
            </div>
            <div className="donate-page__progress">
              <div className="donate-page__progress-track" role="progressbar" aria-label={t("Fundraising progress")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
                <span style={{ width: `${progress}%` }} />
              </div>
              <span>{progress.toFixed(1)}{t("% of goal")}</span>
            </div>
          </div>
        </div>
      </header>

      <section className="donate-page__giving" id="donate-form" aria-labelledby="donate-giving-title">
        <div className="donate-page__wrap donate-page__giving-layout">
          <form className="donate-page__giving-form" ref={givingFormRef} onSubmit={handleDonationSubmit} onChange={() => setDonationFeedback("")}>
            <h2 id="donate-giving-title">{t("Make a Donation")}</h2>
            {donationRegion && (
              <p className="donate-page__region-summary">{t("Donation region: {region}", { region: t(donationRegion.label) })}</p>
            )}
            <fieldset>
              <legend>{t("Donation amount (")}{fundraising.currency})</legend>
              <div className="donate-page__amount-options">
                <label className={amountChoice === "custom" ? "is-selected" : ""}>
                  <input type="radio" name="donation-amount" value="custom" checked={amountChoice === "custom"} onChange={() => setAmountChoice("custom")} />
                  {t("Other")}
                </label>
                {amountOptions.map((amount) => (
                  <label key={amount} className={amountChoice === String(amount) ? "is-selected" : ""}>
                    <input type="radio" name="donation-amount" value={amount} checked={amountChoice === String(amount)} onChange={() => setAmountChoice(String(amount))} />
                    {formatNumber(amount)}
                  </label>
                ))}
              </div>
              {amountChoice === "custom" && <input className="donate-page__custom-value" name="custom-amount" type="text" inputMode="numeric" value={customAmount ? formatNumber(Number(customAmount)) : ""} onChange={(event) => setCustomAmount(event.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12))} required aria-label={t("Other donation amount in VND")} placeholder={t("Enter amount in VND")} />}
            </fieldset>
            <div className="donate-page__field">
              <label htmlFor="donation-name">{t("Name or Organisation")}</label>
              <input id="donation-name" name="name" type="text" autoComplete="name" placeholder={t("Enter name")} />
            </div>
            <div className="donate-page__message-field">
              <label htmlFor="donation-message">{t("Leave a Message of HOPE")}</label>
              <textarea id="donation-message" name="message" rows="4" placeholder={t("Write a message...")}></textarea>
            </div>
            <fieldset className="donate-page__message-options">
              <legend>{t("Message privacy")}</legend>
              <label><input type="radio" name="message-visibility" value="private" defaultChecked />{" " + t("Keep my message private (HOPE team only)")}</label>
              <label><input type="radio" name="message-visibility" value="public" />{" " + t("Publish my message on the website")}</label>
              <label><input type="checkbox" name="anonymous-publicly" />{" " + t("Keep my name anonymous publicly")}</label>
            </fieldset>
            <button className="donate-page__submit" type="submit" aria-haspopup="dialog">{t("Donate now")} <span aria-hidden="true">→</span></button>
            {donationFeedback && <p className="donate-page__form-feedback" role="status">{t(donationFeedback)}</p>}
          </form>
          <aside className="donate-page__hope-messages" aria-labelledby="donate-messages-title">
            <div className="donate-page__messages-heading">
              <h2 id="donate-messages-title">{t("Messages of HOPE")}</h2>
              {isPreviewData && <span className="donate-page__preview-label">{t("Preview messages")}</span>}
            </div>
            {hopeMessages.slice(0, 4).map((donation) => <HopeMessageCard key={donation.id} donation={donation} formatDate={formatDate} />)}
            {hopeMessages.length > 0
              ? <button className="donate-page__view-messages" ref={messagesTriggerRef} type="button" onClick={() => messagesDialogRef.current?.showModal()}>{t("View all messages") + " "}<span aria-hidden="true">→</span></button>
              : <p>{t("No public messages yet.")}</p>}
          </aside>
        </div>
      </section>

      <dialog className="donate-page__dialog donate-page__region-dialog" ref={regionDialogRef} aria-labelledby="donate-region-title">
        <div className="donate-page__dialog-heading">
          <h2 id="donate-region-title">{t("Where are you donating from?")}</h2>
          <button type="button" aria-label={t("Close region picker")} onClick={() => regionDialogRef.current?.close()}>×</button>
        </div>
        <div className="donate-page__region-options">
          {donationRegions.map((region) => (
            <button key={region.id} className="donate-page__region-option" type="button" onClick={() => selectDonationRegion(region)}>
              <i className={`fa-solid ${region.icon}`} aria-hidden="true" />
              <span>{t(region.label)}</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </button>
          ))}
        </div>
      </dialog>

      <dialog className="donate-page__dialog" ref={messagesDialogRef} aria-labelledby="donate-all-messages-title" onClose={() => messagesTriggerRef.current?.focus()}>
        <div className="donate-page__dialog-heading">
          <div>
            <h2 id="donate-all-messages-title">{t("Messages of HOPE")}</h2>
            {isPreviewData && <p>{t("Example messages. Public messages will appear here when submissions are available.")}</p>}
          </div>
          <button type="button" aria-label={t("Close messages")} onClick={() => messagesDialogRef.current?.close()}>×</button>
        </div>
        <div className="donate-page__messages-dialog-list">
          {hopeMessages.map((donation) => <HopeMessageCard key={donation.id} donation={donation} formatDate={formatDate} />)}
        </div>
      </dialog>

      <section className="donate-page__footsteps" aria-labelledby="donate-footsteps-title">
        <div className="donate-page__wrap donate-page__footsteps-layout">
          <header className="donate-page__footsteps-heading">
            <h2 id="donate-footsteps-title">{t("Every Kilometre Counts")}</h2>
            <p>{formatNumber(journeyDistanceKm)}{" " + t("kilometres. One meaningful mission.")}</p>
            <p>{t("Sponsor our footsteps and help support suicide prevention in Vietnam.")}</p>
          </header>
          <fieldset className="donate-page__sponsorship-rates">
            <legend>{t("How much would you like to sponsor per kilometre?")}</legend>
            <div className="donate-page__sponsorship-rate-grid">
              {sponsorshipRates.map((rate) => (
                <label key={rate} className={sponsorshipRate === rate ? "is-selected" : ""}>
                  <input type="radio" name="sponsorship-rate" value={rate} checked={sponsorshipRate === rate} onChange={() => setSponsorshipRate(rate)} />
                  <strong>{formatNumber(rate)}</strong><span>{fundraising.currency} / km</span>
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
              <strong>{formatNumber(sponsorshipTotal)} {fundraising.currency}</strong>
              <small>{formatNumber(sponsorshipRate)} {fundraising.currency} × {formatNumber(sponsorshipKm)} km</small>
            </div>
            <button className="donate-page__sponsorship-apply" type="button" onClick={useSponsorshipAmount}>{t("Use this amount in the donation form") + " "}<span aria-hidden="true">→</span></button>
          </div>
        </div>
      </section>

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
              <option value="amount-desc">{t("Highest amount")}</option>
              <option value="date-desc">{t("Newest first")}</option>
              <option value="date-asc">{t("Oldest first")}</option>
            </select>
          </label>
        </div>

        {visibleDonations.length > 0 ? (
          <div className="donate-page__table-scroll" role="region" aria-label={isPreviewData ? t("Preview donations") : t("Published donations")} tabIndex={0}>
            <table className="donate-page__table">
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
                    <td><time dateTime={donation.date}>{formatDate(donation.date)}</time></td>
                    <td className="donate-page__table-amount">{formatNumber(donation.amount)} {fundraising.currency}</td>
                    <td>
                      <span className="donate-page__table-message" title={donation.publicMessage}>
                        {previewMessage(donation.publicMessage)}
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
            <h3>{t("The public record is coming soon.")}</h3>
            <p>{t("Verified donations will appear here once on-site giving and public reporting are ready.")}</p>
          </div>
        )}
      </section>

    </article>
  );
}

export default Donate;
