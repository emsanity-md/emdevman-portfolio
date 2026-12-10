import type { Metadata, Viewport } from "next";
import {
  Anton,
  Instrument_Sans,
  Instrument_Serif,
  JetBrains_Mono,
  Inter,
  Source_Serif_4,
  Space_Grotesk,
} from "next/font/google";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

import "./globals.css";
import { designPrePaintScript } from "./lib/designs";
import { ogDescription, ogImage, ogTitle, siteUrl } from "./lib/site";
import { ThemeProvider } from "./context/ThemeProvider";
import { DesignProvider } from "./context/DesignProvider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ClientBackground from "./components/ui/ClientBackground";
import ContentProtection from "./components/ui/ContentProtection";
import { AnchorResolver } from "./components/ui/AnchorResolver";
import { DesignSwitch } from "./components/ui/DesignSwitch";
import LoadingOverlay from "./components/ui/LoadingOverlay";

/*
  The site's three base roles, and the families the v0 design sets type in.

  Instrument Sans, Instrument Serif and JetBrains Mono replace the previous
  DM Sans / Newsreader / IBM Plex Mono trio. They still publish the *old*
  variable names (`--font-dm-sans` and friends), because forty-odd rules in
  `globals.css` and `v0.css` reference those names directly; renaming the
  variables would mean touching every one of them for no visual gain. The
  `--font-sans` / `--font-serif` / `--font-mono` roles in `globals.css`'s
  `@theme inline` block resolve to these, so `font-sans` and friends stay the
  way to reach them from markup.

  Instrument Serif ships a single weight, so it takes no `weight` array - its
  lightness comes from being a 400-only display face, not from a setting.
*/
const fontSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const fontDisplay = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-newsreader",
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500"],
  display: "swap",
});

/*
  The v3 design's four font roles.

  Geist Sans and Geist Mono come from the package as preconfigured
  next/font/local presets with fixed variable names, so they cannot be renamed
  or re-configured here - globals.css re-points the V2 variables at them
  instead of the other way around.

  Geist Pixel is loaded straight from the installed package rather than via
  `geist/font/pixel`, because that module registers all five pixel variants at
  module scope: importing one of them made Next preload all five, ~129kb, four
  fifths of it never rendered. Pointing next/font/local at the single woff2 we
  want also lets us skip preloading it - it is a display accent that most pages
  never reach. Geist fonts are licensed under the SIL Open Font License 1.1.
*/
const geistSans = GeistSans;
const geistMono = GeistMono;
const geistPixel = localFont({
  src: "../node_modules/geist/dist/fonts/geist-pixel/GeistPixel-Square.woff2",
  weight: "500",
  style: "normal",
  variable: "--font-geist-pixel-square",
  display: "swap",
  preload: false,
  fallback: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
});
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

/*
  The v2 design's three font roles.

  Declared here rather than inside a component because next/font calls are
  module-scope by design and the design has to be swappable before first paint,
  which a nested provider cannot do. They are purely additive: nothing below
  reads these variables, and globals.css re-points the *existing* --font-display
  / --font-sans / --font-mono roles at them inside `html[data-design="v2"]`,
  which is how every other design in this repo switches fonts. No other design's
  typography moves.

  Two weights per family, and no more. Space Grotesk carries the headings at a
  single weight because a display face that can be bold is a display face that
  will be bold somewhere by accident; Inter carries regular and medium so body
  copy and a small label can differ without dropping to the mono; JetBrains Mono
  is regular only, because it sets tech tags and small labels and neither wants
  weight - the weight there is carried by the ink colour, not the stem.
*/
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

/*
  The display face used by both the v5 wordmark and the global page loader.

  It lives here rather than on the v5 root because the loader is outside that
  tree: if the variable were scoped to `.v5-root`, the loader's monogram would
  fall back to a different family on every design. It is not preloaded - the
  loader holds for the font anyway, and most pages would not otherwise ask for
  it.
*/
const fontV5Display = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-v5-display",
  display: "swap",
  preload: false,
});

/*
  The site entity for search engines.

  The Metadata API has no structured-data field, so this is rendered as a
  native <script> in the root layout's <head> - which keeps it in the
  prerendered HTML rather than adding it after hydration. `alternateName`
  preserves the longer name the share cards used to carry.
*/
const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Emmanuel Bitancor",
  alternateName: ["Emmanuel Bitancor Portfolio"],
  url: "https://emmanuelbitancor.vercel.app/",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Emmanuel Bitancor | Full-Stack Developer",
    template: "%s | Emmanuel Bitancor",
  },
  description:
    "Portfolio of Emmanuel Bitancor, a full-stack developer building accessible, responsive and performant web applications.",
  keywords: [
    "Emmanuel Bitancor",
    "Full Stack Developer",
    "Next.js",
    "React",
    "TypeScript",
    "Web Development",
    "Portfolio",
  ],
  authors: [{ name: "Emmanuel Bitancor" }],
  creator: "Emmanuel Bitancor",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Emmanuel Bitancor",
    title: ogTitle,
    description: ogDescription,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: ogTitle,
    description:
      "Full-stack developer building accessible and responsive web experiences.",
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
  icons: {
    icon: [
      { url: "/assets/images/icon.ico", sizes: "any" },
      { url: "/assets/images/icon.png", type: "image/png" },
    ],
    // iOS does not read a .ico, so without this Safari shows a screenshot of
    // the page as its home-screen icon.
    apple: "/assets/images/icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // The dark value matches the site's dark chrome. Every design repaints its
  // own chrome inside the document, so this only ever shows through before the
  // stylesheet has applied.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e11" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /*
      The `.variable` classes go on <html>, not on <body>, and that is
      load-bearing rather than cosmetic.

      Each next/font `.variable` class declares one custom property, and a
      declaration on <body> beats an inherited one from <html>. Every design's
      font swap is written as `html[data-design="vN"] { --font-...: var(--font-...)
      }` - v3 does it this way for its three families, v2 does the same. With
      the variables declared on <body>, the <html> rule wins on <html> itself
      and then loses to the body class for everything inside it, which is
      everything. The swap silently did nothing: v3 rendered Newsreader instead
      of Geist, and v2 rendered Newsreader instead of Space Grotesk.

      Putting the variables on <html> makes <html> the single declaration site,
      so the per-design overrides cascade into <body> and its descendants the
      way they were always written to work.

      The body keeps the utilities. `bg-background font-sans` resolves against a
      colour scheme, and `--background` is a runtime token that
      `html[data-design="vN"]` sets - not something a font class should carry.
    */
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable} ${geistSans.variable} ${geistMono.variable} ${geistPixel.variable} ${sourceSerif.variable} ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} ${fontV5Display.variable}`}
    >
      {/*
        A native <script>, not next/script: JSON-LD is structured data, not
        executable code. The "<" escape stops a future value from closing the
        tag early; today's payload contains none.
      */}
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body
        id="top"
        className="bg-background font-sans text-foreground antialiased"
      >
        {/*
          Resolves the design and writes data-design onto <html> before the
          first frame, so there is no flash of the wrong design. Synchronous
          and parser-blocking, which is the point.
        */}
        <script dangerouslySetInnerHTML={{ __html: designPrePaintScript }} />
        <DesignProvider>
          <ThemeProvider attribute="class" defaultTheme="system">
            <ClientBackground />
            <ContentProtection />
            <AnchorResolver />
            <a
              href="#main-content"
              className="skip-link fixed left-4 top-3 z-[100] -translate-y-24 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-transform focus:translate-y-0"
            >
              Skip to content
            </a>
            <Navbar />
            <div className="page-shell relative z-10 flex min-h-screen flex-col">
              <main id="main-content" className="w-full flex-grow">
                {children}
              </main>
              <Footer />
              <DesignSwitch />
            </div>
          </ThemeProvider>
          <LoadingOverlay />
        </DesignProvider>
      </body>
    </html>
  );
}
