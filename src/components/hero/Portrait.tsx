import { site } from "@/data/site";
import { WindowDots } from "@/components/ui/WindowDots";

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
        <WindowDots />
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
