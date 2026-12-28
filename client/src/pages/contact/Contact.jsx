import { useSiteCopy } from "../../routing/useSiteCopy";
import { useRef, useState } from "react";
import { contactEmail, contactTopics } from "../../data/contact";
import "./Contact.css";
import TrailDivider from "../../components/TrailDivider";
import { useInquirySubmission } from "../../components/useInquirySubmission";

const socialIcons = ["fa-youtube", "fa-facebook-f", "fa-instagram", "fa-tiktok", "fa-linkedin-in"];

function Contact() {
  const t = useSiteCopy();
  const formRef = useRef(null);
  const messageRef = useRef(null);
  const invitationsRef = useRef(null);
  const [selectedTopic, setSelectedTopic] = useState("");
  const { submit, feedback, isSubmitting, clearFeedback } = useInquirySubmission("contact");

  function openForm(topic) {
    if (isSubmitting) return;
    setSelectedTopic(topic);
    clearFeedback();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    formRef.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    window.setTimeout(() => messageRef.current?.focus(), reducedMotion ? 0 : 350);
  }

  function scrollToInvitations(event) {
    event.preventDefault();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    invitationsRef.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
  }

  return (
    <article className="contact-page" aria-labelledby="contact-title">
      <header className="contact-page__hero">
        <div className="contact-page__wrap contact-page__hero-layout editorial-split">
          <div className="contact-page__hero-copy">
            <h1 id="contact-title">{t("Contact Us")}</h1>
            <p className="contact-page__hero-lead">{t("Every connection begins with a conversation.")}</p>
            <p>{t("Have a question about our journey, an invitation or an idea to share? We would love to hear from you.")}</p>
            <div className="contact-page__contact-links">
              <div className="contact-page__contact-item">
                <span className="contact-page__contact-icon" aria-hidden="true"><i className="fa-regular fa-envelope" /></span>
                <div><strong>{t("Email us")}</strong><a className="contact-page__hero-email" href={`mailto:${contactEmail}`}>{contactEmail}</a></div>
              </div>
              <div className="contact-page__contact-item">
                <span className="contact-page__contact-icon" aria-hidden="true"><i className="fa-solid fa-share-nodes" /></span>
                <div>
                  <strong>{t("Follow our journey")}</strong>
                  <div className="contact-page__socials" aria-hidden="true">
                    {socialIcons.map((icon) => (
                      <span className="contact-page__social" key={icon}><i className={`fa-brands ${icon}`} /></span>
                    ))}
                  </div>
                </div>
              </div>
              <a className="contact-page__explore" href="#contact-invitations" onClick={scrollToInvitations}>{t("Explore more ways to connect") + " "}<i className="fa-solid fa-arrow-right" aria-hidden="true" />
              </a>
            </div>
          </div>
          <section className="contact-page__message" id="send-message" ref={formRef} aria-labelledby="contact-message-title">
            <div className="contact-page__message-heading">
              <span aria-hidden="true"><i className="fa-regular fa-paper-plane" /></span>
              <h2 id="contact-message-title">{t("Send Us a Message")}</h2>
            </div>
            <form className="contact-page__form" onSubmit={(event) => submit(event, () => setSelectedTopic(""))} onChange={clearFeedback} aria-busy={isSubmitting}>
              <fieldset className="inquiry-fields" disabled={isSubmitting}>
                <div className="contact-page__form-row">
                  <label htmlFor="contact-name">{t("Name *")}<input id="contact-name" name="name" type="text" autoComplete="name" placeholder={t("e.g. Nguyen Van A")} maxLength="100" required /></label>
                  <label htmlFor="contact-email">{t("Email *")}<input id="contact-email" name="email" type="email" autoComplete="email" placeholder={t("e.g. you@example.com")} maxLength="254" required /></label>
                </div>
                <label htmlFor="contact-topic">{t("Message topic *")}<select id="contact-topic" name="topic" value={selectedTopic} onChange={(event) => setSelectedTopic(event.target.value)} required>
                    <option value="" disabled>{t("Select an option...")}</option>
                    {contactTopics.map((title) => <option key={title} value={title}>{t(title)}</option>)}
                  </select>
                </label>
                <label htmlFor="contact-body">{t("Message *")}<textarea id="contact-body" name="message" ref={messageRef} rows="5" placeholder={t("Share a question, idea or message here...")} maxLength="2000" required /></label>
                <button className="contact-page__button" type="submit"><i className="fa-regular fa-paper-plane" aria-hidden="true" />{t(isSubmitting ? "Sending…" : "Submit message")}</button>
              </fieldset>
              <p className="contact-page__form-feedback inquiry-feedback" role="status">{t(feedback)}</p>
            </form>
          </section>
        </div>
      </header>

      <div className="contact-page__invitations-area">
        <TrailDivider />
        <div className="contact-page__wrap contact-page__invitations" id="contact-invitations" ref={invitationsRef}>
          <section aria-labelledby="contact-media-title">
            <div className="contact-page__invitation-heading">
              <span className="contact-page__invitation-icon" aria-hidden="true"><i className="fa-solid fa-bullhorn" /></span>
              <h2 id="contact-media-title">{t("Media and Press Enquiries")}</h2>
            </div>
            <p>{t("We welcome local and international journalists, newspapers, television stations, radio stations, documentary makers and other media organisations interested in our expedition and its mission.")}</p>
            <p>{t("For interviews, press releases, photographs, video materials or additional information, please contact us by email.")}</p>
            <p>{t("We will do our best to respond as soon as possible. However, please understand that during our expedition, we may have limited internet access, particularly when travelling through remote areas of Vietnam.")}</p>
            <button className="contact-page__button" type="button" onClick={() => openForm("Media and Press")}>{t("Send a media enquiry")}</button>
          </section>
          <section aria-labelledby="contact-partners-title">
            <div className="contact-page__invitation-heading">
              <span className="contact-page__invitation-icon" aria-hidden="true"><i className="fa-solid fa-handshake" /></span>
              <h2 id="contact-partners-title">{t("Partnerships and Sponsorships")}</h2>
            </div>
            <p>{t("We believe that meaningful change happens when people and organisations work together.")}</p>
            <p>{t("If a company or organisation shares our passion for mental health awareness, suicide prevention, education, animal welfare or community development, we would be delighted to explore potential collaborations.")}</p>
            <p>{t("Together, we can create something that goes beyond the journey itself.")}</p>
            <button className="contact-page__button" type="button" onClick={() => openForm("Corporate Sponsorship")}>{t("Discuss a partnership")}</button>
          </section>
        </div>
      </div>

    </article>
  );
}

export default Contact;
