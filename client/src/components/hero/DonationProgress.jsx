import { Link, useLocation } from "react-router-dom";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import { fundraising, previewDonations } from "../../data/fundraising";

const moneyFormatter = new Intl.NumberFormat("en-US");
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function DonationProgress({
  raised = 0,
  goal = 0,
  currency = "VND",
}) {
  const percentage = goal > 0 ? (raised / goal) * 100 : 0;
  const progress = Math.min(100, Math.max(0, percentage));
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const donatePath = getLocalizedPath("donate", language);
  const isPreview = fundraising.publishedDonations.length === 0;
  const donations = isPreview ? previewDonations : fundraising.publishedDonations;
  const latestDonations = [...donations]
    .sort((first, second) => second.date.localeCompare(first.date))
    .slice(0, 3);

  return (
    <article className="donation-progress">
      <div className="donation-progress__heading">
        <span className="donation-progress__icon" aria-hidden="true">
          <i className="fa-solid fa-heart" />
        </span>
        <h2 className="donation-progress__title">Donation for HOPE</h2>
      </div>

      <div className="donation-progress__amount">
        {moneyFormatter.format(raised)} {currency}
      </div>

      <p className="donation-progress__goal">
        Goal: {moneyFormatter.format(goal)} {currency}
      </p>

      <div className="donation-progress__progress">
        <div
          className="donation-progress__bar"
          role="progressbar"
          aria-label="Donation progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="donation-progress__fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="donation-progress__percent">
          {progress.toFixed(1)}%
        </span>
      </div>

      <Link className="donation-progress__donate-link" to={donatePath}>
        <span>Donate now</span>
        <i className="fa-solid fa-heart" aria-hidden="true" />
      </Link>

      <div className="donation-progress__latest">
        <ul aria-label={isPreview ? "Donation preview" : "Recent donations"}>
          {latestDonations.map((donation) => (
            <li className="donation-progress__latest-item" key={donation.id}>
              <Link to={`${donatePath}?sort=newest#donation-${encodeURIComponent(donation.id)}`}>
                <span>
                  <strong>{donation.displayName || "Anonymous supporter"}</strong>
                  <time dateTime={donation.date}>{dateFormatter.format(new Date(donation.date))}</time>
                </span>
                <strong>{moneyFormatter.format(donation.amount)} {currency}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        className="donation-progress__all-link"
        to={`${donatePath}?sort=newest#donate-ledger`}
      >
        <span>View all donations</span>
        <i className="fa-solid fa-arrow-right" aria-hidden="true" />
      </Link>

    </article>
  );
}
