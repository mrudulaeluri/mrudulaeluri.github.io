import { site } from "@/data/site";

/**
 * The page signs off with one line that sums up how the work is built, rather than
 * repeating the contact links that sit directly above it. A compact centered stack:
 * the quote, its author, then the copyright. Styling lives in globals.css (.footer-quote).
 */
export function Footer() {
  const { quote } = site;
  return (
    <footer className="print-hidden relative mt-24 border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-6 text-center sm:px-6">
        <figure>
          <blockquote className="footer-quote">
            <p>
              <span className="footer-quote-mark" aria-hidden="true">
                “
              </span>
              {quote.text}
              <span className="footer-quote-mark" aria-hidden="true">
                ”
              </span>
            </p>
          </blockquote>
          <figcaption className="section-label footer-quote-author mt-2">{quote.author}</figcaption>
        </figure>
        <p className="mt-3 font-mono text-[0.82rem] text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
