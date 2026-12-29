import { useEffect, useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "../components/footer/Footer";
import Header from "../components/header/Header";
import { getLanguageFromPath, SUPPORTED_LANGUAGES } from "../routing/paths";

const pageTitles = {
  en: {
    journey: "The Journey",
    visits: "Visits",
    "visits/school": "School Visits",
    "visits/place-to-rest": "Offer us a place to stay",
    "visits/project": "Projects",
    "visits/others": "Other Invitations",
    "who-are-we": "Who are we",
    "who-are-we/member": "Our Team",
    donkey: "Who are we",
    "walk-with-us": "Walk with us",
    blog: "Blog & Video",
    "stories/blog": "Our Stories",
    "stories/blog/post": "Story",
    "stories/videos": "Video Diaries",
    hope: "Support Hope – A Free Crisis Hotline for Locals.",
    donate: "Donate Now",
    "donate/complete": "Donation status",
    "contact-us": "Contact Us",
    notFound: "Page not found",
  },
  vi: {
    journey: "Hành trình",
    visits: "Các chuyến thăm",
    "visits/school": "Thăm trường",
    "visits/place-to-rest": "Địa điểm nghỉ",
    "visits/project": "Dự án",
    "visits/others": "Lời mời khác",
    "who-are-we": "Chúng tôi là ai",
    "who-are-we/member": "Đội ngũ của chúng tôi",
    donkey: "Chúng tôi là ai",
    "walk-with-us": "Đi cùng chúng tôi",
    blog: "Blog và video",
    "stories/blog": "Câu chuyện của chúng tôi",
    "stories/blog/post": "Bài viết",
    "stories/videos": "Nhật ký video",
    hope: "Hỗ trợ Hope",
    donate: "Quyên góp",
    "donate/complete": "Trạng thái quyên góp",
    "contact-us": "Liên hệ",
    notFound: "Không tìm thấy trang",
  },
  nl: {
    journey: "De reis",
    visits: "Bezoeken",
    "visits/school": "Schoolbezoeken",
    "visits/place-to-rest": "Overnachting aanbieden",
    "visits/project": "Projecten",
    "visits/others": "Andere uitnodigingen",
    "who-are-we": "Wie zijn wij",
    "who-are-we/member": "Ons team",
    donkey: "Wie zijn wij",
    "walk-with-us": "Loop met ons",
    blog: "Blog en video",
    "stories/blog": "Onze verhalen",
    "stories/blog/post": "Verhaal",
    "stories/videos": "Videodagboeken",
    hope: "Steun Hope",
    donate: "Doneer nu",
    "donate/complete": "Donatiestatus",
    "contact-us": "Neem contact op",
    notFound: "Pagina niet gevonden",
  },
};

function MainLayout() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    // Đặt vị trí trước khi vẽ trang mới, tránh chớp nội dung ở vị trí cuộn của trang cũ.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const language = getLanguageFromPath(pathname);
    const segments = pathname.split("/").filter(Boolean);
    const pageSegments = SUPPORTED_LANGUAGES.includes(segments[0])
      ? segments.slice(1)
      : segments;
    const page = pageSegments.length === 3 && pageSegments[0] === "stories" && pageSegments[1] === "blog"
      ? "stories/blog/post"
      : pageSegments.length === 2 && pageSegments[0] === "who-are-we"
        ? "who-are-we/member"
        : pageSegments.join("/");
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
