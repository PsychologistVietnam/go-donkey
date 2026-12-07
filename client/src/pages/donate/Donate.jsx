import { useState } from "react";
import "./Donate.css";

const fundraisingGoal = 1_000_000_000;
const previewDonations = [
  { id: "preview-1", displayName: "Organization 01", type: "organization", amount: 8_000_000, date: "2026-11-18" },
  { id: "preview-2", displayName: "Supporter 01", type: "individual", amount: 500_000, date: "2026-11-22" },
  { id: "preview-3", displayName: "Organization 02", type: "organization", amount: 3_000_000, date: "2026-11-26" },
  { id: "preview-4", displayName: "Supporter 02", type: "individual", amount: 1_000_000, date: "2026-12-01" },
  { id: "preview-5", displayName: "Supporter 03", type: "individual", amount: 250_000, date: "2026-12-03" },
  { id: "preview-6", displayName: "Organization 03", type: "organization", amount: 2_500_000, date: "2026-12-05" },
];
const amountOptions = [100_000, 250_000, 500_000, 1_000_000];
const numberFormatter = new Intl.NumberFormat("en-US");
const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const formatNumber = (value) => numberFormatter.format(value);
const formatDate = (value) => dateFormatter.format(new Date(value));

function Donate({ donations = previewDonations }) {
  const [supporterType, setSupporterType] = useState("all");
  const [sortOrder, setSortOrder] = useState("amount-desc");
  const [amountChoice, setAmountChoice] = useState("250000");
  const [customAmount, setCustomAmount] = useState("");
  const [donorType, setDonorType] = useState("individual");
  const [donationFeedback, setDonationFeedback] = useState("");
  const isPreviewData = donations === previewDonations;
  const hasPublishedDonations = donations.length > 0;
  const chosenAmount = amountChoice === "custom" ? Number(customAmount) : Number(amountChoice);
  const totalAmount = donations.reduce((sum, donation) => sum + donation.amount, 0);
  const organizationAmount = donations.reduce((sum, donation) => sum + (donation.type === "organization" ? donation.amount : 0), 0);
  const individualAmount = donations.reduce((sum, donation) => sum + (donation.type === "individual" ? donation.amount : 0), 0);
  const progress = Math.min(100, (totalAmount / fundraisingGoal) * 100);

  const visibleDonations = donations
    .filter((donation) => supporterType === "all" || donation.type === supporterType)
    .sort((first, second) => {
      if (sortOrder === "amount-desc") return second.amount - first.amount;
      if (sortOrder === "amount-asc") return first.amount - second.amount;
      if (sortOrder === "date-asc") return first.date.localeCompare(second.date);
      return second.date.localeCompare(first.date);
    });

  function handleDonationSubmit(event) {
    event.preventDefault();
    setDonationFeedback("Online giving is not available yet. No payment was made.");
  }

  return (
    <article className="donate-page" aria-labelledby="donate-title">
      <header className="donate-page__hero">
        <div className="donate-page__wrap donate-page__hero-layout">
          <div className="donate-page__hero-copy">
            <span className="donate-page__eyebrow">Support HOPE</span>
            <h1 id="donate-title">Every gift helps hope go further.</h1>
            <p>Your support helps Go Donkey raise awareness for mental health and support the HOPE Suicide Prevention Hotline in Vietnam.</p>
            <a className="donate-page__hero-button" href="#donate-form">Donate now <span aria-hidden="true">↓</span></a>
            <p className="donate-page__availability"><span aria-hidden="true" />Giving directly on this website is being prepared.</p>
          </div>

          <div className="donate-page__total" aria-label="Public fundraising summary">
            <span className="donate-page__total-label">Total donations</span>
            <strong className="donate-page__total-amount">
              <span>{hasPublishedDonations ? formatNumber(totalAmount) : "—"}</span><small>VND</small>
            </strong>
            <div className="donate-page__goal">
              <span>Fundraising goal</span>
              <strong>{formatNumber(fundraisingGoal)} VND</strong>
            </div>
            {hasPublishedDonations ? (
              <div className="donate-page__progress">
                <div className="donate-page__progress-track" role="progressbar" aria-label={isPreviewData ? "Preview fundraising progress" : "Fundraising progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
                  <span style={{ width: `${progress}%` }} />
                </div>
                <span>{progress.toFixed(1)}% of goal{isPreviewData ? " · preview" : ""}</span>
              </div>
            ) : (
              <p className="donate-page__total-note">Verified totals will appear here when reporting begins.</p>
            )}
            {isPreviewData && <p className="donate-page__preview-caption">Figures shown for layout only; public reporting is not live yet.</p>}
          </div>
        </div>
      </header>

      <section className="donate-page__summary" aria-label="Donation breakdown">
        <div className="donate-page__wrap donate-page__summary-grid">
          <div className="donate-page__summary-item">
            <span>Organizations</span>
            <strong>{hasPublishedDonations ? formatNumber(organizationAmount) : "—"}<small> VND</small></strong>
          </div>
          <div className="donate-page__summary-item">
            <span>Individuals</span>
            <strong>{hasPublishedDonations ? formatNumber(individualAmount) : "—"}<small> VND</small></strong>
          </div>
          <div className="donate-page__summary-item">
            <span>{isPreviewData ? "Preview entries" : "Published gifts"}</span>
            <strong>{hasPublishedDonations ? formatNumber(donations.length) : "—"}</strong>
          </div>
        </div>
      </section>

      <section className="donate-page__giving" id="donate-form" aria-labelledby="donate-giving-title">
        <div className="donate-page__wrap donate-page__giving-layout">
          <div className="donate-page__giving-intro">
            <span className="donate-page__eyebrow">Give on this website</span>
            <h2 id="donate-giving-title">Choose the gift you would like to make.</h2>
            <p>Pick an amount and how you would like to give. The checkout will be connected here later; no payment can be made yet.</p>
          </div>
          <form className="donate-page__giving-form" onSubmit={handleDonationSubmit} onChange={() => setDonationFeedback("")}>
            <fieldset>
              <legend>Donation amount</legend>
              <div className="donate-page__amount-options">
                {amountOptions.map((amount) => (
                  <label key={amount} className={amountChoice === String(amount) ? "is-selected" : ""}>
                    <input type="radio" name="donation-amount" value={amount} checked={amountChoice === String(amount)} onChange={() => setAmountChoice(String(amount))} />
                    {formatNumber(amount)} VND
                  </label>
                ))}
                <div className={`donate-page__custom-amount${amountChoice === "custom" ? " is-selected" : ""}`}>
                  <input id="donation-custom-choice" type="radio" name="donation-amount" value="custom" checked={amountChoice === "custom"} onChange={() => setAmountChoice("custom")} />
                  <label htmlFor="donation-custom-choice">Other amount</label>
                  <input type="number" min="1000" step="1000" inputMode="numeric" value={customAmount} onFocus={() => setAmountChoice("custom")} onChange={(event) => setCustomAmount(event.target.value)} required={amountChoice === "custom"} aria-label="Other donation amount in VND" placeholder="VND" />
                </div>
              </div>
            </fieldset>
            <fieldset>
              <legend>Giving as</legend>
              <div className="donate-page__donor-options">
                <label><input type="radio" name="donor-type" value="individual" checked={donorType === "individual"} onChange={() => setDonorType("individual")} /> Individual</label>
                <label><input type="radio" name="donor-type" value="organization" checked={donorType === "organization"} onChange={() => setDonorType("organization")} /> Organization</label>
              </div>
            </fieldset>
            <button className="donate-page__submit" type="submit">Donate now <span>{chosenAmount > 0 ? `${formatNumber(chosenAmount)} VND` : "Choose an amount"}</span></button>
            <p className="donate-page__form-note">Checkout is not active yet. This form does not collect or charge payments.</p>
            {donationFeedback && <p className="donate-page__form-feedback" role="status">{donationFeedback}</p>}
          </form>
        </div>
      </section>

      <section className="donate-page__ledger donate-page__wrap" aria-labelledby="donate-ledger-title">
        <div className="donate-page__ledger-heading">
          <div>
            <span className="donate-page__eyebrow">Open giving record</span>
            <h2 id="donate-ledger-title">{isPreviewData ? "See how each gift will be recorded." : "Every contribution, clearly recorded."}</h2>
            <p>{isPreviewData ? "Try filtering and sorting these preview entries by supporter type and amount." : "Browse published gifts by supporter type and amount. Names appear only when supporters choose to be recognized."}</p>
          </div>
          <span className="donate-page__record-count" aria-live="polite">{visibleDonations.length} {isPreviewData ? "preview entries" : "published gifts"}</span>
        </div>

        <div className="donate-page__controls">
          <div className="donate-page__filters" role="group" aria-label="Filter donations by supporter type">
            {[
              ["all", "All"],
              ["organization", "Organizations"],
              ["individual", "Individuals"],
            ].map(([value, label]) => (
              <button key={value} type="button" aria-pressed={supporterType === value} onClick={() => setSupporterType(value)}>{label}</button>
            ))}
          </div>
          <label className="donate-page__sort" htmlFor="donation-sort">
            Sort by
            <select id="donation-sort" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
            </select>
          </label>
        </div>

        {visibleDonations.length > 0 ? (
          <div className="donate-page__table-scroll" role="region" aria-label={isPreviewData ? "Preview donations" : "Published donations"} tabIndex={0}>
            <table className="donate-page__table">
              <thead><tr><th scope="col">Supporter</th><th scope="col">Type</th><th scope="col">Date</th><th scope="col">Amount</th></tr></thead>
              <tbody>
                {visibleDonations.map((donation) => (
                  <tr key={donation.id}>
                    <td>{donation.displayName || "Anonymous supporter"}</td>
                    <td>{donation.type === "organization" ? "Organization" : "Individual"}</td>
                    <td><time dateTime={donation.date}>{formatDate(donation.date)}</time></td>
                    <td className="donate-page__table-amount">{formatNumber(donation.amount)} VND</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="donate-page__empty" role="status">
            <span aria-hidden="true">✳</span>
            <h3>{hasPublishedDonations ? "No gifts in this category yet." : "The public record is coming soon."}</h3>
            <p>{hasPublishedDonations ? "Choose another supporter type to see published gifts." : "Verified donations will appear here once on-site giving and public reporting are ready."}</p>
          </div>
        )}
      </section>

    </article>
  );
}

export default Donate;
