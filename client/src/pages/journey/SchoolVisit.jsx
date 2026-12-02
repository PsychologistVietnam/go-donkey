import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import classroomDiscussionImage from "../../assets/images/visits/classroom-discussion.jpg";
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
      <header className="journey-page__hero visits-page__hero">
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
            <a href="#journey-visits-title">Planned &amp; visited</a>
            <a href="#journey-schools-title">Our programme</a>
            <a href="#journey-invite-title">Invite us</a>
          </nav>
        </div>
        <div className="journey-page__hero-image visits-page__hero-image">
          <img
            src={classroomDiscussionImage}
            alt="Teacher leading a lesson in a Vietnamese classroom"
            fetchPriority="high"
          />
        </div>
      </header>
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
      <section className="journey-page__schools journey-page__wrap" aria-labelledby="journey-schools-title">
        <header className="journey-page__schools-heading journey-page__reveal">
          <div className="journey-page__schools-intro">
            <p className="visits-page__section-label">Why we visit</p>
            <h2 id="journey-schools-title">Visiting Schools</h2>
          </div>
          <div className="visits-page__schools-story">
            <p>
              One of the most important parts of our journey is visiting schools
              throughout Vietnam. Mental health education should not be limited
              to international schools, private institutions or major cities.
              Students in rural and remote areas deserve access to meaningful
              conversations about mental well-being too.
            </p>
            <p>
              Throughout our expedition, we aim to visit as many schools as reasonably
              possible, with a particular interest in schools located in rural and
              underserved communities.
            </p>
          </div>
        </header>
        <figure className="visits-page__classroom-photo journey-page__reveal">
          <img
            src={classroomInteractionImage}
            alt="Teacher talking with students during a classroom activity in Ho Chi Minh City"
            loading="lazy"
            decoding="async"
          />
        </figure>
        <div className="journey-page__school-content">
          <div className="journey-page__school-block journey-page__reveal">
            <h3>What We Offer</h3>
            <dl className="journey-page__presentation-facts">
              <div><dt>Cost</dt><dd>Free</dd></div>
              <div><dt>Length</dt><dd>About 1 hour</dd></div>
              <div><dt>For</dt><dd>Year 10+</dd></div>
            </dl>
            <p>
              Each presentation is adapted to the age, language and needs of the students.
            </p>
            <p>
              Our presentations aim to be approachable, interactive and relevant
              to the everyday lives of young people.
            </p>
          </div>
          <div className="journey-page__school-block journey-page__support-block journey-page__reveal">
            <h3>Individual Student Support</h3>
            <p>
              Where circumstances, time and professional requirements allow,
              Dr. Merijn (Educational Psychologist) may offer individual supportive
              conversations, coordinated with the school.
            </p>
            <div className="journey-page__support-guidance">
              <h4>Consent and safeguarding</h4>
              <p>
                These conversations will be conducted with appropriate consent,
                safeguarding and confidentiality procedures. They are not intended
                to replace ongoing psychological treatment, formal assessments or
                local professional mental health services. Where necessary, we will
                encourage appropriate follow-up support.
              </p>
            </div>
          </div>
        </div>
        <div className="journey-page__topics journey-page__reveal">
          <h3>Possible presentation topics</h3>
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
        </div>
      </section>

      <section className="journey-page__school-invite-section" aria-labelledby="journey-invite-title">
        <div className="journey-page__wrap">
          <div className="journey-page__school-invite journey-page__reveal">
            <figure className="journey-page__school-invite-photo">
              <img
                src={classroomSpaceImage}
                alt="Sunlit classroom with wooden desks and chairs in Hồ Chí Minh City, Vietnam"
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
      <JourneyInquiryDialog dialogRef={dialogRef} formType="school" />
    </article>
  );
}

export default SchoolVisit;
