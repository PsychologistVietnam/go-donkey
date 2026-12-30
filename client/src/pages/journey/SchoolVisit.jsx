import { useSiteCopy } from "../../routing/useSiteCopy";
import { useRef } from "react";
import TrailDivider from "../../components/TrailDivider";
import schoolCampusImage from "../../assets/images/visits/school-campus.webp";
import classroomInteractionImage from "../../assets/images/visits/classroom-interaction.jpg";
import classroomSpaceImage from "../../assets/images/visits/classroom-space-optimized.jpg";
import { contactEmail } from "../../data/contact";
import JourneyInquiryDialog from "./JourneyInquiryDialog";
import useJourneyReveal from "./useJourneyReveal";
import "../../components/hero/PageHero.css";
import "./Journey.css";
import "./Visits.css";

function SchoolVisit() {
  const t = useSiteCopy();
  const pageRef = useJourneyReveal();
  const dialogRef = useRef(null);

  return (
    <article ref={pageRef} className="journey-page visits-page school-visit-page" aria-labelledby="visits-title">
      <header className="page-hero visits-page__hero editorial-split editorial-split--bleed">
        <div className="page-hero__copy visits-page__hero-copy">
          <h1 id="visits-title">{t("School visits")}</h1>
          <p className="page-hero__lead">{t("Meaningful conversations, one school at a time.")}</p>
          <p className="page-hero__introduction">{t("Along our route through Vietnam, we hope to visit schools and make space for young people to talk about mental well-being.")}</p>
          <div className="visits-page__email">
            <span>{t("Invite us or ask a question")}</span>
            <a href={`mailto:${contactEmail}?subject=School%20visit%20enquiry`}>
              {contactEmail} <span aria-hidden="true">↗</span>
            </a>
          </div>
          <nav className="visits-page__page-links" aria-label={t("Explore visits")}>
            <a href="#journey-invite-title">{t("Invite us")}</a>
            <a href="#journey-presentation-topics-title">{t("Our programme")}</a>
            <a href="#journey-visits-title">{t("Planned & visited")}</a>
          </nav>
        </div>
        <div className="page-hero__image visits-page__hero-image">
          <img
            src={schoolCampusImage}
            alt={t("School entrance in a green, tree-lined Vietnamese setting")}
            fetchPriority="high"
          />
        </div>
      </header>
      <TrailDivider />
      <section className="journey-page__schools journey-page__wrap" aria-labelledby="journey-schools-title">
        <div id="journey-invite-title" className="journey-page__school-feature journey-page__reveal editorial-split">
          <figure className="journey-page__school-feature-photo">
            <img
              src={classroomInteractionImage}
              alt={t("A teacher in a traditional Vietnamese áo dài teaches uniformed students in a classroom")}
              loading="lazy"
              decoding="async"
            />
          </figure>
          <div className="journey-page__school-feature-copy">
            <h2 id="journey-schools-title">{t("Invite Us to Your School")}</h2>
            <p className="journey-page__school-feature-intro">{t("Are you a school principal, teacher, school counsellor or educational representative? Would you like us to visit your school and organise a mental health awareness presentation for your students? We would be delighted to hear from you.")}</p>
            <ul className="journey-page__school-feature-highlights">
              <li>
                <i className="fa-solid fa-people-group" aria-hidden="true" />
                <span>{t("Mental health awareness")}</span>
              </li>
              <li>
                <i className="fa-regular fa-comments" aria-hidden="true" />
                <span>{t("Open and supportive conversations")}</span>
              </li>
              <li>
                <i className="fa-solid fa-seedling" aria-hidden="true" />
                <span>{t("For students in rural and underserved areas")}</span>
              </li>
            </ul>
            <p className="journey-page__school-feature-availability">{t("Presentations are free. As we travel on foot with a donkey, visits and dates depend on our route, weather and our donkey's well-being. We cannot guarantee every invitation.")}</p>
            <button
              className="journey-page__button"
              type="button"
              onClick={() => dialogRef.current?.showModal()}
            >{t("Invite us to your school") + " "}<span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
        <section
          className="journey-page__topics journey-page__reveal editorial-split"
          aria-labelledby="journey-presentation-topics-title"
        >
          <div>
            <h3 id="journey-presentation-topics-title">{t("Possible presentation topics")}</h3>
            <ul>
              <li>{t("Understanding mental health and emotional well-being.")}</li>
              <li>{t("Managing stress and academic pressure.")}</li>
              <li>{t("Dealing with loneliness and social isolation.")}</li>
              <li>{t("Supporting friends who are experiencing emotional difficulties.")}</li>
              <li>{t("Overcoming the stigma surrounding mental health.")}</li>
              <li>{t("Recognising signs of emotional distress.")}</li>
              <li>{t("Building resilience and self-confidence.")}</li>
              <li>{t("Understanding the importance of healthy relationships.")}</li>
              <li>{t("Suicide prevention and recognising when professional support is needed.")}</li>
              <li>{t("Knowing where and how to ask for help.")}</li>
            </ul>
          </div>
          <figure className="journey-page__topics-photo">
            <img
              src={classroomSpaceImage}
              alt={t("Yellow school buildings and a courtyard at a Vietnamese school")}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </section>
      </section>
      <section className="journey-page__school-visits" aria-labelledby="journey-visits-title">
        <div className="journey-page__wrap">
          <header className="journey-page__visits-heading journey-page__reveal">
            <h2 id="journey-visits-title">{t("Schools on our journey")}</h2>
            <p className="visits-page__status-intro">{t("See which school visits are being planned and which have taken place.")}</p>
          </header>
          <div className="journey-page__school-statuses journey-page__reveal">
            <section aria-labelledby="upcoming-schools-title">
              <h3 id="upcoming-schools-title">{t("Planning to Visit")}</h3>
              <p className="journey-page__empty-state">{t("No visits confirmed yet. Upcoming schools will appear here as plans take shape.")}</p>
            </section>
            <section aria-labelledby="visited-schools-title">
              <h3 id="visited-schools-title">{t("Have Visited")}</h3>
              <p className="journey-page__empty-state">{t("No visits published yet. Stories and communities will appear here after each visit.")}</p>
            </section>
          </div>
        </div>
      </section>
      <JourneyInquiryDialog dialogRef={dialogRef} formType="school" />
    </article>
  );
}

export default SchoolVisit;
