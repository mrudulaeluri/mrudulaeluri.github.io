import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";
import { themeInitScript } from "@/lib/theme";
import { UIProvider } from "@/components/providers/UIProvider";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { GridBackground } from "@/components/layout/GridBackground";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Toast } from "@/components/layout/Toast";
import { Delight } from "@/components/delight/Delight";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

/** Dev-only font pairing switcher. The import is dead code in production builds. */
const FontSwitcher =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("@/components/dev/FontSwitcher").then((m) => m.FontSwitcher))
    : () => null;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: AI systems and the backends that keep them running`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "Mrudula Eluri",
    "software engineer",
    "AI engineer",
    "distributed systems",
    "Arizona State University",
    "portfolio",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    type: "website",
    url: site.url,
    title: `${site.name}: AI systems and the backends that keep them running`,
    description: site.description,
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#070b16" },
    { media: "(prefers-color-scheme: light)", color: "#f5f2ea" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${bricolage.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh antialiased">
        <UIProvider>
          <a
            href="#main"
            className="sr-only-focusable fixed left-4 top-4 z-[100] rounded-md bg-accent px-3 py-2 text-sm font-semibold text-accent-ink"
          >
            Skip to content
          </a>
          <GridBackground />
          <ScrollProgress />
          <Nav />
          <main id="main" className="relative overflow-x-clip">
            {children}
          </main>
          <Footer />
          <Toast />
          <Delight />
          <FontSwitcher />
        </UIProvider>
      </body>
    </html>
  );
}
