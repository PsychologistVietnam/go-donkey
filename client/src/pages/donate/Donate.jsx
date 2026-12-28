import { useSiteCopy, useSiteLanguage } from "../../routing/useSiteCopy";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { fundraising, previewDonations } from "../../data/fundraising";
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
const hopeMessages = [
  { id: "message-1", text: "For everyone who is struggling. You are not alone.", author: "Duc Anh 1", createdAt: "2026-12-01T09:30:00+07:00" },
  { id: "message-2", text: "Wishing you a safe journey. Keep making a difference.", author: "Anonymous", createdAt: "2026-12-02T14:15:00+07:00" },
  { id: "message-3", text: "Every conversation can help someone feel heard.", author: "Duc Anh 2", createdAt: "2026-12-04T10:45:00+07:00" },
  { id: "message-4", text: "May this journey bring hope to more communities.", author: "Anonymous", createdAt: "2026-12-06T16:20:00+07:00" },
  { id: "message-5", text: "Small acts of kindness can travel far.", author: "Duc Anh 3", createdAt: "2026-12-08T08:10:00+07:00" },
  { id: "message-6", text: "Thank you for helping make support easier to find.", author: "Anonymous", createdAt: "2026-12-10T19:05:00+07:00" },
];
function HopeMessageCard({ message }) {
  const t = useSiteCopy();
  const locale = getDisplayLocale(useSiteLanguage());
  const dateTimeFormatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Ho_Chi_Minh" });
  return (
    <blockquote className="donate-page__hope-message">
      <p>{t(message.text)}</p>
      <footer><span>{t(message.author)}</span><time dateTime={message.createdAt}>{dateTimeFormatter.format(new Date(message.createdAt))}</time></footer>
    </blockquote>
  );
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
  const donations = fundraising.publishedDonations;
  const [supporterType, setSupporterType] = useState("all");
  const [sortOrder, setSortOrder] = useState(
    () => new URLSearchParams(search).get("sort") === "newest" ? "date-desc" : "amount-desc",
  );
  const [amountChoice, setAmountChoice] = useState("250000");
  const [customAmount, setCustomAmount] = useState("");
  const [sponsorshipRate, setSponsorshipRate] = useState(1_000);
  const [sponsorshipKm, setSponsorshipKm] = useState(2_850);
  const [isOrganisation, setIsOrganisation] = useState(false);
  const [donationFeedback, setDonationFeedback] = useState("");
  const [donationRegion, setDonationRegion] = useState(null);
  const hasPublishedDonations = donations.length > 0;
  const isPreviewData = !hasPublishedDonations;
  const ledgerDonations = isPreviewData ? previewDonations : donations;
  const linkedDonation = ledgerDonations.find(
    (donation) => hash === `#donation-${encodeURIComponent(donation.id)}`,
  );
  const linkedRowId = linkedDonation ? `donation-${linkedDonation.id}` : "";
  const totalAmount = fundraising.raised;
  const organizationAmount = donations.reduce((sum, donation) => sum + (donation.type === "organization" ? donation.amount : 0), 0);
  const individualAmount = donations.reduce((sum, donation) => sum + (donation.type === "individual" ? donation.amount : 0), 0);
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

  const visibleDonations = ledgerDonations
    .filter((donation) => supporterType === "all" || donation.type === supporterType)
    .sort((first, second) => {
      if (sortOrder === "amount-desc") return second.amount - first.amount;
      if (sortOrder === "amount-asc") return first.amount - second.amount;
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
            <p>{t("Your support helps Go Donkey raise awareness for mental health and support the HOPE Suicide Prevention Hotline in Vietnam.")}</p>
            <a className="donate-page__hero-button" href="#donate-form">
              {t("Donate now")} <span aria-hidden="true">↓</span>
            </a>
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

      <section className="donate-page__summary" aria-label={t("Donation breakdown")}>
        <div className="donate-page__wrap donate-page__summary-grid">
          <div className="donate-page__summary-item">
            <span>{t("Organizations")}</span>
            <strong>{formatNumber(organizationAmount)}<small> {fundraising.currency}</small></strong>
          </div>
          <div className="donate-page__summary-item">
            <span>{t("Individuals")}</span>
            <strong>{formatNumber(individualAmount)}<small> {fundraising.currency}</small></strong>
          </div>
          <div className="donate-page__summary-item">
            <span>{t("Published gifts")}</span>
            <strong>{formatNumber(donations.length)}</strong>
          </div>
        </div>
      </section>

      <section className="donate-page__giving" id="donate-form" aria-labelledby="donate-giving-title">
        <div className="donate-page__wrap donate-page__giving-layout">
          <form className="donate-page__giving-form" ref={givingFormRef} onSubmit={handleDonationSubmit} onChange={() => setDonationFeedback("")}>
            <h2 id="donate-giving-title">{t("Make a Donation")}</h2>
            <p>{t("Every gift helps HOPE go further.")}</p>
            {donationRegion && (
              <p className="donate-page__region-summary">{t("Donation region: {region}", { region: t(donationRegion.label) })}</p>
            )}
            <fieldset>
              <legend>{t("Donation amount (")}{fundraising.currency})</legend>
              <div className="donate-page__amount-options">
                {amountOptions.map((amount) => (
                  <label key={amount} className={amountChoice === String(amount) ? "is-selected" : ""}>
                    <input type="radio" name="donation-amount" value={amount} checked={amountChoice === String(amount)} onChange={() => setAmountChoice(String(amount))} />
                    {formatNumber(amount)}
                  </label>
                ))}
                <label className={amountChoice === "custom" ? "is-selected" : ""}>
                  <input type="radio" name="donation-amount" value="custom" checked={amountChoice === "custom"} onChange={() => setAmountChoice("custom")} />{t("Other")}</label>
              </div>
              {amountChoice === "custom" && <input className="donate-page__custom-value" name="custom-amount" type="text" inputMode="numeric" value={customAmount ? formatNumber(Number(customAmount)) : ""} onChange={(event) => setCustomAmount(event.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12))} required aria-label={t("Other donation amount in VND")} placeholder={t("Enter amount in VND")} />}
            </fieldset>
            <div className="donate-page__field">
              <label htmlFor="donation-name">{t("Name or Organisation")}</label>
              <input id="donation-name" name="name" type="text" autoComplete={isOrganisation ? "organization" : "name"} placeholder={isOrganisation ? t("Enter organisation name") : t("Enter name")} />
              <label className="donate-page__organisation-toggle"><input type="checkbox" name="is-organisation" checked={isOrganisation} onChange={(event) => setIsOrganisation(event.target.checked)} />{" " + t("Donating as an organisation")}</label>
            </div>
            <div className="donate-page__message-field">
              <label htmlFor="donation-message">{t("Leave a Message of HOPE")}</label>
              <p>{t("Share a dedication, personal story or words of encouragement (optional).")}</p>
              <textarea id="donation-message" name="message" rows="4" placeholder={t("Write a message...")}></textarea>
            </div>
            <fieldset className="donate-page__message-options">
              <legend>{t("Message privacy")}</legend>
              <label><input type="radio" name="message-visibility" value="private" defaultChecked />{" " + t("Keep my message private (HOPE team only)")}</label>
              <label><input type="radio" name="message-visibility" value="public" />{" " + t("Publish my message on the website")}</label>
              <label><input type="checkbox" name="anonymous-publicly" />{" " + t("Keep my name anonymous publicly")}</label>
            </fieldset>
            <button className="donate-page__submit" type="submit" aria-haspopup="dialog">{t("Continue to donation") + " "}<span aria-hidden="true">→</span></button>
            {donationFeedback && <p className="donate-page__form-feedback" role="status">{t(donationFeedback)}</p>}
          </form>
          <aside className="donate-page__hope-messages" aria-labelledby="donate-messages-title">
            <div className="donate-page__messages-heading">
              <h2 id="donate-messages-title">{t("Messages of HOPE")}</h2>
              <span className="donate-page__preview-label">{t("Preview messages")}</span>
            </div>
            {hopeMessages.slice(0, 4).map((message) => <HopeMessageCard key={message.id} message={message} />)}
            <button className="donate-page__view-messages" ref={messagesTriggerRef} type="button" onClick={() => messagesDialogRef.current?.showModal()}>{t("View all messages") + " "}<span aria-hidden="true">→</span></button>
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
            <p>{t("Example messages. Public messages will appear here when submissions are available.")}</p>
          </div>
          <button type="button" aria-label={t("Close messages")} onClick={() => messagesDialogRef.current?.close()}>×</button>
        </div>
        <div className="donate-page__messages-dialog-list">
          {hopeMessages.map((message) => <HopeMessageCard key={message.id} message={message} />)}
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
            <p>{isPreviewData ? t("Try filtering and sorting these preview entries by supporter type and amount.") : t("Browse published gifts by supporter type and amount. Names appear only when supporters choose to be recognized.")}</p>
          </div>
          <span className="donate-page__record-count" aria-live="polite">{visibleDonations.length} {isPreviewData ? t("preview entries") : t("published gifts")}</span>
        </div>

        <div className="donate-page__controls">
          <div className="donate-page__filters" role="group" aria-label={t("Filter donations by supporter type")}>
            {[
              ["all", "All"],
              ["organization", "Organizations"],
              ["individual", "Individuals"],
            ].map(([value, label]) => (
              <button key={value} type="button" aria-pressed={supporterType === value} onClick={() => setSupporterType(value)}>{t(label)}</button>
            ))}
          </div>
          <label className="donate-page__sort" htmlFor="donation-sort">{t("Sort by")}<select id="donation-sort" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="amount-desc">{t("Highest amount")}</option>
              <option value="amount-asc">{t("Lowest amount")}</option>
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
                  <th scope="col">{t("Type")}</th>
                  <th scope="col">{t("Date")}</th>
                  <th scope="col" className="donate-page__table-amount">{t("Amount")}</th>
                  {isPreviewData && <th scope="col">{t("Status")}</th>}
                </tr>
              </thead>
              <tbody>
                {visibleDonations.map((donation) => (
                  <tr
                    key={donation.id}
                    id={`donation-${donation.id}`}
                    className={`donation-${donation.id}` === linkedRowId ? "donate-page__linked-row" : undefined}
                  >
                    <td>{isPreviewData && donation.displayName ? t(donation.displayName) : donation.displayName || t("Anonymous supporter")}</td>
                    <td>{donation.type === "organization" ? t("Organization") : t("Individual")}</td>
                    <td><time dateTime={donation.date}>{formatDate(donation.date)}</time></td>
                    <td className="donate-page__table-amount">{formatNumber(donation.amount)} {fundraising.currency}</td>
                    {isPreviewData && <td><span className="donate-page__preview-label">{t("Preview entry")}</span></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="donate-page__empty" role="status">
            <span aria-hidden="true">✳</span>
            <h3>{hasPublishedDonations ? t("No gifts in this category yet.") : t("The public record is coming soon.")}</h3>
            <p>{hasPublishedDonations ? t("Choose another supporter type to see published gifts.") : t("Verified donations will appear here once on-site giving and public reporting are ready.")}</p>
          </div>
        )}
      </section>

    </article>
  );
}

export default Donate;
