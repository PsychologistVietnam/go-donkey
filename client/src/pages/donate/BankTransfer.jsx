import { Link, useSearchParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import { useSiteCopy, useSiteLanguage } from "../../routing/useSiteCopy";
import "./Donate.css";

const vndFormat = new Intl.NumberFormat("vi-VN");

export default function BankTransfer() {
  const t = useSiteCopy();
  const language = useSiteLanguage();
  const [params] = useSearchParams();
  const amount = params.get("amount") ?? "";
  const hasAmount = /^\d{4,12}$/u.test(amount) && Number(amount) >= 1_000;

  return (
    <article className="donate-page" aria-labelledby="bank-transfer-title">
      <header className="donate-page__hero">
        <div className="donate-page__wrap donate-page__status-layout">
          <h1 id="bank-transfer-title">{t("Vietnam bank transfer")}</h1>
          {hasAmount && (
            <p><strong>{vndFormat.format(Number(amount))} VND</strong></p>
          )}
          <p>{t("Bank transfer instructions are not available yet.")}</p>
          <Link
            to={`${getLocalizedPath("donate", language)}#donate-form`}
            state={hasAmount ? { bankTransferAmount: amount } : undefined}
          >
            {t("Back to Donate")}
          </Link>
        </div>
      </header>
    </article>
  );
}
