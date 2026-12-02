import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import JourneyMap from "../../components/map/JourneyMap";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import JourneyInquiryDialog from "./JourneyInquiryDialog";
import useJourneyReveal from "./useJourneyReveal";
import "./Journey.css";

const roadImage =
  "https://images.pexels.com/photos/36799992/pexels-photo-36799992.jpeg?auto=compress&cs=tinysrgb&w=1800";
const communityImage =
  "https://images.pexels.com/photos/35315268/pexels-photo-35315268.jpeg?auto=compress&cs=tinysrgb&w=1600";
const previewRouteStart = { city: "Cà Mau", position: [9.176944, 105.15] };
// Approximate QL1 / QL20 corridor for the UI, not a recorded walking route.
const previewRoutePath = [
  [9.176944, 105.15],
  [9.25, 105.42],
  [9.285, 105.724],
  [9.47, 105.88],
  [9.6, 105.97],
  [9.78, 105.72],
  [10.03, 105.78],
  [10.25, 105.97],
  [10.36, 106.36],
  [10.53, 106.4],
  [10.82, 106.62],
  [10.87, 106.75],
  [10.95, 106.84],
  [10.94, 107.16],
  [11.2, 107.35],
  [11.45, 107.57],
  [11.55, 107.81],
  [11.59, 108.06],
  [11.74, 108.37],
  [11.9404, 108.4583],
];
const previewLocation = {
  city: "Da Lat",
  country: "Vietnam",
  position: [11.9404, 108.4583],
  status: "planned",
  updatedAt: null,
};
const previewActivity = {
  label: "Planned route",
  icon: "fa-route",
  description: "Route preview",
};
const journeyProgress = { steps: null, distanceKm: null, daysWalked: null };

function Journey() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const pageRef = useJourneyReveal();
  const dialogRef = useRef(null);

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
            <p>Route preview: Cà Mau to Đà Lạt. The full journey continues north.</p>
          </div>
          <div className="journey-page__map-layout journey-page__reveal">
            <div className="journey-page__map-frame" role="group" aria-label="Illustrative map from Cà Mau to Đà Lạt">
              <JourneyMap
                location={previewLocation}
                activity={previewActivity}
                routeStart={previewRouteStart}
                routePath={previewRoutePath}
                scrollWheelZoom={false}
                showLocationPopup={false}
                height="100%"
              />
              <span className="journey-page__map-label">Route preview · Cà Mau → Đà Lạt</span>
            </div>
            <aside className="journey-page__progress" aria-labelledby="journey-progress-title">
              <h3 id="journey-progress-title">Journey progress</h3>
              <dl>
                <div>
                  <dt>Steps walked</dt>
                  <dd>{journeyProgress.steps?.toLocaleString("en-GB") ?? "—"}</dd>
                </div>
                <div>
                  <dt>Distance walked</dt>
                  <dd>{journeyProgress.distanceKm != null ? `${journeyProgress.distanceKm.toLocaleString("en-GB")} km` : "—"}</dd>
                </div>
                <div>
                  <dt>Days walked</dt>
                  <dd>{journeyProgress.daysWalked?.toLocaleString("en-GB") ?? "—"}</dd>
                </div>
              </dl>
              <p className="journey-page__progress-note">Progress figures will appear when journey updates begin.</p>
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
