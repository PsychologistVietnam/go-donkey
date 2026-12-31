import { useSiteCopy } from "../../routing/useSiteCopy";
import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { getDisplayLocale, getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import { useDonationLedger } from "../../data/useDonationLedger";

export default function DonationProgress() {
  const t = useSiteCopy();
  const { pathname } = useLocation();
  const messagesDialogRef = useRef(null);
  const messagesButtonRef = useRef(null);
  const language = getLanguageFromPath(pathname);
  const moneyFormatter = new Intl.NumberFormat(getDisplayLocale(language, "vi-VN"));
  const internationalFormatter = new Intl.NumberFormat(getDisplayLocale(language, "en-US"));
  const formatAmount = ({ amount, currency = "VND" }) => {
    const formatter = currency === "VND" ? moneyFormatter : internationalFormatter;
    return `${formatter.format(amount)} ${currency}`;
  };
  const donatePath = getLocalizedPath("donate", language);
  const { donations: donationLedger, totalVnd, totalUnavailable, isPreview: isPreviewDonationLedger } = useDonationLedger();
  const recentDonations = [...donationLedger].sort((first, second) => second.date.localeCompare(first.date));
  const latestDonations = recentDonations.slice(0, 2);
  const recentMessages = isPreviewDonationLedger
    ? []
    : recentDonations.filter((donation) => donation.publicMessage?.trim()).slice(0, 5);
  const dateFormatter = new Intl.DateTimeFormat(getDisplayLocale(language), {
    dateStyle: "medium",
    timeZone: "UTC",
  });

  return (
    <article className="donation-progress">
      <div className="donation-progress__heading">
        <span className="donation-progress__icon" aria-hidden="true">
          <i className="fa-solid fa-heart" />
        </span>
        <h2 className="donation-progress__title">{t("Donation for HOPE")}</h2>
      </div>

      {totalUnavailable && <p className="donation-progress__total-label">{t("Donation total unavailable")}</p>}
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

      <div className="donation-progress__actions">
        <Link className="donation-progress__all-link" to={`${donatePath}?sort=newest#donate-ledger`}>
          <span>{t("View donations")}</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </Link>
        <button
          className="donation-progress__messages-button"
          type="button"
          ref={messagesButtonRef}
          aria-haspopup="dialog"
          onClick={() => messagesDialogRef.current?.showModal()}
        >
          <span>{t("View messages")}</span>
          <i className="fa-regular fa-comment" aria-hidden="true" />
        </button>
      </div>

      <dialog
        className="donation-progress__messages-dialog"
        aria-labelledby="home-hope-messages-title"
        ref={messagesDialogRef}
        onClose={() => messagesButtonRef.current?.focus()}
        onClick={(event) => {
          const dialog = event.currentTarget;
          if (event.target !== dialog) return;
          const { top, right, bottom, left } = dialog.getBoundingClientRect();
          if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
        }}
      >
        <div className="donation-progress__messages-heading">
          <h2 id="home-hope-messages-title">{t("Messages of HOPE")}</h2>
          <button type="button" aria-label={t("Close messages")} onClick={() => messagesDialogRef.current?.close()}>×</button>
        </div>
        {recentMessages.length > 0 ? (
          <ul className="donation-progress__messages-list">
            {recentMessages.map(({ id, publicMessage, displayName, date }) => (
              <li key={id}>
                <blockquote>{publicMessage}</blockquote>
                <div className="donation-progress__message-meta">
                  <span>{displayName || t("Anonymous")}</span>
                  <time dateTime={date}>{dateFormatter.format(new Date(date))}</time>
                </div>
              </li>
            ))}
          </ul>
        ) : <p>{t("No public messages yet.")}</p>}
      </dialog>

    </article>
  );
}
