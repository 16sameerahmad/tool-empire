import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeroEmiSimulator } from "@/components/HeroEmiSimulator";
import { HomeSearch } from "@/components/HomeSearch";
import { Icon } from "@/components/icons";
import { MobileAgeSnapshot } from "@/components/MobileAgeSnapshot";
import { Parallax, Reveal } from "@/components/motion";
import { GlassCategoryRow } from "@/components/GlassToolCard";
import { FeaturedToolsGrid } from "@/components/FeaturedToolsGrid";
import { getTool, tools } from "@/lib/tools";
import { guides } from "@/lib/guides";
import { createPageMetadata, createWebSiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata(
  "Tulyro | Free Online Tools & Calculators",
  "Tulyro offers free browser-only calculators, PDF & media tools, text and developer utilities. No signup, no watermark — everything runs on your device.",
  "/"
);

const TRENDING = [
  { id: "password-generator", label: "Password Generator" },
  { id: "json-formatter", label: "JSON Formatter" },
  { id: "uuid-generator", label: "UUID Generator" },
  { id: "markdown-editor", label: "Markdown Editor" },
  { id: "case-converter", label: "Case Converter" },
  { id: "pdf-tools", label: "PDF Tools" },
  { id: "qr-code-generator", label: "QR Code" },
  { id: "epoch-converter", label: "Epoch Converter" },
];
const CATEGORIES = [
  { label: "Calculators", href: "/calculators/", icon: "calculate", theme: "calculator" },
  { label: "Text Tools", href: "/text/", icon: "font_download", theme: "text" },
  { label: "Developer Tools", href: "/dev/", icon: "terminal", theme: "developer" },
  { label: "Media Tools", href: "/media/", icon: "image", theme: "media" },
  { label: "Fun Tools", href: "/fun/", icon: "auto_awesome", theme: "media" },
  { label: "All Tools", href: "/tools/", icon: "apps", theme: "calculator" },
];
const TRUST = [
  { title: "Free Browser Utilities", sub: "Finance, Math, Text & Dev tools", icon: "calculate", tint: "bg-primary-fixed text-primary-container" },
  { title: "100% Client-Side", sub: "Zero payload sent to servers", icon: "lock", tint: "bg-secondary-fixed text-secondary" },
  { title: "Instant Compute", sub: "Computed locally in your browser", icon: "speed", tint: "bg-tertiary-fixed text-tertiary" },
  { title: "No Signup", sub: "Start instantly, nothing to install", icon: "bolt", tint: "bg-surface-container-high text-on-surface" },
];
const BLUEPRINT = [
  { title: "Zero Storage", body: "Nothing you enter is sent to a server or stored by our code.", icon: "security" },
  { title: "No Signup", body: "Start instantly, nothing to install. No accounts, no passwords.", icon: "verified" },
  { title: "Computed Locally", body: "Plain JavaScript logic that runs in your browser, verified by tests.", icon: "memory" },
  { title: "Private by Design", body: "No accounts, no saved history, no database.", icon: "cookie_off" },
];
/* Mobile-home (Stitch mobile skeleton) content — real tools, real counts, short labels. */
const MOBILE_STATS = [
  { value: "100%", label: "Client-Side", icon: "verified" },
  { value: "No", label: "Signup", icon: "lock_open" },
  { value: "Instant", label: "In-Browser Compute", icon: "wifi_off" },
];
const MOBILE_CATEGORIES = [
  { label: "Calculators", sub: "Finance, Tax & Health", href: "/calculators/", icon: "calculate", tint: "bg-primary-fixed text-primary-container" },
  { label: "Developer Tools", sub: "JSON, Epoch & Passwords", href: "/dev/", icon: "terminal", tint: "bg-tertiary-fixed text-tertiary" },
  { label: "Utilities & PDF", sub: "PDF converter & QR Code", href: "/tools/", icon: "auto_awesome", tint: "bg-primary-fixed text-primary-container" },
  { label: "Text Tools", sub: "Counting, styling & voice", href: "/text/", icon: "article", tint: "bg-secondary-fixed text-secondary" },
  { label: "All Tools", sub: "Full catalogue in one place", href: "/tools/", icon: "apps", tint: "bg-secondary-fixed text-secondary" },
];

function TrendingRow() {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      <span className="font-label-md text-label-md uppercase tracking-wider text-tertiary-fixed-dim">Quick links:</span>
      {TRENDING.map((entry) => (
        <Link key={entry.id} href={getTool(entry.id).href} className="btn-chip rounded-md bg-white/10 px-3 py-1.5 font-label-md text-label-md text-tertiary-fixed transition-colors hover:bg-white/20">
          {entry.label}
        </Link>
      ))}
    </div>
  );
}

export default function HomePage() {
  const webSiteJsonLd = createWebSiteJsonLd();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }} />
      <Header />
      <a href="#browse" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded-lg focus:bg-primary-container focus:px-4 focus:py-3 focus:text-white">
        Skip to tools
      </a>
      <main className="w-full bg-background">
        {/* Hero — Stitch midnight command zone */}
        <section className="relative w-full overflow-hidden bg-midnight pb-20 pt-12 text-on-primary shadow-2xl">
          <Parallax speed={0.1} className="pointer-events-none absolute inset-0">
            <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
          </Parallax>
          <Parallax speed={0.18} className="pointer-events-none absolute inset-0">
            <div className="hero-drift absolute -left-20 -top-32 h-96 w-96 rounded-full bg-primary-container opacity-40 blur-[128px]" aria-hidden="true" />
            <div className="hero-drift-slow absolute -right-24 top-1/2 h-[32rem] w-[32rem] rounded-full bg-secondary-container opacity-40 blur-[140px]" aria-hidden="true" />
          </Parallax>
          {/* Desktop hero (Stitch desktop homepage) */}
          <div className="relative z-10 mx-auto hidden max-w-shell px-6 lg:block">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="flex flex-col space-y-6 lg:col-span-7">
                <p className="hero-enter inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 font-label-sm text-label-sm text-tertiary-fixed shadow-inner" style={{ ["--enter-delay" as string]: "0ms" }}>
                  <span className="flex h-2 w-2 rounded-full bg-primary-container animate-ping" aria-hidden="true" />
                  Free tools • No signup • Private by design
                </p>
                <h1 className="hero-enter font-display font-display-hero leading-[1.08] tracking-tight text-white" style={{ ["--enter-delay" as string]: "90ms" }}>
                  Free Online Calculators,
                  <br className="hidden sm:inline" />{" "}
                  <span className="bg-gradient-to-r from-primary-fixed to-secondary-fixed bg-clip-text text-transparent">PDF &amp; Media, Text &amp; Developer Tools</span>
                </h1>
                <p className="hero-enter font-display text-xl font-semibold text-tertiary-fixed" style={{ ["--enter-delay" as string]: "135ms" }}>
                  Precision tools for everyday numbers.
                </p>
                <p className="hero-enter max-w-xl font-body-lg text-body-lg leading-relaxed text-tertiary-fixed" style={{ ["--enter-delay" as string]: "180ms" }}>
                  Instant Indian loan EMI, mortgage, BMI, age, and CBSE CGPA calculators alongside privacy-first PDF, image and audio converters, text, invoice, and Base64 utilities. Everything runs locally in your browser with zero watermarks or data tracking.
                </p>
                <div className="hero-enter flex flex-wrap items-center gap-3" style={{ ["--enter-delay" as string]: "270ms" }}>
                  <Link href="#browse" className="group btn-press btn-sheen btn-glow inline-flex items-center gap-2 rounded-xl bg-primary-container px-6 py-3 font-label-md text-label-md font-semibold text-white shadow-button-glow transition-all hover:bg-primary">
                    Browse all tools
                    <Icon name="arrow_forward" className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link href="#why-tulyro" className="btn-press inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3 font-label-md text-label-md font-semibold text-white transition-colors hover:bg-white/10">
                    Why Tulyro?
                  </Link>
                </div>
                <div className="hero-enter relative z-10" style={{ ["--enter-delay" as string]: "360ms" }}>
                  <HomeSearch variantId="desktop" />
                </div>
                <div className="hero-enter" style={{ ["--enter-delay" as string]: "450ms" }}>
                  <TrendingRow />
                </div>
              </div>
              <div className="hero-enter-scale flex justify-center lg:col-span-5" style={{ ["--enter-delay" as string]: "320ms" }}>
                <HeroEmiSimulator />
              </div>
            </div>
          </div>
          {/* Mobile hero (Stitch mobile homepage) */}
          <div className="relative z-10 mx-auto max-w-shell px-4 lg:hidden">
            <div className="flex flex-col gap-4">
              <p className="hero-enter inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-label-sm text-label-sm text-tertiary-fixed" style={{ ["--enter-delay" as string]: "0ms" }}>
                <span className="flex h-2 w-2 rounded-full bg-primary-container animate-pulse" aria-hidden="true" />
                Free tools • No signup • Private by design
              </p>
              <div className="hero-enter font-display font-display-hero-mobile tracking-tight text-white" style={{ ["--enter-delay" as string]: "90ms" }}>
                Free Online Calculators,{" "}
                <span className="bg-gradient-to-r from-primary-fixed to-secondary-fixed bg-clip-text text-transparent">
                  PDF &amp; Media, Text &amp; Developer Tools
                </span>
              </div>
              <p className="hero-enter font-display text-lg font-semibold text-tertiary-fixed" style={{ ["--enter-delay" as string]: "135ms" }}>
                Precision tools for everyday numbers.
              </p>
              <p className="hero-enter font-body-md text-body-md leading-relaxed text-tertiary-fixed" style={{ ["--enter-delay" as string]: "180ms" }}>
                Instant Indian loan EMI, mortgage, BMI, age, and CBSE CGPA calculators alongside privacy-first PDF, image and audio converters, text, invoice, and Base64 utilities. Everything runs locally in your browser with zero watermarks or data tracking.
              </p>
              <div className="hero-enter flex flex-wrap items-center gap-2.5" style={{ ["--enter-delay" as string]: "270ms" }}>
                <Link href="#browse-mobile" className="group btn-press btn-sheen btn-glow inline-flex items-center gap-1.5 rounded-xl bg-primary-container px-5 py-2.5 font-label-md text-label-md font-semibold text-white shadow-button-glow transition-all hover:bg-primary">
                  Browse all tools
                  <Icon name="arrow_forward" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link href="#why-tulyro-mobile" className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-5 py-2.5 font-label-md text-label-md font-semibold text-white transition-colors hover:bg-white/10">
                  Why Tulyro?
                </Link>
              </div>
              <div className="hero-enter relative z-10" style={{ ["--enter-delay" as string]: "360ms" }}>
                <HomeSearch variantId="mobile" />
              </div>
              <div className="hero-enter" style={{ ["--enter-delay" as string]: "450ms" }}>
                <TrendingRow />
              </div>
              <div className="hero-enter-scale mt-2" style={{ ["--enter-delay" as string]: "400ms" }}>
                <MobileAgeSnapshot />
              </div>
            </div>
          </div>
          {/* Blend the midnight hero into the light content below — no hard edge. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-surface-container-low" />
        </section>

        {/* Trust strip (desktop) */}
        <section className="hidden w-full bg-surface-container-low py-8 shadow-sm lg:block" aria-label="Why Tulyro">
          <div className="mx-auto max-w-shell px-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST.map((item, i) => (
                <Reveal key={item.title} delay={i * 90}>
                <div className="flex items-center gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition-shadow hover:shadow-md">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg ${item.tint}`}>
                    <Icon name={item.icon} className="h-[26px] w-[26px]" />
                  </span>
                  <span>
                    <span className="block font-display font-headline-sm text-headline-sm font-bold text-on-surface">{item.title}</span>
                    <span className="block font-body-sm text-body-sm text-on-surface-variant">{item.sub}</span>
                  </span>
                </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Stat strip (mobile) */}
        <section className="w-full bg-surface-container-low px-4 py-4 lg:hidden" aria-label="Site facts">
          <div className="grid grid-cols-4 gap-2">
            {MOBILE_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col items-center rounded-xl bg-surface-container-lowest px-1 py-3 text-center shadow-sm">
                <Icon name={stat.icon} className="h-5 w-5 text-primary-container" />
                <span className="mt-1 font-display font-headline-sm text-headline-sm font-bold text-on-surface">{stat.value}</span>
                <span className="font-body-sm text-body-sm leading-tight text-on-surface-variant">{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Tools — glassmorphism tool cards (all viewports) */}
        <section id="browse" className="w-full scroll-mt-32 bg-[linear-gradient(180deg,#f1efff_0%,#faf9ff_55%,#ffffff_100%)] px-4 py-10 sm:px-6 lg:py-16" aria-label="Featured tools">
          <div className="mx-auto max-w-shell">
            <Reveal>
              <div className="mb-6 flex items-center justify-between lg:mb-10">
                <h2 className="flex items-center gap-1.5 font-display text-xl font-bold text-on-surface lg:text-headline-lg">
                  <Icon name="flame" className="h-5 w-5 text-primary-container" />
                  Featured Tools
                </h2>
                <Link href="/tools/" className="group flex items-center gap-0.5 font-label-md text-label-md font-semibold text-primary">
                  View all
                  <Icon name="chevron_right" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </Reveal>
            <FeaturedToolsGrid tools={tools} />
          </div>
        </section>

        {/* Browse by Category (desktop) */}
        <section className="hidden w-full bg-surface-container-low py-16 lg:block">
          <div className="mx-auto max-w-shell px-6">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="font-display font-headline-lg text-headline-lg text-on-surface">Browse by Category</h2>
                <p className="mt-1 font-body-md text-body-md text-on-surface-variant">Explore the whole catalogue, categorized for focused workflows.</p>
              </div>
              <Link href="/tools/" className="hidden items-center gap-1 font-label-md text-label-md font-semibold text-primary hover:text-primary-container sm:inline-flex">
                View All Categories
                <Icon name="arrow_forward" className="h-[18px] w-[18px]" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-3">
              {CATEGORIES.map((category) => (
                <Link
                  key={category.label}
                  href={category.href}
                  className={`glass-card glass-theme-${category.theme} group flex flex-col items-center rounded-2xl p-6 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container`}
                >
                  <span className="glass-tile" aria-hidden="true">
                    <Icon name={category.icon} className="h-7 w-7" />
                  </span>
                  <span className="glass-title mt-3 font-display font-headline-sm text-headline-sm font-semibold text-on-surface">
                    {category.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Explore Categories rows (mobile) */}
        <section className="w-full bg-surface-container-low px-4 py-8 lg:hidden" aria-label="Explore categories">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-display font-headline-sm text-headline-sm text-on-surface">
              <Icon name="category" className="h-5 w-5 text-primary-container" />
              Explore Categories
            </h2>
            <span className="font-label-md text-label-md text-on-surface-variant">5 Directories</span>
          </div>
          <div className="space-y-2">
            {MOBILE_CATEGORIES.map((category) => (
              <GlassCategoryRow key={category.label} category={category} />
            ))}
          </div>
        </section>

        {/* Blueprint / Why section (desktop) */}
        <section id="why-tulyro" className="hidden w-full scroll-mt-32 bg-surface py-16 lg:block">
          <div className="mx-auto max-w-shell px-6">
            <div className="relative overflow-hidden rounded-2xl bg-midnight p-8 text-on-primary shadow-2xl lg:p-12">
              <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-primary-container/20 blur-[100px]" aria-hidden="true" />
              <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-6">
                  <p className="inline-flex items-center gap-2 rounded bg-white/10 px-3 py-1 font-code-data text-code-data text-xs text-primary-fixed">
                    <Icon name="security" className="h-4 w-4" />
                    OUR SECURITY MODEL
                  </p>
                  <h2 className="font-display font-headline-lg text-headline-lg text-white">Built for engineers and analysts who check their numbers</h2>
                  <p className="font-body-md text-body-md text-tertiary-fixed">
                    Unlike ordinary web portals that pipe sensitive calculations through remote servers, Tulyro runs in your browser — calculations and tool inputs are not sent to a server by our code. The one exception is text-to-speech, which uses voices supplied by your browser, and some of those voices may send text to vendor servers.
                  </p>
                  <p className="font-body-md text-body-md text-tertiary-fixed">
                    Every tool is checked before release: its calculation engine is verified with unit tests and edge-case checks, and the worked examples in our{" "}
                    <Link href="/guides/" className="underline">
                      guides
                    </Link>{" "}
                    are verified against the matching tool.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <Link href="/privacy/" className="rounded-lg bg-primary-container px-5 py-2.5 font-label-md text-label-md text-white shadow-button-glow transition-colors hover:bg-primary">
                      Security Model
                    </Link>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
                  {BLUEPRINT.map((card) => (
                    <div key={card.title} className="rounded-xl bg-white/5 p-5 shadow-inner backdrop-blur-sm">
                      <Icon name={card.icon} className="mb-2 h-[26px] w-[26px] text-secondary-fixed" />
                      <p className="font-display font-headline-sm text-headline-sm font-semibold text-white">{card.title}</p>
                      <p className="mt-1 font-body-sm text-body-sm text-tertiary-fixed">{card.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy First Engine card (mobile) */}
        <section id="why-tulyro-mobile" className="w-full scroll-mt-32 bg-surface px-4 pb-8 lg:hidden" aria-label="Privacy">
          <div className="rounded-2xl bg-midnight p-5 text-white shadow-card">
            <p className="flex items-center gap-2 font-display font-headline-sm text-headline-sm">
              <Icon name="security" className="h-5 w-5 text-primary-fixed" />
              Privacy First Engine
            </p>
            <p className="mt-2 font-body-sm text-body-sm leading-relaxed text-tertiary-fixed">
              Calculations and tool inputs run locally in your device browser, and our code keeps no logs. The exception is text-to-speech, which uses voices supplied by your browser — some may send text to vendor servers. See our{" "}
              <Link href="/privacy/" className="underline">
                privacy policy
              </Link>
              .
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded bg-white/10 px-2 py-1 font-code-data text-xs text-primary-fixed">Client-Side Only</span>
              <span className="rounded bg-white/10 px-2 py-1 font-code-data text-xs text-secondary-fixed">Computed Locally</span>
            </div>
          </div>
        </section>
        <section className="w-full bg-surface px-6 py-10" aria-labelledby="featured-guides-heading">
          <div className="mx-auto max-w-shell">
            <h2 id="featured-guides-heading" className="font-display font-headline-md text-headline-md text-on-surface">Featured guides</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {["how-to-calculate-emi", "photo-and-signature-size-guide-for-govt-exams", "jpg-vs-png-vs-webp-which-image-format-to-use", "how-ppf-interest-works-and-ppf-vs-sip"]
                .map((slug) => guides.find((g) => g.slug === slug))
                .filter((g) => g !== undefined)
                .map((g) => (
                  <li key={g.slug}><Link href={g.href} className="block h-full rounded-xl border border-surface-container bg-surface-container-low p-4 font-label-md text-label-md text-primary hover:underline">{g.title}</Link></li>
                ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer directory />
    </>
  );
}
