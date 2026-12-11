import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import JourneyMap from "../../components/map/JourneyMap";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import JourneyInquiryDialog from "./JourneyInquiryDialog";
import { getPlanAtDay, planStart } from "./plannedRoute";
import useJourneyReveal from "./useJourneyReveal";
import "./Journey.css";

const roadImage =
  "https://images.pexels.com/photos/36799992/pexels-photo-36799992.jpeg?auto=compress&cs=tinysrgb&w=1800";
const communityImage =
  "https://images.pexels.com/photos/35315268/pexels-photo-35315268.jpeg?auto=compress&cs=tinysrgb&w=1600";
const vietnamBounds = [[8.3, 102.0], [23.6, 109.7]];
const plannedKmPerDay = 30;
const plannedStepsPerDay = 1700;

function getPlanDate(day) {
  const date = new Date(Date.UTC(2027, 8, 4 + day));
  const datePart = String(date.getUTCDate()).padStart(2, "0");
  const monthPart = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${datePart}/${monthPart}/${date.getUTCFullYear()}`;
}
const previewActivity = {
  label: "Planned route",
  icon: "fa-route",
  description: "Route preview",
};
function Journey() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const pageRef = useJourneyReveal();
  const dialogRef = useRef(null);
  const [planDay, setPlanDay] = useState(0);
  const { path: planPath, location: planLocation } = getPlanAtDay(planDay);
  const plannedDistanceKm = planDay * plannedKmPerDay;
  const plannedSteps = planDay * plannedStepsPerDay;

  return (
    <article ref={pageRef} className="journey-page" aria-labelledby="journey-title">
      <header className="journey-page__hero">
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
            <a href="#journey-route">The route</a>
            <a href="#journey-map-title">Map &amp; progress</a>
            <a href="#journey-road-life-title">Communities</a>
            <a href="#journey-follow-title">Follow along</a>
          </nav>
        </div>
        <div className="journey-page__hero-image">
          <img
            src={roadImage}
            alt="A winding road through green mountains in Vietnam"
            fetchPriority="high"
          />
        </div>
      </header>

      <section
        className="journey-page__route"
        id="journey-route"
        aria-labelledby="journey-route-title"
      >
        <div className="journey-page__wrap journey-page__route-inner">
          <div className="journey-page__route-copy journey-page__reveal">
            <h2 id="journey-route-title">A direction, not a fixed route.</h2>
            <p>
              We plan to zigzag through countryside, mountains and remote
              villages, avoiding major cities where possible. Weather, school
              visits, road safety and our donkey’s well-being will shape each day.
            </p>
          </div>
          <dl className="journey-page__facts journey-page__reveal">
            <div><dt>Starting point</dt><dd>Southernmost Vietnam</dd></div>
            <div><dt>Destination</dt><dd>Northernmost Vietnam</dd></div>
            <div><dt>Estimated distance</dt><dd>3,450 km</dd></div>
            <div><dt>Travelling by</dt><dd>Our feet and one donkey</dd></div>
          </dl>
        </div>
      </section>

      <section className="journey-page__map-section" aria-labelledby="journey-map-title">
        <div className="journey-page__wrap">
          <div className="journey-page__map-heading journey-page__reveal">
            <h2 id="journey-map-title">From south to north.</h2>
            <p>Explore an illustrative route from Đất Mũi to Lũng Cú over 350 days.</p>
          </div>
          <div className="journey-page__map-layout journey-page__reveal">
            <div className="journey-page__map-frame" role="group" aria-label={`Illustrative route through Vietnam, day ${planDay}`}>
              <JourneyMap
                location={{ ...planLocation, country: "Vietnam", status: "planned", updatedAt: null }}
                activity={previewActivity}
                routeStart={planStart}
                routePath={planPath}
                mapBounds={vietnamBounds}
                followLocationZoom={8}
                scrollWheelZoom={false}
                showLocationPopup={false}
                height="100%"
              />
              <span className="journey-page__map-label">Planned route · Đất Mũi → Lũng Cú</span>
              <div className="journey-page__map-slider-wrap">
                <input
                  className="journey-page__map-slider"
                  id="journey-plan-day"
                  type="range"
                  min="0"
                  max="350"
                  value={planDay}
                  style={{ "--journey-slider-progress": `${(planDay / 350) * 100}%` }}
                  onChange={(event) => setPlanDay(Number(event.target.value))}
                  aria-label="Planned walking days"
                  aria-valuetext={`${planDay} days, ${getPlanDate(planDay)}`}
                />
              </div>
            </div>
            <aside className="journey-page__progress" aria-labelledby="journey-progress-title">
              <h3 id="journey-progress-title">Our Plan</h3>
              <dl>
                <div>
                  <dt>Days walked</dt>
                  <dd>{planDay}</dd>
                </div>
                <div>
                  <dt>Planned date</dt>
                  <dd className="journey-page__plan-date">{getPlanDate(planDay)}</dd>
                </div>
                <div>
                  <dt>Steps walked</dt>
                  <dd>{plannedSteps.toLocaleString("en-GB")}</dd>
                </div>
                <div>
                  <dt>Distance walked</dt>
                  <dd>{plannedDistanceKm.toLocaleString("en-GB")} km</dd>
                </div>
              </dl>
              <div className="journey-page__progress-note">
                <h4>The journey ahead</h4>
                <p>
                  This is our starting plan. The route and timing may change as we
                  respond to the weather, road conditions and our donkey&apos;s needs.
                </p>
                <p>
                  Along the way, we hope to visit schools and make space for
                  conversations about mental health.
                </p>
                <Link to={getLocalizedPath("visits", language)}>
                  Explore visits <span aria-hidden="true">→</span>
                </Link>
              </div>
            </aside>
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
            <p className="journey-page__visit-teaser-label">School visits</p>
            <h2 id="journey-visit-teaser-title">Making space for mental health conversations at school.</h2>
          </div>
          <div>
            <p>
              We hope to visit schools along our route, especially in rural and
              underserved communities. Explore the presentation, planned visits
              and how your school can invite us.
            </p>
            <Link className="journey-page__button" to={getLocalizedPath("visits/school", language)}>
              Explore school visits <span aria-hidden="true">→</span>
            </Link>
          </div>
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
