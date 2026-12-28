import { useSiteCopy } from "../../routing/useSiteCopy";
import { useInquirySubmission } from "../../components/useInquirySubmission";

function JourneyInquiryDialog({ dialogRef, formType }) {
  const t = useSiteCopy();
  const { submit, feedback, isSubmitting, clearFeedback } = useInquirySubmission(formType);

  return (
    <dialog
        ref={dialogRef}
        className="journey-page__dialog"
        aria-labelledby="journey-dialog-title"
      >
        <div className="journey-page__dialog-header">
          <div>
            <h2 id="journey-dialog-title">
              {formType === "host" ? t("Offer to host us") : t("Invite us to your school")}
            </h2>
          </div>
          <button
            className="journey-page__dialog-close"
            type="button"
            aria-label={t("Close form")}
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </div>

        <p className="journey-page__dialog-intro">
          {formType === "host"
            ? t("Tell us where you are and what space you could offer. A general area is enough for now.")
            : t("Tell us about your school and the students you would like us to meet.")}
        </p>

        <form key={formType} className="journey-page__form" onSubmit={submit} onChange={clearFeedback} aria-busy={isSubmitting}>
          <fieldset className="inquiry-fields" disabled={isSubmitting}>
            <div className="journey-page__form-grid">
              <label>
                <span className="journey-page__field-label">{t("Name*")}</span>
                <input name="name" type="text" autoComplete="name" maxLength="100" required />
              </label>
              <label>
                <span className="journey-page__field-label">{t("Email address*")}</span>
                <input name="email" type="email" autoComplete="email" maxLength="254" required />
              </label>
              {formType === "school" && (
                <label>
                  <span className="journey-page__field-label">{t("School name*")}</span>
                  <input name="school" type="text" maxLength="160" required />
                </label>
              )}
              <label>
                <span className="journey-page__field-label">{t("Town / province*")}</span>
                <input name="area" type="text" maxLength="120" required />
              </label>
              {formType === "school" && (
                <label>
                  <span className="journey-page__field-label">{t("Student year groups*")}</span>
                  <input name="yearGroups" type="text" placeholder={t("For example, Year 10–12")} maxLength="100" required />
                </label>
              )}
              <label>
                <span className="journey-page__field-label">
                  {formType === "host" ? t("When could you host us?") : t("Preferred dates")}
                </span>
                <input name="availability" type="text" placeholder={t("Dates can be flexible")} maxLength="120" />
              </label>
            </div>

            {formType === "host" && (
              <label>
                <span className="journey-page__field-label">{t("Space, water and shelter for our donkey*")}</span>
                <textarea name="donkeySpace" rows="3" maxLength="600" required />
              </label>
            )}
            <label>
              <span className="journey-page__field-label">{t("Anything else we should know?")}</span>
              <textarea name="message" rows="3" maxLength="800" />
            </label>

            <button className="journey-page__button journey-page__button--submit" type="submit">
              {t(isSubmitting ? "Sending…" : "Submit")} <span aria-hidden="true">→</span>
            </button>
          </fieldset>
          <p className="inquiry-feedback" role="status">{t(feedback)}</p>
        </form>
    </dialog>
  );
}

export default JourneyInquiryDialog;
