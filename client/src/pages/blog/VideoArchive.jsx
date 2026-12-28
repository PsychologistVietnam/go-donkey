import { useSiteCopy } from "../../routing/useSiteCopy";
import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import { videoPosts } from "./videoPosts";

const VIDEOS_PER_PAGE = 2;
let youtubeApiPromise;

function getYouTubeId(value) {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;

    const host = url.hostname.toLowerCase();
    let id = null;

    if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)) {
      if (url.pathname === "/watch") id = url.searchParams.get("v");
      else if (url.pathname.startsWith("/shorts/") || url.pathname.startsWith("/embed/")) {
        id = url.pathname.split("/")[2];
      }
    } else if (["youtu.be", "www.youtu.be"].includes(host)) {
      id = url.pathname.slice(1);
    } else if (["youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      if (url.pathname.startsWith("/embed/")) id = url.pathname.split("/")[2];
    }

    return /^[A-Za-z0-9_-]{11}$/.test(id ?? "") ? id : null;
  } catch {
    return null;
  }
}

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const previousReady = window.onYouTubeIframeAPIReady;
    let settled = false;

    const timeout = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      window.onYouTubeIframeAPIReady = previousReady;
      script.remove();
      reject(new Error("The video player took too long to load."));
    }, 15000);

    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      window.onYouTubeIframeAPIReady = previousReady;
      resolve(window.YT);
    };

    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      window.onYouTubeIframeAPIReady = previousReady;
      script.remove();
      reject(new Error("The video player could not be loaded."));
    };
    document.head.appendChild(script);
  }).catch((error) => {
    youtubeApiPromise = null;
    throw error;
  });

  return youtubeApiPromise;
}

function VideoDate({ date, locale }) {
  const formatLocale = locale === "vi" ? "vi-VN" : locale === "nl" ? "nl-NL" : "en-GB";
  const label = new Intl.DateTimeFormat(formatLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

  return <time dateTime={date}>{label}</time>;
}

function VideoCard({ video, featured = false, locale, onOpen }) {
  const t = useSiteCopy();
  const TitleTag = featured ? "h2" : "h3";

  return (
    <article className={`video-archive__card${featured ? " video-archive__card--featured" : ""}`}>
      <div className="video-archive__thumbnail">
        <img src={video.image} alt={t(video.imageAlt)} loading="lazy" decoding="async" />
        <span className="video-archive__play-icon" aria-hidden="true">
          <i className="fa-solid fa-play" />
        </span>
        {video.duration && <span className="video-archive__duration">{video.duration}</span>}
      </div>
      <div className="video-archive__card-copy">
        <span className="video-archive__category">{t(video.category)}</span>
        <TitleTag id={`video-${video.id}-title`}>{t(video.title)}</TitleTag>
        <p>{t(video.excerpt)}</p>
        <VideoDate date={video.date} locale={locale} />
      </div>
      <button
        className="video-archive__card-hit"
        type="button"
        aria-label={video.youtubeUrl ? t("Play {name}", { name: video.title }) : t("View {name} video preview", { name: video.title })}
        onClick={(event) => onOpen(video, event.currentTarget)}
      />
    </article>
  );
}

function YouTubePlayer({ videoId, videoUrl }) {
  const t = useSiteCopy();
  const mountRef = useRef(null);
  const [state, setState] = useState({ status: "loading", message: "Loading video…" });

  useEffect(() => {
    let cancelled = false;
    let player;
    const target = document.createElement("div");
    mountRef.current.appendChild(target);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        try {
          player = new YT.Player(target, {
            width: "100%",
            height: "100%",
            videoId,
            playerVars: { autoplay: 0, controls: 1, playsinline: 1 },
            events: {
              onReady: () => {
                if (!cancelled) setState({ status: "ready", message: "" });
              },
              onError: () => {
                if (!cancelled) setState({ status: "error", message: "This video could not be played here." });
              },
            },
          });
        } catch {
          setState({ status: "error", message: "This video could not be opened." });
        }
      })
      .catch((error) => {
        if (!cancelled) setState({ status: "error", message: error.message });
      });

    return () => {
      cancelled = true;
      player?.destroy();
      target.remove();
    };
  }, [videoId]);

  return (
    <div className="video-archive__player-frame">
      <div className="video-archive__player-mount" ref={mountRef} />
      {state.status !== "ready" && (
        <div className="video-archive__player-message" role="status">
          <p>{t(state.message)}</p>
          {state.status === "error" && (
            <a href={videoUrl} target="_blank" rel="noopener noreferrer">{t("Open on YouTube")}</a>
          )}
        </div>
      )}
    </div>
  );
}

function VideoArchive() {
  const t = useSiteCopy();
  const { locale } = useParams();
  const [searchParams] = useSearchParams();
  const [selectedVideo, setSelectedVideo] = useState(
    () => videoPosts.find((video) => !video.isDemo && video.id === searchParams.get("video")) ?? null,
  );
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const triggerRef = useRef(null);
  const featuredVideo = videoPosts[0];
  const otherVideos = videoPosts.slice(1);
  const totalPages = Math.ceil(otherVideos.length / VIDEOS_PER_PAGE);
  const requestedPage = Number(searchParams.get("page") ?? 1);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, Math.max(totalPages, 1))
    : 1;
  const visibleVideos = otherVideos.slice(
    (currentPage - 1) * VIDEOS_PER_PAGE,
    currentPage * VIDEOS_PER_PAGE,
  );
  const archivePath = getLocalizedPath("stories/videos", locale);
  const pagePath = (page) => page === 1 ? archivePath : `${archivePath}?page=${page}`;
  const selectedVideoId = getYouTubeId(selectedVideo?.youtubeUrl);

  useEffect(() => {
    if (!selectedVideo) return;

    const dialog = dialogRef.current;
    const originalOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      if (dialog.open) dialog.close();
      triggerRef.current?.focus();
    };
  }, [selectedVideo]);

  function openVideo(video, trigger) {
    triggerRef.current = trigger;
    setSelectedVideo(video);
  }

  return (
    <section className="page stories-page video-archive" aria-labelledby="video-archive-title">
      <div className="page__container">
        <nav className="single-post__breadcrumb" aria-label={t("Breadcrumb")}>
          <ol>
            <li><Link to={getLocalizedPath("blog", locale)}>{t("Blog & Video")}</Link></li>
            <li aria-current="page">{t("Video Diaries")}</li>
          </ol>
        </nav>
        <h1 className="page__title" id="video-archive-title">{t("Video Diaries")}</h1>

        {featuredVideo ? (
          <>
            <div className="video-archive__featured">
              <VideoCard video={featuredVideo} featured locale={locale} onOpen={openVideo} />
            </div>

            {otherVideos.length > 0 && (
              <section className="video-archive__more" aria-labelledby="more-videos-title">
                <h2 id="more-videos-title">{t("More video diaries")}</h2>
                <div className="video-archive__grid">
                  {visibleVideos.map((video) => (
                    <VideoCard key={video.id} video={video} locale={locale} onOpen={openVideo} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav className="blog-archive__pagination" aria-label={t("Video pages")}>
                    {currentPage > 1 && <Link to={pagePath(currentPage - 1)}>{t("Previous")}</Link>}
                    <div className="blog-archive__page-numbers">
                      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                        <Link key={page} to={pagePath(page)} aria-current={page === currentPage ? "page" : undefined}>
                          {page}
                        </Link>
                      ))}
                    </div>
                    {currentPage < totalPages && <Link to={pagePath(currentPage + 1)}>{t("Next")}</Link>}
                  </nav>
                )}
              </section>
            )}
          </>
        ) : (
          <div className="blog-archive__empty" role="status">
            <h2>{t("Videos are on their way")}</h2>
            <p>{t("There are no video diaries to show yet. Please check back soon.")}</p>
          </div>
        )}
      </div>

      <dialog
        className="video-archive__dialog"
        ref={dialogRef}
        aria-labelledby="video-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setSelectedVideo(null);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelectedVideo(null);
        }}
        onClose={() => setSelectedVideo(null)}
      >
        {selectedVideo && (
          <div className="video-archive__dialog-content">
            <button className="video-archive__close" type="button" ref={closeRef} onClick={() => setSelectedVideo(null)} aria-label={t("Close video")}>
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
            <h2 id="video-dialog-title">{t(selectedVideo.title)}</h2>
            <p>{t(selectedVideo.excerpt)}</p>
            {selectedVideoId ? (
              <YouTubePlayer key={selectedVideo.id} videoId={selectedVideoId} videoUrl={selectedVideo.youtubeUrl} />
            ) : (
              <div className="video-archive__unavailable" role="status">
                {selectedVideo.youtubeUrl
                  ? t("This video link is invalid. Please try another video.")
                  : t("This video diary is a preview. A playable video is not available yet.")}
              </div>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}

export default VideoArchive;
