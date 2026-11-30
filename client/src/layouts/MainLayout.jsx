import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "../components/footer/Footer";
import Header from "../components/header/Header";
import { getLanguageFromPath, SUPPORTED_LANGUAGES } from "../routing/paths";

const pageTitles = {
  en: {
    journey: "The Journey",
    "who-are-we": "Who are we",
    donkey: "Who are we",
    "walk-with-us": "Walk with us",
    blog: "Blog & Video",
    hope: "Support Hope",
    donate: "Donate Now",
    "contact-us": "Contact Us",
    notFound: "Page not found",
  },
  vi: {
    journey: "Hành trình",
    "who-are-we": "Chúng tôi là ai",
    donkey: "Chúng tôi là ai",
    "walk-with-us": "Đi cùng chúng tôi",
    blog: "Blog & Video",
    hope: "Hỗ trợ Hope",
    donate: "Quyên góp",
    "contact-us": "Liên hệ",
    notFound: "Không tìm thấy trang",
  },
  nl: {
    journey: "De reis",
    "who-are-we": "Wie zijn wij",
    donkey: "Wie zijn wij",
    "walk-with-us": "Loop met ons",
    blog: "Blog & Video",
    hope: "Steun Hope",
    donate: "Doneer nu",
    "contact-us": "Neem contact op",
    notFound: "Pagina niet gevonden",
  },
};

function MainLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Scroll to the top of the page when the pathname changes
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const language = getLanguageFromPath(pathname);
    const segments = pathname.split("/").filter(Boolean);
    const pageSegments = SUPPORTED_LANGUAGES.includes(segments[0])
      ? segments.slice(1)
      : segments;
    const page = pageSegments.length === 1 ? pageSegments[0] : null;
    const title =
      pageSegments.length === 0
        ? "GoDonkey"
        : `${pageTitles[language][page] ?? pageTitles[language].notFound} | GoDonkey`;

    document.title = title;
  }, [pathname]);

  return (
    <>
      <Header key={pathname} />
      <main className="main-layout__main" id="main-content">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default MainLayout;
