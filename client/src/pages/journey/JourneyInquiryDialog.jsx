import { contactEmail } from "../../data/contact";

function JourneyInquiryDialog({ dialogRef, formType }) {
  function handleInquirySubmit(event) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    const labels = formType === "host"
      ? [
          ["Name", "name"],
          ["Email", "email"],
          ["Town / province", "area"],
          ["Availability", "availability"],
          ["Space for the donkey", "donkeySpace"],
          ["Additional details", "message"],
        ]
      : [
          ["Contact name", "name"],
          ["Email", "email"],
          ["School", "school"],
          ["Town / province", "area"],
          ["Student year groups", "yearGroups"],
          ["Preferred dates", "availability"],
          ["Additional details", "message"],
        ];
    const body = labels
      .map(([label, name]) => [label, String(fields.get(name) ?? "").trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`)
      .join("\n\n");
    const subject = formType === "host"
      ? "Go Donkey hosting offer"
      : "Go Donkey school visit invitation";

    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <dialog
        ref={dialogRef}
        className="journey-page__dialog"
        aria-labelledby="journey-dialog-title"
      >
        <div className="journey-page__dialog-header">
          <div>
            <h2 id="journey-dialog-title">
              {formType === "host" ? "Offer to host us" : "Invite us to your school"}
            </h2>
          </div>
          <button
            className="journey-page__dialog-close"
            type="button"
            aria-label="Close form"
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </div>

        <p className="journey-page__dialog-intro">
          {formType === "host"
            ? "Tell us where you are and what space you could offer. A general area is enough for now."
            : "Tell us about your school and the students you would like us to meet."}
        </p>

        <form key={formType} className="journey-page__form" onSubmit={handleInquirySubmit}>
          <div className="journey-page__form-grid">
            <label>
              <span className="journey-page__field-label">Name*</span>
              <input name="name" type="text" autoComplete="name" maxLength="100" required />
            </label>
            <label>
              <span className="journey-page__field-label">Email address*</span>
              <input name="email" type="email" autoComplete="email" maxLength="254" required />
            </label>
            {formType === "school" && (
              <label>
                <span className="journey-page__field-label">School name*</span>
                <input name="school" type="text" maxLength="160" required />
              </label>
            )}
            <label>
              <span className="journey-page__field-label">Town / province*</span>
              <input name="area" type="text" maxLength="120" required />
            </label>
            {formType === "school" && (
              <label>
                <span className="journey-page__field-label">Student year groups*</span>
                <input name="yearGroups" type="text" placeholder="For example, Year 10–12" maxLength="100" required />
              </label>
            )}
            <label>
              <span className="journey-page__field-label">
                {formType === "host" ? "When could you host us?" : "Preferred dates"}
              </span>
              <input name="availability" type="text" placeholder="Dates can be flexible" maxLength="120" />
            </label>
          </div>

          {formType === "host" && (
            <label>
              <span className="journey-page__field-label">Space, water and shelter for our donkey*</span>
              <textarea name="donkeySpace" rows="3" maxLength="600" required />
            </label>
          )}
          <label>
            <span className="journey-page__field-label">Anything else we should know?</span>
            <textarea name="message" rows="3" maxLength="800" />
          </label>

          <button className="journey-page__button journey-page__button--submit" type="submit">
            Submit <span aria-hidden="true">→</span>
          </button>
        </form>
    </dialog>
  );
}

export default JourneyInquiryDialog;
