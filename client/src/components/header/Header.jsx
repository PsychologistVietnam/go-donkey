import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import siteLogo from "../../assets/images/home/sitelogo-optimized.png";
import flagEn from "flag-icons/flags/4x3/gb.svg";
import flagVi from "flag-icons/flags/4x3/vn.svg";
import flagNl from "flag-icons/flags/4x3/nl.svg";
import {
  getLanguageFromPath,
  getLocalizedPath,
  MENU_ITEMS,
  SUPPORTED_LANGUAGES,
} from "../../routing/paths";
import "./Header.css";

const translations = {
  en: {
    home: "Home",
    journey: "The Journey",
    visits: "Visits",
    whoAreWe: "Who are we",
    walk: "Walk with us",
    stories: "Blog & Video",
    hope: "Support Hope",
    contact: "Contact Us",
    donate: "Donate Now",
    menu: "Menu",
    navigation: "Main navigation",
    language: "Language",
    selectLanguage: "Select language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    homeLink: "GoDonkey Home",
  },
  vi: {
    home: "Trang chủ",
    journey: "Hành trình",
    visits: "Các chuyến thăm",
    whoAreWe: "Chúng tôi là ai",
    walk: "Đi cùng chúng tôi",
    stories: "Blog và video",
    hope: "Hỗ trợ Hope",
    contact: "Liên hệ",
    donate: "Quyên góp",
    menu: "Menu",
    navigation: "Điều hướng chính",
    language: "Ngôn ngữ",
    selectLanguage: "Chọn ngôn ngữ",
    openMenu: "Mở menu",
    closeMenu: "Đóng menu",
    homeLink: "Trang chủ GoDonkey",
  },
  nl: {
    home: "Home",
    journey: "De reis",
    visits: "Bezoeken",
    whoAreWe: "Wie zijn wij",
    walk: "Loop met ons",
    stories: "Blog en video",
    hope: "Steun Hope",
    contact: "Neem contact op",
    donate: "Doneer nu",
    menu: "Menu",
    navigation: "Hoofdnavigatie",
    language: "Taal",
    selectLanguage: "Kies een taal",
    openMenu: "Menu openen",
    closeMenu: "Menu sluiten",
    homeLink: "GoDonkey-homepagina",
  },
};

const languageOptions = [
  { code: "en", name: "English", flag: flagEn },
  { code: "vi", name: "Tiếng Việt", flag: flagVi },
  { code: "nl", name: "Nederlands", flag: flagNl },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const languagePickerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const language = getLanguageFromPath(location.pathname);
  const selectedLanguage =
    languageOptions.find((option) => option.code === language) ??
    languageOptions[0];
  const t = translations[language];

  function handleLanguage(lang) {
    setLanguageMenuOpen(false);
    setMenuOpen(false);
    if (lang === language) return;

    const pathSegments = location.pathname.split("/").filter(Boolean);
    const routeSegments = SUPPORTED_LANGUAGES.includes(pathSegments[0])
      ? pathSegments.slice(1)
      : pathSegments;

    navigate({
      pathname: getLocalizedPath(routeSegments.join("/"), lang),
      search: location.search,
      hash: location.hash,
    });
  }

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (
        languagePickerRef.current &&
        !languagePickerRef.current.contains(event.target)
      ) {
        setLanguageMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setLanguageMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="header">
      <div className="header__container">
        <Link
          to={getLocalizedPath("home", language)}
          className="header__logo"
          onClick={() => setMenuOpen(false)}
          aria-label={t.homeLink}
        >
          <img
            className="header__logo-icon"
            src={siteLogo}
            alt=""
            aria-hidden="true"
          />
          <span className="header__wordmark">
            <span className="header__wordmark-name">GoDonkey</span>
            <span className="header__domain">.org</span>
          </span>
        </Link>

        <nav
          id="main-navigation"
          className={`header__nav ${
            menuOpen ? "header__nav--open" : ""
          }`}
          aria-label={t.navigation}
        >
          {MENU_ITEMS.map((item) => (
            <NavLink
              key={item.id}
              to={getLocalizedPath(item.id, language)}
              end={item.id === "home"}
              className={({ isActive }) =>
                `header__link ${
                  isActive ? "header__link--active" : ""
                }`
              }
              onClick={() => setMenuOpen(false)}
            >
              {t[item.label]}
            </NavLink>
          ))}

          <Link
            to={getLocalizedPath("donate", language)}
            className="header__donate header__donate--mobile"
            onClick={() => setMenuOpen(false)}
          >
            <i className="fa-solid fa-heart" aria-hidden="true" />
            {t.donate}
          </Link>
        </nav>

        <div className="header__actions">
          <Link
            to={getLocalizedPath("donate", language)}
            className="header__donate"
          >
            <i className="fa-solid fa-heart" aria-hidden="true" />
            {t.donate}
          </Link>

          <div
            ref={languagePickerRef}
            className={`header__languages ${
              languageMenuOpen ? "header__languages--open" : ""
            }`}
          >
            <button
              type="button"
              className="header__language-trigger"
              aria-label={`${t.language}: ${selectedLanguage.name}`}
              aria-expanded={languageMenuOpen}
              aria-controls="language-options"
              onClick={() => setLanguageMenuOpen((open) => !open)}
            >
              <span>{language.toUpperCase()}</span>
              <i
                className="fa-solid fa-chevron-down header__language-chevron"
                aria-hidden="true"
              />
            </button>
            {languageMenuOpen && (
              <div
                className="header__language-menu"
                id="language-options"
                role="group"
                aria-label={t.selectLanguage}
              >
                {languageOptions.map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    className={`header__language-option ${
                      language === option.code
                        ? "header__language-option--active"
                        : ""
                    }`}
                    aria-pressed={language === option.code}
                    onClick={() => handleLanguage(option.code)}
                  >
                    <img
                      className="header__language-flag"
                      src={option.flag}
                      alt=""
                    />
                    <span>{option.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`header__toggle ${
              menuOpen ? "header__toggle--active" : ""
            }`}
            aria-label={menuOpen ? t.closeMenu : t.openMenu}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="header__toggle-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
