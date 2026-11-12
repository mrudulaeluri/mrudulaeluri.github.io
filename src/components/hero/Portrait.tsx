import { site } from "@/data/site";

/**
 * The hero portrait as a small app window: a title bar with the file path,
 * the cutout standing on a gridded panel, and a terminal footer that answers
 * `whoami`. Styling lives in globals.css (.hero-window).
 */
export function Portrait() {
  const { portrait } = site;
  return (
    <figure className="hero-window">
      <div className="hero-window-bar" aria-hidden="true">
        {/* macOS-style window controls: close, minimize, zoom. Decorative only. */}
        <span className="hero-window-dots">
          <span className="is-close">
            <svg viewBox="0 0 10 10">
              <path d="M3 3l4 4M7 3l-4 4" />
            </svg>
          </span>
          <span className="is-min">
            <svg viewBox="0 0 10 10">
              <path d="M2.6 5h4.8" />
            </svg>
          </span>
          <span className="is-zoom">
            <svg viewBox="0 0 10 10">
              <path d="M3 3.2h2.6L3 5.8zM7 6.8H4.4L7 4.2z" />
            </svg>
          </span>
        </span>
        <span className="hero-window-path">
          ~/about/<span className="hero-window-caret">m</span>rudula.png
        </span>
      </div>
      <div className="hero-window-body">
        <img
          src={portrait.src}
          srcSet={portrait.srcSet}
          width={portrait.width}
          height={portrait.height}
          alt={portrait.alt}
          fetchPriority="high"
          decoding="async"
          className="hero-window-img"
        />
      </div>
      <figcaption className="hero-window-term">
        <span className="hero-window-prompt" aria-hidden="true">
          $
        </span>{" "}
        whoami <span aria-hidden="true">→</span>
        <span className="sr-only">:</span> ai + backend engineer
        <span className="hero-window-cursor" aria-hidden="true" />
      </figcaption>
    </figure>
  );
}
