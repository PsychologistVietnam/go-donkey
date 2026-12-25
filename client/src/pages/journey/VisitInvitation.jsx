import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import communityGatheringImage from "../../assets/images/visits/community-gathering.webp";
import hopeEventImage from "../../assets/images/visits/hope-event.webp";
import venueImage from "../../assets/images/visits/venue-house.webp";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import JourneyInquiryDialog from "./JourneyInquiryDialog";
import useJourneyReveal from "./useJourneyReveal";
import "../../components/hero/PageHero.css";
import "./Journey.css";
import "./Visits.css";

const invitationPages = {
  venue: {
    eyebrow: "A place along the route",
    title: "Offer a place to rest",
    lead: "A safe night helps us start the next day well.",
    introduction:
      "We travel on foot with Go. If you have a place where the team can stay overnight, we would love to hear from you.",
    image: venueImage,
    imageAlt: "Traditional rural house in Vietnam surrounded by trees",
    heading: "What would help?",
    details: [
      "A safe place for the team to sleep, whether it is a room, guesthouse or suitable camping space.",
      "Fresh water and a secure, sheltered space where Go can rest comfortably.",
      "Your town or province and a rough idea of when the space might be available.",
    ],
    note: "Our route and dates can change with weather, road safety and Go's needs. A general location is enough for an initial message; please share a precise address privately only when we plan a stay together.",
    contactTitle: "Could you host us?",
    contactText: "Tell us what space you have and where it is. We will follow up if our route brings us nearby.",
    subject: "Go Donkey venue invitation",
    action: "Offer a place to stay",
  },
  project: {
    eyebrow: "Projects & communities",
    title: "Share a project with us",
    lead: "We would love to learn about work that helps people feel connected and supported.",
    introduction:
      "If you run a charity or community project, or would like us to speak about mental health care, tell us what you are doing and where we might meet.",
    image: hopeEventImage,
    imageAlt: "Audience at the opening ceremony for the HOPE Walk Expedition in Vietnam",
    heading: "Tell us about your idea",
    details: [
      "What your project does and who it serves.",
      "Where and when you hope to meet us along the route.",
      "Whether you are inviting us to listen, visit, collaborate or speak about mental health care.",
    ],
    note: "We will consider each invitation alongside our route, available time and professional responsibilities. Any talk or activity would be planned together before we confirm it.",
    contactTitle: "Let's start a conversation",
    contactText: "Send a short introduction to your project. A first message does not need to be a formal proposal.",
    subject: "Go Donkey project invitation",
    action: "Email us about your project",
  },
  others: {
    eyebrow: "Other invitations",
    title: "Have another idea?",
    lead: "Some of the best encounters begin with a simple hello.",
    introduction:
      "If you represent a company, community group or local organisation, or simply have an idea that does not fit the other categories, we are happy to hear it.",
    image: communityGatheringImage,
    imageAlt: "People sharing ideas around a table at an outdoor gathering in Vietnam",
    heading: "What could we explore?",
    details: [
      "An introduction to you, your group or your company.",
      "The idea you would like to discuss and how it connects to our journey.",
      "A location or timeframe, if your invitation involves meeting in person.",
    ],
    note: "We cannot promise to accept every invitation, but we will read your message and see whether there is a useful way to connect.",
    contactTitle: "Tell us what you have in mind",
    contactText: "A few sentences are enough to begin. We can work out the details together later.",
    subject: "Go Donkey other invitation",
    action: "Share your idea by email",
  },
};

function VisitInvitation({ type }) {
  const invitation = invitationPages[type];
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const pageRef = useJourneyReveal();
  const dialogRef = useRef(null);
  const emailHref = `mailto:godonkey@gmail.com?subject=${encodeURIComponent(invitation.subject)}`;

  return (
    <article ref={pageRef} className="journey-page visits-page visit-detail-page" aria-labelledby="visit-detail-title">
      <header className="page-hero visit-detail-page__hero editorial-split editorial-split--bleed">
        <div className="page-hero__copy">
          <div className="visit-detail-page__trail">
            <Link className="visits-page__breadcrumb" to={getLocalizedPath("visits", language)}>← All visits</Link>
            <p className="visits-page__eyebrow">{invitation.eyebrow}</p>
          </div>
          <h1 id="visit-detail-title">{invitation.title}</h1>
          <p className="page-hero__lead">{invitation.lead}</p>
          <p className="page-hero__introduction">{invitation.introduction}</p>
          <a className="visit-detail-page__email" href={emailHref}>
            godonkey@gmail.com <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="page-hero__image visit-detail-page__hero-image">
          <img src={invitation.image} alt={invitation.imageAlt} fetchPriority="high" />
        </div>
      </header>

      <section className="visit-detail-page__information journey-page__wrap editorial-split journey-page__reveal" aria-labelledby="visit-detail-information-title">
        <div>
          <p className="visits-page__section-label">Before you write</p>
          <h2 id="visit-detail-information-title">{invitation.heading}</h2>
        </div>
        <ul>
          {invitation.details.map((detail) => <li key={detail}>{detail}</li>)}
        </ul>
        <p className="visit-detail-page__note">{invitation.note}</p>
      </section>

      <section className="visit-detail-page__contact" aria-labelledby="visit-detail-contact-title">
        <div className="journey-page__wrap visit-detail-page__contact-inner journey-page__reveal">
          <div>
            <p className="visits-page__section-label">Get in touch</p>
            <h2 id="visit-detail-contact-title">{invitation.contactTitle}</h2>
          </div>
          <p>{invitation.contactText}</p>
          {type === "venue" ? (
            <button className="journey-page__button" type="button" onClick={() => dialogRef.current?.showModal()}>
              {invitation.action} <span aria-hidden="true">→</span>
            </button>
          ) : (
            <a className="journey-page__button" href={emailHref}>
              {invitation.action} <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </section>
      {type === "venue" && <JourneyInquiryDialog dialogRef={dialogRef} formType="host" />}
    </article>
  );
}

export default VisitInvitation;
