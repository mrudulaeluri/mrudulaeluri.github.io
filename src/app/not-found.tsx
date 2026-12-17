import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start gap-4 px-4 py-24 sm:px-6">
      <p className="section-label">404 · node not found</p>
      <h1 className="text-3xl font-bold">That route is not on the map.</h1>
      <p className="text-muted">The page may have moved, or the link had a typo.</p>
      <Link href="/" className="btn btn-primary">
        Back to the systems map
      </Link>
    </section>
  );
}
