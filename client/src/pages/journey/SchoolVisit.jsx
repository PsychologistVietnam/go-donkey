import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import schoolCampusImage from "../../assets/images/visits/school-campus.webp";
import classroomInteractionImage from "../../assets/images/visits/classroom-interaction.jpg";
import classroomSpaceImage from "../../assets/images/visits/classroom-space-optimized.jpg";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import JourneyInquiryDialog from "./JourneyInquiryDialog";
import useJourneyReveal from "./useJourneyReveal";
import "./Journey.css";
import "./Visits.css";

function SchoolVisit() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const pageRef = useJourneyReveal();
  const dialogRef = useRef(null);

  return (
    <article ref={pageRef} className="journey-page visits-page school-visit-page" aria-labelledby="visits-title">
      <header className="journey-page__hero visits-page__hero editorial-split editorial-split--bleed">
        <div className="journey-page__hero-copy visits-page__hero-copy">
          <Link className="visits-page__breadcrumb" to={getLocalizedPath("visits", language)}>← All visits</Link>
          <p className="visits-page__eyebrow">Schools along the route</p>
          <h1 id="visits-title">School visits</h1>
          <p className="journey-page__lead">
            Meaningful conversations, one school at a time.
          </p>
          <p className="journey-page__introduction">
            Along our route through Vietnam, we hope to visit schools and make
            space for young people to talk about mental well-being.
          </p>
          <div className="visits-page__email">
            <span>Invite your school or ask us a question</span>
            <a href="mailto:godonkey@gmail.com?subject=School%20visit%20enquiry">
              godonkey@gmail.com <span aria-hidden="true">↗</span>
            </a>
          </div>
          <nav className="visits-page__page-links" aria-label="Explore visits">
            <a href="#journey-schools-title">Our programme</a>
            <a href="#journey-invite-title">Invite us</a>
            <a href="#journey-visits-title">Planned &amp; visited</a>
          </nav>
        </div>
        <div className="journey-page__hero-image visits-page__hero-image">
          <img
            src={schoolCampusImage}
            alt="School entrance in a green, tree-lined Vietnamese setting"
            fetchPriority="high"
          />
        </div>
      </header>
      <section className="journey-page__schools journey-page__wrap" aria-labelledby="journey-schools-title">
        <div className="journey-page__school-feature journey-page__reveal editorial-split">
          <figure className="journey-page__school-feature-photo">
            <img
              src={classroomInteractionImage}
              alt="A teacher in a traditional Vietnamese áo dài teaches uniformed students in a classroom"
              loading="lazy"
              decoding="async"
            />
          </figure>
          <div className="journey-page__school-feature-copy">
            <p className="visits-page__section-label">Our journey</p>
            <h2 id="journey-schools-title">Invite Us to Your School</h2>
            <p className="journey-page__school-feature-intro">
              Are you a school principal, teacher, school counsellor or educational
              representative? Would you like us to visit your school and organise a
              mental health awareness presentation for your students? We would be
              delighted to hear from you.
            </p>
            <ul className="journey-page__school-feature-highlights">
              <li>
                <i className="fa-solid fa-people-group" aria-hidden="true" />
                <span>Mental health awareness</span>
              </li>
              <li>
                <i className="fa-solid fa-heart" aria-hidden="true" />
                <span>Open and supportive conversations</span>
              </li>
              <li>
                <i className="fa-solid fa-seedling" aria-hidden="true" />
                <span>For students in rural and underserved areas</span>
              </li>
            </ul>
            <p className="journey-page__school-feature-availability">
              Presentations are free. As we travel on foot with a donkey, visits and
              dates depend on our route, weather and our donkey&apos;s well-being. We
              cannot guarantee every invitation.
            </p>
            <button
              className="journey-page__button"
              type="button"
              onClick={() => dialogRef.current?.showModal()}
            >
              Invite us to your school <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
        <section
          className="journey-page__topics journey-page__reveal"
          aria-labelledby="journey-presentation-topics-title"
        >
          <h3 id="journey-presentation-topics-title">Possible presentation topics</h3>
          <ul>
            <li>Understanding mental health and emotional well-being.</li>
            <li>Recognising signs of emotional distress.</li>
            <li>Managing stress and academic pressure.</li>
            <li>Building resilience and self-confidence.</li>
            <li>Dealing with loneliness and social isolation.</li>
            <li>Understanding the importance of healthy relationships.</li>
            <li>Supporting friends who are experiencing emotional difficulties.</li>
            <li>Suicide prevention and recognising when professional support is needed.</li>
            <li>Overcoming the stigma surrounding mental health.</li>
            <li>Knowing where and how to ask for help.</li>
          </ul>
        </section>
      </section>

      <section className="journey-page__school-invite-section" aria-labelledby="journey-invite-title">
        <div className="journey-page__wrap">
          <div className="journey-page__school-invite journey-page__reveal editorial-split">
            <figure className="journey-page__school-invite-photo">
              <img
                src={classroomSpaceImage}
                alt="Yellow school buildings and a courtyard at a Vietnamese school"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="journey-page__school-invite-copy">
              <h2 id="journey-invite-title">Invite Us to Your School</h2>
              <p>
                Are you a school principal, teacher, school counsellor or educational
                representative? Would you like us to visit your school and organise
                a mental health awareness presentation for your students? We would
                be delighted to hear from you.
              </p>
              <p className="journey-page__availability">
                Presentations are free. As we travel on foot with a donkey, visits
                and dates depend on our route, weather and our donkey&apos;s well-being.
                We cannot guarantee every invitation.
              </p>
              <button className="journey-page__button" type="button" onClick={() => dialogRef.current?.showModal()}>
                Invite us to your school <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="journey-page__school-visits" aria-labelledby="journey-visits-title">
        <div className="journey-page__wrap">
          <header className="journey-page__visits-heading journey-page__reveal">
            <p className="visits-page__section-label">Along our route</p>
            <h2 id="journey-visits-title">Schools on our journey</h2>
            <p className="visits-page__status-intro">See which school visits are being planned and which have taken place.</p>
          </header>
          <div className="journey-page__school-statuses journey-page__reveal">
            <section aria-labelledby="upcoming-schools-title">
              <h3 id="upcoming-schools-title">Planning to Visit</h3>
              <p className="journey-page__empty-state">
                No visits confirmed yet. Upcoming schools will appear here as plans take shape.
              </p>
            </section>
            <section aria-labelledby="visited-schools-title">
              <h3 id="visited-schools-title">Have Visited</h3>
              <p className="journey-page__empty-state">
                No visits published yet. Stories and communities will appear here after each visit.
              </p>
            </section>
          </div>
        </div>
      </section>
      <JourneyInquiryDialog dialogRef={dialogRef} formType="school" />
    </article>
  );
}

export default SchoolVisit;
