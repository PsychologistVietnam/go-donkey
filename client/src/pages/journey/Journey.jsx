import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import JourneyMap from "../../components/map/JourneyMap";
import JourneyPlanner from "../../components/journey/JourneyPlanner";
import useJourneyPlanner from "../../components/journey/useJourneyPlanner";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import JourneyInquiryDialog from "./JourneyInquiryDialog";
import { fullPlannedRoute, plannedRouteBounds, planStart, totalPlannedRouteKm } from "./plannedRoute";
import "./Journey.css";
import schoolImage from "../../assets/images/visits/classroom-interaction.jpg";
import footstepsImage from "../../assets/images/walk/unexpected-journey.jpg";

const roadImage =
  "https://images.unsplash.com/photo-1745676540962-ed5b0f2514c2?auto=format&fit=crop&w=1600&q=80";
const communityImage =
  "https://images.pexels.com/photos/35315268/pexels-photo-35315268.jpeg?auto=compress&cs=tinysrgb&w=1600";
const plannedStepsPerDay = 1700;

const previewActivity = {
  label: "Planned route",
  icon: "fa-route",
  description: "Route preview",
};
function Journey() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const dialogRef = useRef(null);
  const planner = useJourneyPlanner();
  const { selectedDistanceKm, planDay, planPath, planLocation, planProgress, planDate } = planner;
  const plannedDistanceKm = Math.round(Math.min(selectedDistanceKm, totalPlannedRouteKm));
  const plannedSteps = planDay * plannedStepsPerDay;

  return (
    <article className="journey-page" aria-labelledby="journey-title">
      <header className="journey-page__hero editorial-split editorial-split--bleed">
        <div className="journey-page__hero-copy journey-page__reveal">
          <h1 id="journey-title">Our Journey</h1>
          <p className="journey-page__lead">
            3,450 kilometres. One donkey. Countless encounters. One meaningful mission.
          </p>
          <p className="journey-page__introduction">
            From southernmost to northernmost Vietnam, we plan to walk for mental
            health awareness, suicide prevention and human connection.
          </p>
          <nav className="journey-page__hero-links" aria-label="Explore The Journey">
            <a href="#journey-map-title">Map &amp; progress</a>
            <a href="#journey-road-life-title">Communities</a>
            <a href="#journey-follow-title">Follow along</a>
          </nav>
        </div>
        <div className="journey-page__hero-image">
          <img
            src={roadImage}
            alt="Houses lining a rural road in Mai Chau, Vietnam"
            fetchPriority="high"
          />
        </div>
      </header>

      <section className="journey-page__map-section" aria-labelledby="journey-map-title">
        <div className="journey-page__wrap">
          <div className="journey-page__map-heading journey-page__reveal">
            <h2 id="journey-map-title">From south to north.</h2>
            <p>Explore an illustrative route from Đất Mũi to Lũng Cú over 350 days.</p>
          </div>
          <div className="journey-page__map-layout journey-page__reveal">
            <div className="journey-page__map-column">
              <div className="journey-page__map-frame" role="group" aria-label={`Illustrative route through Vietnam, day ${planDay}`}>
                <JourneyMap
                  location={{ ...planLocation, country: "Vietnam", status: "planned", updatedAt: null }}
                  activity={previewActivity}
                  routeStart={planStart}
                  routePath={planPath}
                  fullRoutePath={fullPlannedRoute.path}
                  mapBounds={plannedRouteBounds}
                  scrollWheelZoom={false}
                  showLocationPopup={false}
                  height="100%"
                />
                <span className="journey-page__map-label">Planned route · Đất Mũi → Lũng Cú</span>
              </div>
            </div>
            <aside className="journey-page__progress" aria-labelledby="journey-progress-title">
              <div className="journey-page__progress-heading">
                <h3 id="journey-progress-title">Journey Overview</h3>
                <div className="journey-page__progress-ring" style={{ "--journey-progress": `${planProgress}%` }} aria-label={`${planProgress}% of illustrated route`}><strong>{planProgress}%</strong><span>of route</span></div>
              </div>
              <dl>
                <div>
                  <dt><i className="fa-solid fa-location-dot" aria-hidden="true" />Planned location</dt>
                  <dd>{planLocation.city}</dd>
                </div>
                <div>
                  <dt><i className="fa-regular fa-calendar" aria-hidden="true" />Planned date</dt>
                  <dd className="journey-page__plan-date">{planDate}</dd>
                </div>
                <div>
                  <dt><i className="fa-regular fa-calendar-days" aria-hidden="true" />Total duration</dt>
                  <dd>350 days</dd>
                </div>
                <div>
                  <dt><i className="fa-solid fa-route" aria-hidden="true" />Route shown</dt>
                  <dd>{Math.round(totalPlannedRouteKm).toLocaleString("en-GB")} km</dd>
                </div>
                <div>
                  <dt><i className="fa-solid fa-person-walking" aria-hidden="true" />Distance previewed</dt>
                  <dd>{plannedDistanceKm.toLocaleString("en-GB")} km</dd>
                </div>
                <div>
                  <dt><i className="fa-solid fa-shoe-prints" aria-hidden="true" />Steps previewed</dt>
                  <dd>{plannedSteps.toLocaleString("en-GB")}</dd>
                </div>
              </dl>
              <div className="journey-page__progress-note">
                <h4>Along the way</h4>
                <ul>
                  <li>Walk through villages and meet local communities.</li>
                  <li>Visit schools when invited and make space for conversations about mental health.</li>
                  <li>Share stories and moments from the road with permission.</li>
                </ul>
                <p>
                  Our route may change with the weather, road conditions and our donkey&apos;s needs.
                </p>
                <Link to={getLocalizedPath("visits", language)}>
                  Explore visits <span aria-hidden="true">→</span>
                </Link>
              </div>
            </aside>
          <JourneyPlanner id="journey-plan-day" planner={planner} />
          </div>
        </div>
      </section>

      <section className="journey-page__road-life" aria-labelledby="journey-road-life-title">
        <div className="journey-page__wrap">
          <div className="journey-page__community-intro journey-page__reveal">
            <div>
              <h2 id="journey-road-life-title">Connecting With Vietnam&apos;s Communities</h2>
            </div>
            <p>
              Across Vietnam, we hope to visit small rural villages and ethnic
              minority communities, meeting people and learning about daily life.
            </p>
          </div>
          <figure className="journey-page__road-life-image journey-page__reveal">
            <img
              src={communityImage}
              alt="A family walking together on a rural road in Vietnam"
              loading="lazy"
              decoding="async"
            />
          </figure>
          <div className="journey-page__community-bottom">
            <div className="journey-page__community-story journey-page__reveal">
              <h3>Listen, learn, connect.</h3>
              <p>
                We want to understand people&apos;s experiences and challenges. We
                travel to exchange stories and build connections, not to tell
                communities how they should live.
              </p>
              <p>
                Where appropriate, we hope to open conversations about mental health.
                Everyone deserves to be heard, wherever they live.
              </p>
            </div>
            <div className="journey-page__road-life-note journey-page__reveal">
              <h3>Where will we sleep?</h3>
              <p>
                We may stay in a guesthouse, camp or be welcomed by a family.
                Safe rest and shelter for our donkey come first. Local
                recommendations are welcome.
              </p>
              <button className="journey-page__button" type="button" onClick={() => dialogRef.current?.showModal()}>
                Offer a place to stay <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="journey-page__visit-teaser" aria-labelledby="journey-visit-teaser-title">
        <div className="journey-page__wrap journey-page__visit-teaser-inner journey-page__reveal">
          <div>
            <h2 id="journey-visit-teaser-title">Making space for mental health conversations at school.</h2>
            <p>
              We hope to visit schools along our route, especially in rural and
              underserved communities. Explore the presentation, planned visits
              and how your school can invite us.
            </p>
            <Link className="journey-page__button" to={getLocalizedPath("visits/school", language)}>
              Explore school visits <span aria-hidden="true">→</span>
            </Link>
          </div>
          <img className="journey-page__visit-image" src={schoolImage} alt="A teacher speaking with students in a Vietnamese classroom" loading="lazy" decoding="async" />
        </div>
      </section>

      <section className="journey-page__follow" aria-labelledby="journey-follow-title">
        <div className="journey-page__wrap journey-page__follow-inner">
          <div className="journey-page__reveal">
            <h2 id="journey-follow-title">Follow Our Footsteps</h2>
            <p>
              Throughout our journey, we will share our progress, stories,
              photographs, videos and experiences from the road on Facebook,
              Instagram and our other social media channels.
            </p>
            <div className="journey-page__follow-topics">
              <h3>What you can follow</h3>
              <ul className="journey-page__follow-list">
                <li>Our current location and journey progress.</li>
                <li>The distance we have travelled.</li>
                <li>Our upcoming destinations.</li>
                <li>The schools and communities we have visited.</li>
                <li>Daily adventures and unexpected challenges.</li>
                <li>Updates about our donkey.</li>
                <li>Our fundraising progress.</li>
                <li>Personal stories and meaningful encounters, shared with permission.</li>
              </ul>
            </div>
          </div>
          <div className="journey-page__follow-links journey-page__reveal">
            <Link to={getLocalizedPath("blog", language)}>Explore stories <span aria-hidden="true">↗</span></Link>
            <Link to={getLocalizedPath("walk-with-us", language)}>Walk with us <span aria-hidden="true">↗</span></Link>
            <img src={footstepsImage} alt="A walker and donkey following a path through rice fields" loading="lazy" decoding="async" />
          </div>
        </div>
        <div className="journey-page__wrap">
          <p className="journey-page__closing-quote journey-page__reveal">
            <span>Every kilometre has a story.</span>
            <span>Every encounter has the potential to make a difference.</span>
          </p>
        </div>
      </section>
      <JourneyInquiryDialog dialogRef={dialogRef} formType="host" />
    </article>
  );
}

export default Journey;
