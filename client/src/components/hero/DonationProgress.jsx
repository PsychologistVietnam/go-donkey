import { useSiteCopy } from "../../routing/useSiteCopy";
import { Link, useLocation } from "react-router-dom";
import { getDisplayLocale, getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import { useDonationLedger } from "../../data/useDonationLedger";

export default function DonationProgress() {
  const t = useSiteCopy();
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const moneyFormatter = new Intl.NumberFormat(getDisplayLocale(language, "vi-VN"));
  const internationalFormatter = new Intl.NumberFormat(getDisplayLocale(language, "en-US"));
  const formatAmount = ({ amount, currency = "VND" }) => {
    const formatter = currency === "VND" ? moneyFormatter : internationalFormatter;
    return `${formatter.format(amount)} ${currency}`;
  };
  const donatePath = getLocalizedPath("donate", language);
  const { donations: donationLedger, totalVnd, totalUnavailable, estimated, isPreview: isPreviewDonationLedger } = useDonationLedger();
  const latestDonations = [...donationLedger]
    .sort((first, second) => second.date.localeCompare(first.date))
    .slice(0, 2);

  return (
    <article className="donation-progress">
      <div className="donation-progress__heading">
        <span className="donation-progress__icon" aria-hidden="true">
          <i className="fa-solid fa-heart" />
        </span>
        <h2 className="donation-progress__title">{t("Donation for HOPE")}</h2>
      </div>

      <p className="donation-progress__total-label">
        {t(totalUnavailable ? "Donation total unavailable" : estimated ? "Estimated total donations" : "Total donations")}
      </p>
      <p className="donation-progress__amount" aria-live="polite">
        <strong>{totalVnd === null ? "—" : moneyFormatter.format(totalVnd)}</strong>{" "}<small>VND</small>
      </p>

      <Link className="donation-progress__donate-link" to={donatePath}>
        <span>{t("Donate now")}</span>
        <i className="fa-solid fa-heart" aria-hidden="true" />
      </Link>

      <div className="donation-progress__latest">
        <ul aria-label={isPreviewDonationLedger ? t("Donation preview") : t("Recent donations")}>
          {latestDonations.map((donation) => (
            <li className="donation-progress__latest-item" key={donation.id}>
              <Link to={`${donatePath}?sort=newest#donation-${encodeURIComponent(donation.id)}`}>
                <span>
                  <strong>{isPreviewDonationLedger && donation.displayName ? t(donation.displayName) : donation.displayName || t("Anonymous supporter")}</strong>
                </span>
                <strong>{formatAmount(donation)}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        className="donation-progress__all-link"
        to={`${donatePath}?sort=newest#donate-ledger`}
      >
        <span>{t("View all donations")}</span>
        <i className="fa-solid fa-arrow-right" aria-hidden="true" />
      </Link>

    </article>
  );
}
