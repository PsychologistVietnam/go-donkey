import { useSiteCopy } from "../../routing/useSiteCopy";
import { Link, useLocation } from "react-router-dom";
import TrailDivider from "../../components/TrailDivider";
import communityGatheringImage from "../../assets/images/visits/community-gathering.webp";
import hopeEventImage from "../../assets/images/visits/hope-event.webp";
import schoolCampusImage from "../../assets/images/visits/school-campus.webp";
import venueImage from "../../assets/images/visits/venue-house.webp";
import heroImage from "../../assets/images/visits/visits-hero-optimized.jpg";
import { contactEmail } from "../../data/contact";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import useJourneyReveal from "./useJourneyReveal";
import "./Journey.css";
import "./Visits.css";

const invitations = [
  {
    title: "School",
    path: "visits/school",
    image: schoolCampusImage,
    description: "Invite us to give a mental health presentation at your school.",
    action: "Explore school visits",
  },
  {
    title: "Offer us a place to stay",
    path: "visits/place-to-rest",
    image: venueImage,
    description: "Offer a safe place where the team and Go can rest overnight.",
    action: "Offer a place to stay",
  },
  {
    title: "Project",
    path: "visits/project",
    image: hopeEventImage,
    description: "Share a charity project or invite us to speak about mental health care.",
    action: "Tell us about your project",
  },
  {
    title: "Others",
    path: "visits/others",
    image: communityGatheringImage,
    description: "Are you a company, a group or someone with another idea? Let's talk.",
    action: "Share your idea",
  },
];

function Visits() {
  const t = useSiteCopy();
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const pageRef = useJourneyReveal();

  return (
    <article ref={pageRef} className="journey-page visits-page visits-hub" aria-labelledby="visits-title">
      <header className="visits-hub__header" aria-labelledby="visits-title">
        <div className="visits-hub__header-inner journey-page__wrap">
          <h1 id="visits-title">{t("Visits")}</h1>
          <nav className="visits-hub__grid" aria-label={t("Choose an invitation")}>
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
                  <h2>{t(invitation.title)}</h2>
                  <p>{t(invitation.description)}</p>
                  <span className="visits-hub__card-action">
                    {t(invitation.action)} <span aria-hidden="true">↗</span>
                  </span>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <TrailDivider />

      <section className="visits-hub__introduction" aria-labelledby="visits-introduction-title">
        <div className="visits-hub__introduction-inner journey-page__wrap">
          <div className="visits-hub__introduction-copy journey-page__reveal">
            <h2 id="visits-introduction-title">{t("Would you like to invite us?")}</h2>
            <p className="visits-hub__lead">{t("We are always happy to meet new people.")}</p>
            <p className="visits-hub__introduction-text">{t("A school, a place to rest, a community project or a new idea: tell us how our paths could cross during the journey.")}</p>
            <a className="visits-hub__email-link" href={`mailto:${contactEmail}?subject=Go%20Donkey%20invitation`}>{t("Email us") + " "}<span aria-hidden="true">↗</span>
            </a>
          </div>
          <figure className="visits-hub__introduction-image">
            <img
              src={heroImage}
              alt={t("A winding road through the mountains of Vietnam")}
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
