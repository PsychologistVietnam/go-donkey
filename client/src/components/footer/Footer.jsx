import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import footerBackground from "../../assets/images/home/footer-bg.jpg";
import footerLogo from "../../assets/images/home/logo-footer-optimized.png";
import journeyArt from "../../assets/images/home/journey-optimized.png";
import hopeLogo from "../../assets/images/home/hope-logo-optimized.png";
import flagVi from "flag-icons/flags/4x3/vn.svg";
import "./Footer.css";

const footerGroups = [
  {
    id: "discover",
    title: "Discover",
    links: [
      { page: "home", label: "Home", icon: "fa-house" },
      { page: "journey", label: "The Journey", icon: "fa-route" },
      { page: "visits", label: "Visits", icon: "fa-school" },
    ],
  },
  {
    id: "about",
    title: "About & Join",
    links: [
      { page: "who-are-we", label: "Who are we", icon: "fa-users" },
      { page: "walk-with-us", label: "Walk with us", icon: "fa-person-walking" },
      { page: "contact-us", label: "Contact Us", icon: "fa-circle-info" },
    ],
  },
  {
    id: "stories",
    title: "Stories & Support",
    links: [
      { page: "blog", label: "Blog & Video", icon: "fa-book-open" },
      { page: "hope", label: "Support Hope", icon: "fa-heart" },
      { page: "donate", label: "Donate Now", icon: "fa-hand-holding-heart" },
    ],
  },
];

const socialIcons = [
  "fa-youtube",
  "fa-facebook-f",
  "fa-instagram",
  "fa-tiktok",
  "fa-linkedin-in",
];

function Footer() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const footerRef = useRef(null);
  const [backgroundReady, setBackgroundReady] = useState(() => !window.IntersectionObserver);

  useEffect(() => {
    if (!window.IntersectionObserver) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setBackgroundReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "600px 0px" });

    observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <footer className="footer" ref={footerRef}>
      <div
        className="footer__main"
        style={{ "--footer-background": backgroundReady ? `url("${footerBackground}")` : "none" }}
      >
        <div className="footer__container">
          <div className="footer__brand">
            <Link
              className="footer__logo"
              to={getLocalizedPath("home", language)}
              aria-label="GoDonkey home"
            >
              <img src={footerLogo} alt="GoDonkey.org" width="960" height="320" loading="lazy" decoding="async" />
            </Link>
            <p className="footer__description">
              Walking across Vietnam to raise awareness for mental health and
              support HOPE.
            </p>
            <div className="footer__socials" aria-hidden="true">
              {socialIcons.map((icon) => (
                <span className="footer__social" key={icon}>
                  <i className={`fa-brands ${icon}`} />
                </span>
              ))}
            </div>
            <p className="footer__copyright">
              <span>© {new Date().getFullYear()} GoDonkey.org</span>
              <span aria-hidden="true">|</span>
              <strong>Walk for Hope</strong>
            </p>
          </div>

          {footerGroups.map((group) => (
            <nav
              className={`footer__link-group footer__link-group--${group.id}`}
              aria-label={group.title}
              key={group.id}
            >
              <h2 className="footer__heading">{group.title}</h2>
              <ul>
                {group.links.map((item) => (
                  <li key={item.page}>
                    <Link to={getLocalizedPath(item.page, language)}>
                      <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="footer__journey">
            <img
              className="footer__journey-art"
              src={journeyArt}
              alt=""
              aria-hidden="true"
              width="700"
              height="525"
              loading="lazy"
              decoding="async"
            />
            <p className="footer__route">
              <img src={flagVi} alt="Vietnam flag" loading="lazy" decoding="async" />
              <span>From South to North Vietnam</span>
            </p>
          </div>
        </div>

        <div className="footer__facts">
          <div className="footer__facts-container">
            <div className="footer__fact footer__fact--hope">
              <span className="footer__support-label">In support of</span>
              <img className="footer__hope-logo" src={hopeLogo} alt="HOPE" width="600" height="300" loading="lazy" decoding="async" />
              <p>
                <strong>Suicide Prevention Hotline</strong>
                <a href="https://hyvongsong.com/en/" target="_blank" rel="noopener noreferrer">hyvongsong.com</a>
              </p>
            </div>

            <div className="footer__fact footer__fact--start">
              <i className="fa-regular fa-calendar-days" aria-hidden="true" />
              <p>
                <span>Journey Starts</span>
                <strong>September 4, 2027</strong>
              </p>
            </div>

            <div className="footer__fact footer__fact--distance">
              <span className="footer__fact-icon" aria-hidden="true">
                <i className="fa-solid fa-person-walking" />
              </span>
              <p>
                <span>Total Distance</span>
                <strong>3,450 km</strong>
              </p>
            </div>

            <div className="footer__fact footer__fact--goal">
              <span className="footer__fact-icon" aria-hidden="true">
                <i className="fa-solid fa-mountain-sun" />
              </span>
              <p>
                <span>Goal</span>
                <strong>Raise awareness for mental health and suicide prevention</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
