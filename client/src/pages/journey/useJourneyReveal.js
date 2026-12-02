import { useEffect, useRef } from "react";

const motionQuery = "(min-width: 601px) and (prefers-reduced-motion: no-preference)";

export default function useJourneyReveal() {
  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page || !("IntersectionObserver" in window)) return;

    const media = window.matchMedia(motionQuery);
    const targets = page.querySelectorAll(".journey-page__reveal");
    let observer;

    const syncMotion = () => {
      observer?.disconnect();
      if (!media.matches) {
        page.classList.remove("journey-page--motion-ready");
        return;
      }

      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -12% 0px" });

      page.classList.add("journey-page--motion-ready");
      targets.forEach((target) => {
        if (!target.classList.contains("is-visible")) observer.observe(target);
      });
    };

    media.addEventListener("change", syncMotion);
    syncMotion();

    return () => {
      media.removeEventListener("change", syncMotion);
      observer?.disconnect();
      page.classList.remove("journey-page--motion-ready");
    };
  }, []);

  return pageRef;
}
