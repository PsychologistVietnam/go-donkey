import { Link, useLocation } from "react-router-dom";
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
    image: "https://images.pexels.com/photos/32476662/pexels-photo-32476662/free-photo-of-modern-exterior-of-international-school-campus.jpeg?auto=compress&dpr=1&h=750&w=1260",
    description: "Invite us to give a mental health presentation at your school.",
    action: "Explore school visits",
  },
  {
    title: "Venue",
    path: "visits/venue",
    image: "https://images.pexels.com/photos/32602811/pexels-photo-32602811/free-photo-of-tranquil-camping-in-da-l-t-misty-forest.jpeg?auto=compress&dpr=1&h=750&w=1260",
    description: "Offer a safe place where the team and Go can rest overnight.",
    action: "Offer a place to stay",
  },
  {
    title: "Project",
    path: "visits/project",
    image: "https://images.pexels.com/photos/33488298/pexels-photo-33488298/free-photo-of-discussion-informelle-en-classe-a-hanoi-au-vietnam.jpeg?auto=compress&dpr=1&h=750&w=1260",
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
      <header className="visits-hub__header" aria-labelledby="visits-title">
        <div className="visits-hub__header-inner journey-page__wrap">
          <div className="visits-hub__header-heading">
            <h1 id="visits-title">Visits</h1>
            <p>Choose how we can meet along the journey.</p>
          </div>
          <nav className="visits-hub__grid" aria-label="Choose an invitation">
            {invitations.map((invitation, index) => (
              <Link
                className="visits-hub__card"
                key={invitation.path}
                to={getLocalizedPath(invitation.path, language)}
              >
                <div className="visits-hub__card-image">
                  <img src={invitation.image} alt="" loading="eager" fetchPriority={index === 0 ? "high" : "auto"} decoding="async" />
                </div>
                <div className="visits-hub__card-body">
                  <h2>{invitation.title}</h2>
                  <p>{invitation.description}</p>
                  <span className="visits-hub__card-action">
                    {invitation.action} <span aria-hidden="true">↗</span>
                  </span>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <section className="visits-hub__introduction" aria-labelledby="visits-introduction-title">
        <div className="visits-hub__introduction-inner journey-page__wrap">
          <div className="visits-hub__introduction-copy journey-page__reveal">
            <h2 id="visits-introduction-title">Would you like to invite us?</h2>
            <p className="visits-hub__lead">We are always happy to meet new people.</p>
            <p className="visits-hub__introduction-text">
              A school, a place to rest, a community project or a new idea: tell us
              how our paths could cross during the journey.
            </p>
            <a className="visits-hub__email-link" href="mailto:godonkey@gmail.com?subject=Go%20Donkey%20invitation">
              Email us <span aria-hidden="true">↗</span>
            </a>
          </div>
          <figure className="visits-hub__introduction-image">
            <img
              src={heroImage}
              alt="A winding road through the mountains of Vietnam"
              loading="eager"
              decoding="async"
            />
          </figure>
        </div>
      </section>
    </article>
  );
}

export default Visits;
