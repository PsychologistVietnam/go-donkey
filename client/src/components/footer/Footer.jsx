import { useSiteCopy } from "../../routing/useSiteCopy";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { contactEmail } from "../../data/contact";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import footerBackground from "../../assets/images/home/footer-bg.jpg";
import footerLogo from "../../assets/images/home/logo-footer-small.png";
import hopeLogo from "../../assets/images/home/hope-logo-optimized.png";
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
  const t = useSiteCopy();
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
              aria-label={t("GoDonkey home")}
            >
              <img src={footerLogo} alt="GoDonkey.org" width="640" height="213" loading="lazy" decoding="async" />
            </Link>
            <p className="footer__description">{t("Walking across Vietnam to raise awareness for mental health and support HOPE.")}</p>
            <div className="footer__socials" aria-hidden="true">
              {socialIcons.map((icon) => (
                <span className="footer__social" key={icon}>
                  <i className={`fa-brands ${icon}`} />
                </span>
              ))}
            </div>
          </div>

          {footerGroups.map((group) => (
            <nav
              className={`footer__link-group footer__link-group--${group.id}`}
              aria-label={t(group.title)}
              key={group.id}
            >
              <h2 className="footer__heading">{t(group.title)}</h2>
              <ul>
                {group.links.map((item) => (
                  <li key={item.page}>
                    <Link to={getLocalizedPath(item.page, language)}>
                      <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                      <span>{t(item.label)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="footer__support">
            <a className="footer__hope-link" href="https://hyvongsong.com/en/" target="_blank" rel="noopener noreferrer">
              <img className="footer__hope-logo" src={hopeLogo} alt="HOPE" width="600" height="300" loading="lazy" decoding="async" />
            </a>
            <p className="footer__hotline">{t("Suicide Prevention Hotline")}</p>
            <a className="footer__email" href={`mailto:${contactEmail}`}>{contactEmail}</a>
          </div>
        </div>
        <p className="footer__copyright">
          <span>© {new Date().getFullYear()}{" " + t("GoDonkey.org. All rights reserved.")}</span>
          <strong>{t("Walk for Hope")}</strong>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
