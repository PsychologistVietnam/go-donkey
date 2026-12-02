import { Link, useLocation } from "react-router-dom";
import classroomImage from "../../assets/images/visits/classroom-interaction.jpg";
import venueImage from "../../assets/images/visits/venue-house.jpg";
import projectImage from "../../assets/images/visits/community-project.jpg";
import conversationImage from "../../assets/images/visits/community-conversation.jpg";
import heroImage from "../../assets/images/visits/visits-hero-optimized.jpg";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import useJourneyReveal from "./useJourneyReveal";
import "./Journey.css";
import "./Visits.css";

const invitations = [
  {
    title: "School",
    path: "visits/school",
    image: classroomImage,
    description: "Invite us to give a mental health presentation at your school.",
    action: "Explore school visits",
  },
  {
    title: "Venue",
    path: "visits/venue",
    image: venueImage,
    description: "Offer a safe place where the team and Go can rest overnight.",
    action: "Offer a place to stay",
  },
  {
    title: "Project",
    path: "visits/project",
    image: projectImage,
    description: "Share a charity project or invite us to speak about mental health care.",
    action: "Tell us about your project",
  },
  {
    title: "Others",
    path: "visits/others",
    image: conversationImage,
    description: "Are you a company, a group or someone with another idea? Let's talk.",
    action: "Share your idea",
  },
];

function Visits() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const pageRef = useJourneyReveal();

  return (
    <article ref={pageRef} className="journey-page visits-page visits-hub" aria-labelledby="visits-title">
      <header className="journey-page__hero visits-hub__hero">
        <div className="journey-page__hero-copy visits-hub__hero-copy">
          <p className="visits-page__eyebrow">Visits &amp; invitations</p>
          <h1 id="visits-title">Visits</h1>
          <h2 className="visits-hub__question">Would you like to invite us?</h2>
          <p className="visits-hub__lead">We are always happy to meet new people.</p>
          <nav className="visits-hub__hero-actions" aria-label="Explore visits">
            <a className="visits-hub__hero-action-primary" href="#visits-choices-title">
              Explore invitations <span aria-hidden="true">↓</span>
            </a>
            <a href="mailto:godonkey@gmail.com?subject=Go%20Donkey%20invitation">
              Email us <span aria-hidden="true">↗</span>
            </a>
          </nav>
          <div className="visits-hub__hero-aside">
            <p>
              A school, a place to rest, a community project or a new idea: tell us
              how our paths could cross during the journey.
            </p>
            <a href="mailto:godonkey@gmail.com?subject=Go%20Donkey%20invitation">
              godonkey@gmail.com <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="journey-page__hero-image visits-hub__hero-image">
          <img
            src={heroImage}
            alt="A person walking along a tree-lined road in Đà Lạt, Vietnam"
            fetchPriority="high"
          />
        </div>
      </header>

      <section className="visits-hub__choices journey-page__wrap" aria-labelledby="visits-choices-title">
        <div className="visits-hub__choices-heading journey-page__reveal">
          <p className="visits-page__section-label">How can we meet?</p>
          <h2 id="visits-choices-title">Choose your invitation</h2>
        </div>
        <div className="visits-hub__grid">
          {invitations.map((invitation, index) => (
            <Link
              className="visits-hub__card journey-page__reveal"
              key={invitation.path}
              to={getLocalizedPath(invitation.path, language)}
            >
              <div className="visits-hub__card-image">
                <img src={invitation.image} alt="" loading={index === 0 ? "eager" : "lazy"} decoding="async" />
              </div>
              <div className="visits-hub__card-body">
                <span className="visits-hub__card-index" aria-hidden="true">0{index + 1}</span>
                <h3>{invitation.title}</h3>
                <p>{invitation.description}</p>
                <span className="visits-hub__card-action">
                  {invitation.action} <span aria-hidden="true">↗</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}

export default Visits;
