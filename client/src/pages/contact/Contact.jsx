import { useRef, useState } from "react";
import "./Contact.css";

const contactTopics = [
  "Walk With Us",
  "Host Us",
  "School Visits",
  "Community Visits",
  "Corporate Sponsorship",
  "Donations",
  "Media and Press",
  "Animal Welfare",
  "Other",
];

const socialIcons = ["fa-youtube", "fa-facebook-f", "fa-instagram", "fa-tiktok", "fa-linkedin-in"];

function Contact() {
  const formRef = useRef(null);
  const messageRef = useRef(null);
  const invitationsRef = useRef(null);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [formFeedback, setFormFeedback] = useState("");

  function openForm(topic) {
    setSelectedTopic(topic);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    formRef.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    window.setTimeout(() => messageRef.current?.focus(), reducedMotion ? 0 : 350);
  }

  function scrollToInvitations(event) {
    event.preventDefault();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    invitationsRef.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormFeedback("Online submission is not available yet. The message has not been sent; please email us directly.");
  }

  return (
    <article className="contact-page" aria-labelledby="contact-title">
      <header className="contact-page__hero">
        <div className="contact-page__wrap contact-page__hero-layout editorial-split">
          <div className="contact-page__hero-copy">
            <p className="contact-page__eyebrow">Get in touch</p>
            <h1 id="contact-title">Contact Us</h1>
            <p className="contact-page__hero-lead">Every connection begins with a conversation.</p>
            <p>Have a question about our journey, an invitation or an idea to share? We would love to hear from you.</p>
            <div className="contact-page__contact-links">
              <div className="contact-page__contact-item">
                <span className="contact-page__contact-icon" aria-hidden="true"><i className="fa-regular fa-envelope" /></span>
                <div><strong>Email us</strong><a className="contact-page__hero-email" href="mailto:godonkey@gmail.com">godonkey@gmail.com</a></div>
              </div>
              <div className="contact-page__contact-item">
                <span className="contact-page__contact-icon" aria-hidden="true"><i className="fa-solid fa-share-nodes" /></span>
                <div>
                  <strong>Follow our journey</strong>
                  <div className="contact-page__socials" aria-hidden="true">
                    {socialIcons.map((icon) => (
                      <span className="contact-page__social" key={icon}><i className={`fa-brands ${icon}`} /></span>
                    ))}
                  </div>
                </div>
              </div>
              <a className="contact-page__explore" href="#contact-invitations" onClick={scrollToInvitations}>
                Explore more ways to connect <i className="fa-solid fa-arrow-right" aria-hidden="true" />
              </a>
            </div>
          </div>
          <section className="contact-page__message" id="send-message" ref={formRef} aria-labelledby="contact-message-title">
            <div className="contact-page__message-heading">
              <span aria-hidden="true"><i className="fa-regular fa-paper-plane" /></span>
              <h2 id="contact-message-title">Send Us a Message</h2>
            </div>
            <p>Tell us what you have in mind. We will get back to you when possible.</p>
            <form className="contact-page__form" onSubmit={handleSubmit} onChange={() => setFormFeedback("")}>
              <div className="contact-page__form-row">
                <label htmlFor="contact-name">Name *<input id="contact-name" name="name" type="text" autoComplete="name" placeholder="e.g. Nguyen Van A" required /></label>
                <label htmlFor="contact-email">Email *<input id="contact-email" name="email" type="email" autoComplete="email" placeholder="e.g. you@example.com" required /></label>
              </div>
              <label htmlFor="contact-topic">Message topic *
                <select id="contact-topic" name="topic" value={selectedTopic} onChange={(event) => setSelectedTopic(event.target.value)} required>
                  <option value="" disabled>Select an option...</option>
                  {contactTopics.map((title) => <option key={title} value={title}>{title}</option>)}
                </select>
              </label>
              <label htmlFor="contact-body">Message *<textarea id="contact-body" name="message" ref={messageRef} rows="5" placeholder="Share a question, idea or message here..." required /></label>
              <button className="contact-page__button" type="submit"><i className="fa-regular fa-paper-plane" aria-hidden="true" />Submit message</button>
              {formFeedback && <p className="contact-page__form-feedback" role="status">{formFeedback}</p>}
            </form>
          </section>
        </div>
      </header>

      <div className="contact-page__landscape-divider" aria-hidden="true" />

      <div className="contact-page__invitations-area">
        <div className="contact-page__wrap contact-page__invitations" id="contact-invitations" ref={invitationsRef}>
          <section aria-labelledby="contact-media-title">
            <div className="contact-page__invitation-heading">
              <span className="contact-page__invitation-icon" aria-hidden="true"><i className="fa-solid fa-bullhorn" /></span>
              <h2 id="contact-media-title">Media and Press Enquiries</h2>
            </div>
            <p>We welcome local and international journalists, newspapers, television stations, radio stations, documentary makers and other media organisations interested in our expedition and its mission.</p>
            <p>For interviews, press releases, photographs, video materials or additional information, please contact us by email.</p>
            <p>We will do our best to respond as soon as possible. However, please understand that during our expedition, we may have limited internet access, particularly when travelling through remote areas of Vietnam.</p>
            <button className="contact-page__button" type="button" onClick={() => openForm("Media and Press")}>Send a media enquiry</button>
          </section>
          <section aria-labelledby="contact-partners-title">
            <div className="contact-page__invitation-heading">
              <span className="contact-page__invitation-icon" aria-hidden="true"><i className="fa-solid fa-handshake" /></span>
              <h2 id="contact-partners-title">Partnerships and Sponsorships</h2>
            </div>
            <p>We believe that meaningful change happens when people and organisations work together.</p>
            <p>If a company or organisation shares our passion for mental health awareness, suicide prevention, education, animal welfare or community development, we would be delighted to explore potential collaborations.</p>
            <p>Together, we can create something that goes beyond the journey itself.</p>
            <button className="contact-page__button" type="button" onClick={() => openForm("Corporate Sponsorship")}>Discuss a partnership</button>
          </section>
        </div>
      </div>

    </article>
  );
}

export default Contact;
