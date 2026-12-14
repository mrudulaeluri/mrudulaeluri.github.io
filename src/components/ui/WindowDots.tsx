/** macOS-style window controls: close, minimize, zoom, each with its glyph. Decorative only. */
export function WindowDots() {
  return (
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
  );
}
