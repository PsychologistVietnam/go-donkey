import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import donkeyImage from "../../assets/images/donkey/donkey-optimized.jpg";
import grazingImage from "../../assets/images/donkey/grazing.jpg";
import cartImage from "../../assets/images/donkey/cart-optimized.jpg";
import mountainRoadImage from "../../assets/images/donkey/mountain-road-optimized.jpg";
import dalatLandscapeImage from "../../assets/images/donkey/dalat-landscape.jpg";
import donkeyRestImage from "../../assets/images/donkey/donkey-rest.png";
import restingImage from "../../assets/images/donkey/resting.jpg";
import countrysideImage from "../../assets/images/contact/vietnam-countryside-optimized.jpg";
import communityImage from "../../assets/images/visits/community-gathering.webp";
import dogCardImage from "../../assets/images/team/jean-louis-card.webp";
import catCardImage from "../../assets/images/team/em-oi-main.png";
import { getLocalizedPath } from "../../routing/paths";
import { teamMembers } from "./teamMembers";
import "./Donkey.css";

const mobileTeamMembers = [...teamMembers].sort((first, second) => first.mobileOrder - second.mobileOrder);

const pageLinks = [
  { label: "Meet the team", target: "team-members" },
  { label: "Their stories", target: "animal-stories" },
  { label: "Meet Go", target: "story-go" },
  { label: "Animal welfare", target: "donkey-welfare-title" },
  { label: "Our promise", target: "donkey-promise-title" },
];

const scrollMotionQuery = "(min-width: 601px) and (prefers-reduced-motion: no-preference)";

const animalStories = [
  {
    id: "story-go",
    name: "Go",
    label: "At the heart of the journey",
    image: donkeyImage,
    imageAlt: "Dark-coloured donkey in a mountain landscape",
    lead: ["More than a travelling companion.", "A member of our team."],
    paragraphs: [
      "At the heart of our adventure is a very special four-legged companion. Go comes from the Puppy Farm in Đà Lạt, Vietnam. She is a dark-coloured female donkey who is accustomed to being around people and interacting with visitors.",
      "She will be joining us on our approximately 3,450-kilometre journey through Vietnam, from the southernmost part of the country to the far north.",
      "Go gives this journey its name, but she will never have to keep pace with a schedule. Her comfort, food, rest and safety come before every distance target.",
      "Every day on the road will be shaped around what she needs. If Go needs a break, the whole team takes one with her.",
    ],
  },
  {
    id: "story-jean-louis",
    name: "Jean-Louis",
    label: "The curious companion",
    image: dogCardImage,
    imageAlt: "Jean-Louis standing on a leafy path",
    paragraphs: [
      "Jean-Louis brings a curious nose and a gentle sense of adventure to the team. He reminds us to slow down, notice what is around us and enjoy the company along the way.",
      "As the journey takes shape, he is part of the everyday moments that make it more than a route on a map: a pause in the shade, a new place to explore and another day spent together.",
    ],
  },
  {
    id: "story-em-oi",
    name: "Em Oi",
    label: "A chance meeting in Đà Nẵng",
    image: catCardImage,
    imageAlt: "Em Oi sitting by a window",
    paragraphs: [
      "Trâm and Merijn stopped at a roadside eatery in Đà Nẵng. There, an orange cat appeared and turned an ordinary meal into a meeting they would remember.",
      "That small encounter became part of the Go Donkey story. From that first hello to today, Em Oi brings warmth and a little playful curiosity to the family behind the journey.",
    ],
  },
];

const teamFacts = [
  { key: "name", label: "Name", icon: "fa-user" },
  { key: "age", label: "Age", icon: "fa-calendar-days" },
  { key: "weight", label: "Weight", icon: "fa-weight-hanging" },
  { key: "origin", label: "Origin", icon: "fa-location-dot" },
];

const welfareNeeds = [
  "Food suited to each animal and fresh, clean water.",
  "Regular breaks, shade and protection from extreme weather.",
  "Safe, comfortable places to rest and spend the night.",
  "Health checks and veterinary care whenever needed.",
  "Hoof and harness care for Go, with time to graze freely.",
  "Paw checks and a comfortable walking pace for Jean-Louis.",
  "A quiet, secure space and familiar routine for Em Oi.",
  "Time for each animal to rest and behave naturally.",
];

const cartFeatures = [
  ["Lightweight construction", "To minimise the physical effort required from our donkey.", "fa-feather"],
  ["Suspension system", "To absorb shocks and reduce the impact of uneven roads.", "fa-sliders"],
  ["Braking system", "To improve control and safety, particularly when travelling downhill.", "fa-circle-stop"],
  ["Electrical lighting", "To improve visibility and safety on the road.", "fa-lightbulb"],
  ["Specially fitted harness", "Designed to distribute pulling forces appropriately and minimise pressure and friction.", "fa-horse-head"],
  ["Balanced weight distribution", "To reduce unnecessary strain on our donkey.", "fa-scale-balanced"],
  ["Supporting legs", "Allowing the cart to stand independently when disconnected from our donkey.", "fa-arrows-to-circle"],
  ["Protective wheel structure", "To improve safety around the moving wheels.", "fa-gear"],
  ["Weather-resistant storage", "To protect our equipment, supplies and personal belongings.", "fa-box-archive"],
];

function AnimalStories() {
  const timelineRef = useRef(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline || !("IntersectionObserver" in window)) return;

    const motion = window.matchMedia(scrollMotionQuery);
    const panels = [...timeline.querySelectorAll(".donkey-page__story")];
    let observer;
    let frame = 0;
    const updateProgress = () => {
      if (!motion.matches || frame) return;
      frame = window.requestAnimationFrame(() => {
        const bounds = timeline.getBoundingClientRect();
        if (bounds.bottom < 0 || bounds.top > window.innerHeight) {
          frame = 0;
          return;
        }

        const progress = (window.innerHeight * 0.55 - bounds.top) / (bounds.height + window.innerHeight * 0.4);
        const focusLine = window.innerHeight * 0.42;
        let activePanel = panels[0];
        let closestDistance = Infinity;
        panels.forEach((panel) => {
          const marker = panel.querySelector(".donkey-page__story-marker").getBoundingClientRect();
          const distance = Math.abs(marker.top + marker.height / 2 - focusLine);
          if (distance < closestDistance) {
            closestDistance = distance;
            activePanel = panel;
          }
        });

        timeline.style.setProperty("--story-progress", `${Math.max(0, Math.min(1, progress)) * 100}%`);
        panels.forEach((panel) => panel.classList.toggle("is-active", panel === activePanel));
        frame = 0;
      });
    };

    const stopMotion = () => {
      observer?.disconnect();
      observer = undefined;
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      timeline.style.removeProperty("--story-progress");
      panels.forEach((panel) => panel.classList.remove("is-active"));
    };

    const syncMotion = () => {
      stopMotion();
      if (!motion.matches) return;

      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      }, { rootMargin: "-15% 0px -35% 0px", threshold: 0.1 });
      panels.forEach((panel) => observer.observe(panel));
      window.addEventListener("scroll", updateProgress, { passive: true });
      window.addEventListener("resize", updateProgress);
      updateProgress();
    };

    motion.addEventListener("change", syncMotion);
    syncMotion();

    return () => {
      motion.removeEventListener("change", syncMotion);
      stopMotion();
    };
  }, []);

  return (
    <section className="donkey-page__stories" id="animal-stories" aria-labelledby="animal-stories-title">
      <div className="donkey-page__wrap">
        <div className="donkey-page__stories-heading" data-scroll-reveal>
          <h2 id="animal-stories-title">Three companions, one journey</h2>
          <p>Meet the animals who give the Go Donkey story its heart.</p>
        </div>
        <div className="donkey-page__stories-layout" ref={timelineRef}>
          <div className="donkey-page__story-panels">
            {animalStories.map(({ id, name, label, image, imageAlt, lead, paragraphs }, index) => (
              <article className="donkey-page__story" id={id} key={id} aria-labelledby={`${id}-title`}>
                <span className="donkey-page__story-marker" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div className="donkey-page__story-copy">
                  <p className="donkey-page__story-label">{label}</p>
                  <h3 id={`${id}-title`}>{name}</h3>
                  {lead && (
                    <p className="donkey-page__story-lead">
                      {lead.map((line) => <span key={line}>{line}</span>)}
                    </p>
                  )}
                  {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
                <div className="donkey-page__story-media">
                  <img src={image} alt={imageAlt} loading="lazy" decoding="async" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Donkey() {
  const { locale } = useParams();
  const pageRef = useRef(null);
  const [isPhone, setIsPhone] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 600px)").matches);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 600px)");
    const updateOrder = () => setIsPhone(phone.matches);
    phone.addEventListener("change", updateOrder);
    return () => phone.removeEventListener("change", updateOrder);
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    if (!page || !("IntersectionObserver" in window)) return;

    const motion = window.matchMedia(scrollMotionQuery);
    const targets = page.querySelectorAll("[data-scroll-reveal]");
    let observer;
    const syncMotion = () => {
      observer?.disconnect();
      if (!motion.matches) {
        page.classList.remove("has-scroll-motion");
        return;
      }

      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });

      page.classList.add("has-scroll-motion");
      targets.forEach((target) => {
        if (!target.classList.contains("is-revealed")) observer.observe(target);
      });
    };

    motion.addEventListener("change", syncMotion);
    syncMotion();

    return () => {
      motion.removeEventListener("change", syncMotion);
      observer?.disconnect();
      page.classList.remove("has-scroll-motion");
    };
  }, []);

  return (
    <article className="donkey-page" aria-labelledby="who-are-we-title" ref={pageRef}>
      <section className="donkey-page__team" aria-labelledby="who-are-we-title">
        <div className="donkey-page__team-inner">
          <svg
            className="donkey-page__team-mark"
            viewBox="0 0 180 42"
            aria-hidden="true"
          >
            <path d="M2 32h34m108 0h34" stroke="#6b984d" strokeWidth="3" strokeLinecap="round" />
            <path d="m51 35 21-18 10 8L99 5l30 30m-47-10 7-7 8 9" fill="none" stroke="#284e32" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h1 id="who-are-we-title" data-scroll-reveal>Our Donkey</h1>
          <p className="donkey-page__team-lead" data-scroll-reveal>
            Meet Go and the companions sharing this journey across Vietnam.
          </p>
          <nav className="donkey-page__page-links" aria-label="Explore this page" data-scroll-reveal>
            {pageLinks.map(({ label, target }) => (
              <a href={`#${target}`} key={target}>{label}</a>
            ))}
          </nav>

          <ul className="donkey-page__team-grid" id="team-members">
            {(isPhone ? mobileTeamMembers : teamMembers).map((member) => (
              <li className="donkey-page__team-card" key={member.name}>
                <Link to={getLocalizedPath(`who-are-we/${member.slug}`, locale)} aria-label={`Read ${member.name}'s profile`}>
                  <div className="donkey-page__team-photo-frame">
                    <img
                      className={`donkey-page__team-photo${member.zoomPortrait ? " donkey-page__team-photo--zoomed" : ""}`}
                      src={member.image}
                      alt={member.imageAlt ?? `Portrait of ${member.name}`}
                      style={member.imagePosition ? { objectPosition: member.imagePosition } : undefined}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <dl className="donkey-page__team-facts">
                    {teamFacts.map(({ key, label, icon }) => (
                      <div className="donkey-page__team-fact" key={key}>
                        <dt>
                          <i className={`fa-solid ${icon}`} aria-hidden="true" />
                          <span>{label}:</span>
                        </dt>
                        <dd>{member[key]}</dd>
                      </div>
                    ))}
                  </dl>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AnimalStories />

      <div className="donkey-page__principle" data-scroll-reveal>
        <p>However, there is one principle that stands above everything else:</p>
        <strong>Their well-being is more important than completing our journey.</strong>
      </div>

      <figure className="donkey-page__landscape-divider" data-scroll-reveal>
        <img src={countrysideImage} alt="The Vietnamese countryside along the journey" loading="lazy" decoding="async" />
      </figure>

      <section className="donkey-page__section donkey-page__wrap editorial-split" aria-labelledby="donkey-welfare-title">
        <div className="donkey-page__section-heading" data-scroll-reveal>
          <h2 id="donkey-welfare-title">Animal Welfare Comes First</h2>
          <p>Go, Jean-Louis and Em Oi are members of our team. Each has different needs, and their physical and emotional well-being comes before any plan for the journey.</p>
          <figure className="donkey-page__welfare-photo">
            <img src={restingImage} alt="A donkey resting in a safe enclosure" loading="lazy" decoding="async" />
          </figure>
        </div>
        <div className="donkey-page__section-body" data-scroll-reveal style={{ "--reveal-delay": "120ms" }}>
          <p>We will adapt their daily care to what each animal needs:</p>
          <ul className="donkey-page__needs">{welfareNeeds.map((need) => <li key={need}>{need}</li>)}</ul>
          <p>We will pay attention to Go's, Jean-Louis's and Em Oi's behaviour, appetite, energy and physical condition. A donkey, a dog and a cat respond differently to travel, noise and unfamiliar places.</p>
          <p>If Go or Jean-Louis needs to stop, we will stop. Em Oi will have a secure place to rest and will never be expected to keep pace on foot. If any of them shows signs of discomfort, exhaustion or illness, we will adjust our plans and seek veterinary care when needed.</p>
          <p className="donkey-page__emphasis">No appointment, school visit, sponsorship agreement or daily distance target will ever take priority over the welfare of our animals.</p>
        </div>
      </section>

      <section className="donkey-page__band" aria-labelledby="donkey-weight-title">
        <div className="donkey-page__wrap donkey-page__band-inner editorial-split">
          <div className="donkey-page__band-heading" data-scroll-reveal>
            <h2 id="donkey-weight-title">How Much Weight Will She Pull?</h2>
            <div className="donkey-page__weight-guide">
              <div className="donkey-page__weight-guide-table">
                <h3 id="donkey-weight-guide-title">For a 100 kg donkey</h3>
                <table aria-labelledby="donkey-weight-guide-title">
                  <thead>
                    <tr>
                      <th scope="col">Load type</th>
                      <th scope="col">General upper guideline</th>
                      <th scope="col">Our plan</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Carrying on her back</th>
                      <td>25 kg</td>
                      <td>0 kg</td>
                    </tr>
                    <tr>
                      <th scope="row">Pulling a wheeled cart</th>
                      <td>200 kg</td>
                      <td className="donkey-page__weight-guide-plan">70 kg</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div data-scroll-reveal style={{ "--reveal-delay": "120ms" }}>
            <p>Our donkey weighs more than 100 kilograms, while our specially designed cart has a target total weight of approximately 70 kilograms, including our luggage and equipment.</p>
            <p>Pulling a well-balanced wheeled cart is different from carrying weight directly on the back. The effort required depends on several factors, including the terrain, road surface, gradient, wheel resistance, weather conditions and the donkey's physical condition.</p>
            <p>For this reason, we will not rely solely on weight calculations. We will continually evaluate whether the workload is appropriate and comfortable for her.</p>
          </div>
        </div>
      </section>

      <section className="donkey-page__cart" aria-labelledby="donkey-cart-title">
        <div className="donkey-page__wrap donkey-page__cart-layout">
          <div>
            <h2 id="donkey-cart-title">Our Custom-Built Cart</h2>
            <p>Our cart has been specially designed and custom-built by a company in Đà Nẵng, Vietnam.</p>
            <p>During the design process, our main objective was to create a lightweight, practical and safe cart that meets the needs of both our donkey and our expedition.</p>
          </div>
          <figure className="donkey-page__cart-photo">
            <img src={cartImage} alt="The custom-built expedition cart with storage, suspension and supporting legs" loading="lazy" decoding="async" />
          </figure>
        </div>
        <div className="donkey-page__wrap donkey-page__features" data-scroll-reveal>
          <h3>The cart includes several important features:</h3>
          <ul>{cartFeatures.map(([name, description, icon]) => <li key={name}><i className={`fa-solid ${icon}`} aria-hidden="true" /><div><strong>{name}</strong><span>{description}</span></div></li>)}</ul>
          <p>Every unnecessary kilogram matters. We will carefully consider what we bring and continuously evaluate whether our equipment is necessary.</p>
        </div>
      </section>

      <div className="donkey-page__wrap donkey-page__practical">
        <section aria-labelledby="donkey-break-title" data-scroll-reveal>
          <h2 id="donkey-break-title">Taking a Break</h2>
          <figure className="donkey-page__break-photo">
            <img src={restingImage} alt="A donkey lying down and resting in a safe outdoor area" loading="lazy" decoding="async" />
          </figure>
          <p>Whenever we stop for a longer break, we can deploy the supporting legs of our cart, allowing it to stand independently.</p>
          <p>This means that we can disconnect our donkey from the cart and give her the opportunity to move freely within a safe area, rest, eat and drink without being attached to any equipment.</p>
          <p>We will also regularly inspect her harness and check for signs of irritation, pressure or discomfort.</p>
          <p className="donkey-page__emphasis">Our breaks are not determined solely by our own needs. Her needs are equally important.</p>
        </section>
        <section aria-labelledby="donkey-road-title" data-scroll-reveal style={{ "--reveal-delay": "120ms" }}>
          <h2 id="donkey-road-title">Safety on the Road</h2>
          <figure className="donkey-page__road-photo">
            <img src={mountainRoadImage} alt="A winding mountain road near Đà Lạt, Vietnam" loading="lazy" decoding="async" />
          </figure>
          <p>Travelling through Vietnam presents many different challenges, from busy rural roads and steep mountain slopes to heavy rainfall and high temperatures.</p>
          <p>We will make every reasonable effort to reduce these risks by choosing suitable routes, avoiding unnecessary traffic, monitoring weather conditions and adjusting our daily walking schedule.</p>
          <p>Whenever road conditions become unsuitable or unsafe for our donkey, we will look for an alternative route or another safe solution.</p>
          <p className="donkey-page__emphasis">We would rather take a longer route than expose her to unnecessary risks.</p>
        </section>
      </div>

      <figure className="donkey-page__visit-divider" data-scroll-reveal>
        <img src={communityImage} alt="People gathering together in a rural Vietnamese community" loading="lazy" decoding="async" />
        <figcaption>Time on the road is also time spent with communities.</figcaption>
      </figure>

      <section className="donkey-page__stay" aria-labelledby="donkey-stay-title">
        <figure className="donkey-page__stay-divider" data-scroll-reveal>
          <img src={dalatLandscapeImage} alt="Highland landscape near Đà Lạt" loading="lazy" decoding="async" />
        </figure>
        <div className="donkey-page__wrap donkey-page__stay-inner editorial-split">
          <div className="donkey-page__stay-copy" data-scroll-reveal>
            <h2 id="donkey-stay-title">Where Will Our Donkey Sleep?</h2>
            <p>Finding a safe overnight location for our donkey will always be our first consideration when looking for accommodation.</p>
            <p>We will look for places where she can rest comfortably, with sufficient space, fresh water, appropriate food and protection from unsuitable weather conditions.</p>
            <p>If you own a farm, homestay, guesthouse or another property with suitable space for a donkey, we would love to hear from you.</p>
            <p>Your hospitality could make a meaningful contribution to our journey.</p>
            <a className="donkey-page__contact" href="mailto:godonkey@gmail.com?subject=Offer%20Our%20Donkey%20a%20Place%20to%20Stay">Offer Our Donkey a Place to Stay</a>
          </div>
          <figure className="donkey-page__stay-photo" data-scroll-reveal style={{ "--reveal-delay": "120ms" }}>
            <img src={donkeyRestImage} alt="Go resting beneath a shelter in a green rural setting" loading="lazy" decoding="async" />
          </figure>
        </div>
      </section>

      <section className="donkey-page__future donkey-page__wrap" aria-labelledby="donkey-future-title">
        <h2 id="donkey-future-title" data-scroll-reveal>What Happens After Our Journey?</h2>
        <div className="donkey-page__future-layout editorial-split">
          <figure className="donkey-page__future-photo" data-scroll-reveal>
            <img src={grazingImage} alt="A donkey walking through a grassy field" loading="lazy" decoding="async" />
          </figure>
          <div className="donkey-page__section-body" data-scroll-reveal style={{ "--reveal-delay": "120ms" }}>
            <p>Our responsibility towards our donkey does not end when we reach our final destination.</p>
            <p>After completing the expedition, our plan is to bring her back to the Puppy Farm in Đà Lạt, where she originally came from and where she is familiar with her surroundings.</p>
            <p>We want her to return to a comfortable and familiar environment where she can continue her life after the adventure.</p>
            <p className="donkey-page__emphasis">Her future matters just as much as the journey itself.</p>
          </div>
        </div>
      </section>

      <section className="donkey-page__promise" aria-labelledby="donkey-promise-title">
        <div className="donkey-page__wrap donkey-page__promise-inner">
          <h2 id="donkey-promise-title" data-scroll-reveal>Our Promise</h2>
          <div className="donkey-page__promise-columns">
            <div data-scroll-reveal>
              <p>We have an ambitious goal of walking approximately 3,450 kilometres through Vietnam. However, completing that distance is not our ultimate measure of success.</p>
              <p>A successful journey is one in which we can raise awareness of mental health, support suicide prevention, connect with communities and ensure that Go, Jean-Louis and Em Oi remain healthy, comfortable and well cared for.</p>
            </div>
            <div className="donkey-page__promise-decisions" data-scroll-reveal style={{ "--reveal-delay": "120ms" }}>
              <p>If our journey needs to change, we will change it.</p>
              <p>If our journey needs to stop, we will stop it.</p>
              <p>We can change our plans. We can change our route. But we will never compromise the well-being of our animals.</p>
            </div>
          </div>
          <p className="donkey-page__promise-quote" data-scroll-reveal>She is not carrying our mission. She is sharing it with us.</p>
        </div>
      </section>
    </article>
  );
}

export default Donkey;
