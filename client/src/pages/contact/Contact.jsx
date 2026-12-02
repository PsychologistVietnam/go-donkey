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

function Contact() {
  const formRef = useRef(null);
  const messageRef = useRef(null);
  const invitationsRef = useRef(null);
  const [selectedTopic, setSelectedTopic] = useState("Other");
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
    setFormFeedback("Online submission is not available yet. Your message has not been sent; please email us directly.");
  }

  return (
    <article className="contact-page" aria-labelledby="contact-title">
      <header className="contact-page__hero">
        <div className="contact-page__wrap contact-page__hero-layout">
          <div className="contact-page__hero-copy">
            <h1 id="contact-title">Contact Us</h1>
            <p className="contact-page__hero-lead">Every connection begins with a conversation.</p>
            <p>Have a question about our journey, an invitation or an idea to share? We would love to hear from you.</p>
           
            <a className="contact-page__explore" href="#contact-invitations" onClick={scrollToInvitations}>
              Explore more ways to connect <span aria-hidden="true">↓</span>
            </a>
          </div>
          <section className="contact-page__message" id="send-message" ref={formRef} aria-labelledby="contact-message-title">
            <h2 id="contact-message-title">Send Us a Message</h2>
            <p>Tell us what you have in mind. We will get back to you when possible.</p>
            <form className="contact-page__form" onSubmit={handleSubmit} onChange={() => setFormFeedback("")}>
              <div className="contact-page__form-row">
                <label htmlFor="contact-name">Your name<input id="contact-name" name="name" type="text" autoComplete="name" required /></label>
                <label htmlFor="contact-email">Your email<input id="contact-email" name="email" type="email" autoComplete="email" required /></label>
              </div>
              <label htmlFor="contact-topic">What is your message about?
                <select id="contact-topic" name="topic" value={selectedTopic} onChange={(event) => setSelectedTopic(event.target.value)}>
                  {contactTopics.map((title) => <option key={title} value={title}>{title}</option>)}
                </select>
              </label>
              <label htmlFor="contact-body">Your message<textarea id="contact-body" name="message" ref={messageRef} rows="5" required /></label>
              <button className="contact-page__button" type="submit">Submit message</button>
              {formFeedback && <p className="contact-page__form-feedback" role="status">{formFeedback}</p>}
            </form>
          </section>
        </div>
        <aside className="contact-page__direct" aria-labelledby="contact-direct-title">
          <div className="contact-page__wrap contact-page__direct-inner">
            <div className="contact-page__direct-details">
              <h2 id="contact-direct-title">Get in Touch</h2>
              <dl>
                <div><dt>Email</dt><dd><a href="mailto:godonkey@gmail.com">godonkey@gmail.com</a></dd></div>
                <div><dt>Website</dt><dd><a href="https://www.godonkey.org">www.godonkey.org</a></dd></div>
              </dl>
            </div>
            <p>We will do our best to respond to your message as soon as possible. However, please understand that during our expedition, we may have limited internet access, particularly when travelling through remote areas of Vietnam.</p>
          </div>
        </aside>
      </header>

      <div className="contact-page__wrap contact-page__invitations" id="contact-invitations" ref={invitationsRef}>
        <section aria-labelledby="contact-media-title">
          <h2 id="contact-media-title">Media and Press Enquiries</h2>
          <p>We welcome local and international journalists, newspapers, television stations, radio stations, documentary makers and other media organisations interested in our expedition and its mission.</p>
          <p>For interviews, press releases, photographs, video materials or additional information, please contact us by email.</p>
          <button className="contact-page__button" type="button" onClick={() => openForm("Media and Press")}>Send a media enquiry</button>
        </section>
        <section aria-labelledby="contact-partners-title">
          <h2 id="contact-partners-title">Partnerships and Sponsorships</h2>
          <p>We believe that meaningful change happens when people and organisations work together.</p>
          <p>If your company or organisation shares our passion for mental health awareness, suicide prevention, education, animal welfare or community development, we would be delighted to explore potential collaborations.</p>
          <p>Together, we can create something that goes beyond the journey itself.</p>
          <button className="contact-page__button" type="button" onClick={() => openForm("Corporate Sponsorship")}>Discuss a partnership</button>
        </section>
      </div>

      <section className="contact-page__closing" aria-labelledby="contact-closing-title">
        <div className="contact-page__wrap">
          <h2 id="contact-closing-title">Let's Stay Connected</h2>
          <p>One donkey. Thousands of kilometres. Countless stories. One mission.</p>
          <strong className="contact-page__closing-words"><span>Together, we walk.</span><span>Together, we connect.</span><span>Together, we give HOPE.</span></strong>
        </div>
      </section>
    </article>
  );
}

export default Contact;
