
import heroImage from "../../assets/images/home/hero.jpg";
import heroPhoneImage from "../../assets/images/home/hero-phone-next.jpg";
import { fundraising } from "../../data/fundraising";
import "./Hero.css";
import Countdown from "../countdown/Countdown";
import DonationProgress from "./DonationProgress";
import JourneyProgress from "./JourneyProgress";

const highlights = [
  {
    icon: "fa-person-walking",
    title: "3,450 km",
    description: "South → North Vietnam",
  },
  {
    icon: "fa-heart",
    title: "Mental Health",
    description: "Raise awareness",
  },
  {
    icon: "fa-phone",
    title: "HOPE Hotline",
    description: "Support • Listen • Connect",
  },
];

const journey = {
  walked: 0,
  goal: 3450,
  stepsTaken: 0,
  journeyDay: 0,
  journeyDays: 300,
};

function HeroHighlights({ className = "" }) {
  return (
    <div className={`hero__highlights ${className}`.trim()}>
      {highlights.map((item) => (
        <div className="hero__highlight" key={item.title}>
          <span className="hero__icon" aria-hidden="true">
            <i className={`fa-solid ${item.icon}`} />
          </span>

          <div className="hero__highlight-text">
            <strong>{item.title}</strong>
            <span>{item.description}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Hero() {
  return (
    <section
      className="hero"
      aria-labelledby="hero-title"
      style={{
        "--hero-image": `url("${heroImage}")`,
        "--hero-phone-image": `url("${heroPhoneImage}")`,
      }}
    >
      <div className="hero__container">
        <div className="hero__content">
          <span className="hero__label">GoDonkey.org</span>

          <h1 className="hero__title" id="hero-title">
            Walk for Hope
          </h1>

          <p className="hero__description">
            A 3,450 km journey across Vietnam to raise
            awareness for mental health and support the
            HOPE Suicide Prevention Hotline.
          </p>

          <Countdown targetDate="2027-09-04" />

          <HeroHighlights className="hero__highlights--desktop" />
        </div>

        <aside className="hero__sidebar" aria-label="Journey and donations">
          <JourneyProgress {...journey} />
          <DonationProgress raised={fundraising.raised} goal={fundraising.goal} currency={fundraising.currency} />
        </aside>
        <HeroHighlights className="hero__highlights--mobile" />
      </div>
    </section>
  );
}
