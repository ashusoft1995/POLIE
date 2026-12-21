"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Car,
  FileSearch,
  Info,
  MapPin,
  Menu,
  Moon,
  Shield,
  ShieldAlert,
  Star,
  Sun,
  X,
} from "lucide-react";
import { LogoIcon } from "@/components/ui/Logo";
import i18n, { translations, type Lang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

const NAV = [
  { href: "#home", key: "landingNavHome" },
  { href: "#about", key: "landingNavAbout" },
  { href: "#services", key: "landingNavServices" },
  { href: "#testimonials", key: "landingNavFeedback" },
  { href: "#contact", key: "landingNavContact" },
] as const;

type CopyKey = keyof typeof translations.en;
type LandingTestimonial = {
  title: string;
  quote: string;
  href: string;
  rating: number;
};

const cardRevealVariants = {
  hidden: { opacity: 1 },
  visible: {
    transition: { duration: 0.45, ease: "easeOut", staggerChildren: 0.1 },
  },
};

const cardTextVariants = {
  hidden: { opacity: 1, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

function resolveLang(value: string | undefined): Lang {
  return value?.toLowerCase().startsWith("en") ? "en" : "am";
}

function subscribeToLanguageChange(callback: () => void) {
  i18n.on("languageChanged", callback);
  return () => i18n.off("languageChanged", callback);
}

function getLanguageSnapshot(): Lang {
  return resolveLang(i18n.resolvedLanguage || i18n.language);
}

function getServerLanguageSnapshot(): Lang {
  return "en";
}

export default function PublicLanding() {
  const { dark, toggleDark } = useTheme();
  const lang = useSyncExternalStore(
    subscribeToLanguageChange,
    getLanguageSnapshot,
    getServerLanguageSnapshot,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeJourney, setActiveJourney] = useState<number | null>(null);
  const [showMoreJourneys, setShowMoreJourneys] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const copy = translations[lang];
  const text = (key: CopyKey) => copy[key];
  const fontClass = lang === "am" ? "landing-am" : "landing-en";
  const scrollRevealProps = {
    initial: prefersReducedMotion ? false : "hidden",
    whileInView: prefersReducedMotion ? undefined : "visible",
    viewport: { once: true, amount: 0.2 },
    variants: cardRevealVariants,
  };

  useEffect(() => {
    document.body.style.overflow = menuOpen || activeJourney !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, activeJourney]);

  useEffect(() => {
    if (activeJourney === null) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveJourney(null);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [activeJourney]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleMenuEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", handleMenuEscape);
    return () => window.removeEventListener("keydown", handleMenuEscape);
  }, [menuOpen]);

  function setLanguage(next: Lang) {
    void i18n.changeLanguage(next);
    localStorage.setItem("hcops_lang", next);
    setMenuOpen(false);
  }

  const services = [
    {
      title: text("landingSvcCrimeTitle"),
      body: text("landingSvcCrimeBody"),
      href: "/citizen/report",
      action: text("landingOpenService"),
      icon: ShieldAlert,
    },
    {
      title: text("landingSvcTrackTitle"),
      body: text("landingSvcTrackBody"),
      href: "/citizen/track",
      action: text("landingOpenService"),
      icon: FileSearch,
    },
    {
      title: text("landingSvcTrafficTitle"),
      body: text("landingSvcTrafficBody"),
      href: "/citizen/traffic",
      action: text("landingOpenService"),
      icon: Car,
    },
    {
      title: text("landingSvcSafetyTitle"),
      body: text("landingSvcSafetyBody"),
      href: "#safety",
      action: text("landingReadGuidance"),
      icon: Info,
    },
  ];

  const steps = [
    { title: text("landingStep1Title"), body: text("landingStep1"), href: "/login" },
    { title: text("landingStep2Title"), body: text("landingStep2"), href: "/citizen/report" },
    { title: text("landingStep3Title"), body: text("landingStep3"), href: "/citizen/report" },
    { title: text("landingStep4Title"), body: text("landingStep4"), href: "/citizen/track" },
  ];

  const safety = [
    { title: text("landingSafety1Title"), body: text("landingSafety1") },
    { title: text("landingSafety2Title"), body: text("landingSafety2") },
    { title: text("landingSafety3Title"), body: text("landingSafety3") },
    { title: text("landingSafety4Title"), body: text("landingSafety4") },
  ];

  const testimonials = [
    {
      title: text("landingTestimonialCrimeTitle"),
      quote: text("landingTestimonialCrimeQuote"),
      href: "/citizen/report",
      rating: 5,
    },
    {
      title: text("landingTestimonialTrafficTitle"),
      quote: text("landingTestimonialTrafficQuote"),
      href: "/citizen/traffic",
      rating: 4,
    },
    {
      title: text("landingTestimonialTrackTitle"),
      quote: text("landingTestimonialTrackQuote"),
      href: "/citizen/track",
      rating: 5,
    },
    {
      title: text("landingTestimonialMissingTitle"),
      quote: text("landingTestimonialMissingQuote"),
      href: "/citizen/missing",
      rating: 4,
    },
    {
      title: text("landingTestimonialAccountTitle"),
      quote: text("landingTestimonialAccountQuote"),
      href: "/login?mode=signup",
      rating: 5,
    },
    {
      title: text("landingTestimonialSafetyTitle"),
      quote: text("landingTestimonialSafetyQuote"),
      href: "#safety",
      rating: 4,
    },
    {
      title: text("landingTestimonialNominationTitle"),
      quote: text("landingTestimonialNominationQuote"),
      href: "/citizen/nomination",
      rating: 5,
    },
    {
      title: text("landingTestimonialProfileTitle"),
      quote: text("landingTestimonialProfileQuote"),
      href: "/citizen/profile",
      rating: 4,
    },
    {
      title: text("landingTestimonialContactTitle"),
      quote: text("landingTestimonialContactQuote"),
      href: "#contact",
      rating: 5,
    },
  ];
  const selectedTestimonial = activeJourney === null ? null : testimonials[activeJourney];

  return (
    <div className={`${fontClass} min-h-screen bg-[#F4F7FB] text-[#243B53] dark:bg-[#0B1220] dark:text-slate-100`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-[#102A43] focus:shadow-lg dark:focus:bg-slate-800 dark:focus:text-white"
      >
        {text("landingSkip")}
      </a>

      <div className="h-1 bg-gradient-to-r from-[#078930] via-[#fcd116] to-[#da121a]" aria-hidden />

      <header className="sticky top-0 z-40 border-b border-[#d9e2ec] bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="grid h-[4.5rem] w-full max-w-none grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 sm:px-6 min-[900px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] min-[900px]:gap-3 lg:gap-4">
          <a href="#home" aria-label="HCOPS home" className="col-start-1 flex min-w-0 items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
            <LogoIcon size={44} />
            <span className="hidden text-sm font-bold leading-tight tracking-wide text-[#102A43] sm:inline dark:text-slate-100">HCOPS</span>
          </a>

          <nav className="col-start-2 hidden items-center justify-self-center gap-3 min-[900px]:flex xl:gap-6" aria-label={text("landingNavHome")}>
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#334E68] transition-colors hover:text-[#1D4ED8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] dark:text-slate-300 dark:hover:text-white"
              >
                {text(item.key)}
              </a>
            ))}
          </nav>

          <div className="col-start-3 flex items-center justify-self-end gap-2">
            <div
              className="relative hidden sm:block"
              onMouseEnter={() => setLanguageMenuOpen(true)}
              onMouseLeave={() => setLanguageMenuOpen(false)}
              onFocus={() => setLanguageMenuOpen(true)}
              onBlur={(event) => {
                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                  setLanguageMenuOpen(false);
                }
              }}
            >
              <button
                type="button"
                onClick={() => setLanguageMenuOpen((open) => !open)}
                aria-label={text("landingLangLabel")}
                aria-expanded={languageMenuOpen}
                className="inline-flex h-10 min-w-10 items-center justify-center rounded-md border border-[#d9e2ec] px-3 text-sm font-bold text-[#102A43] transition-colors hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {lang === "en" ? "EN" : "AM"}
              </button>
              <div className={`${languageMenuOpen ? "block" : "hidden"} absolute right-0 top-full z-50 min-w-36 rounded-lg border border-[#d9e2ec] bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900`}>
                <LangButton active={lang === "en"} onClick={() => { setLanguage("en"); setLanguageMenuOpen(false); }}>English</LangButton>
                <LangButton active={lang === "am"} onClick={() => { setLanguage("am"); setLanguageMenuOpen(false); }}>አማርኛ</LangButton>
              </div>
            </div>
            <Link
              href="/login"
              className="hidden min-h-10 items-center justify-center rounded-md bg-[#1D4ED8] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] min-[900px]:inline-flex sm:px-4 sm:text-sm"
            >
              {text("landingLogin")}
            </Link>
            <Link
              href="/login?mode=signup"
              className="hidden min-h-10 items-center justify-center rounded-md border border-[#1D4ED8] px-2.5 text-[11px] font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] min-[900px]:inline-flex sm:px-4 sm:text-sm dark:border-blue-400 dark:text-blue-300 dark:hover:bg-slate-800"
            >
              {text("landingSignup")}
            </Link>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#102A43] hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] min-[900px]:hidden dark:text-slate-100 dark:hover:bg-slate-800"
              aria-expanded={menuOpen}
              aria-controls="landing-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}
              <span className="sr-only">{menuOpen ? text("landingCloseMenu") : text("landingOpenMenu")}</span>
            </button>
            <button
              type="button"
              onClick={toggleDark}
              aria-label={text(dark ? "landingLightMode" : "landingDarkMode")}
              title={text(dark ? "landingLightMode" : "landingDarkMode")}
              className="hidden h-10 w-10 items-center justify-center rounded-md text-[#334E68] transition-colors hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:inline-flex dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav
          className="flex items-stretch gap-1 overflow-x-auto overscroll-x-contain border-t border-[#d9e2ec] px-2 py-1 min-[900px]:hidden dark:border-slate-800"
          style={{ scrollbarWidth: "thin" }}
          aria-label={text("landingNavHome")}
        >
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-md px-3 py-2 text-center text-xs font-semibold text-[#334E68] transition-colors hover:bg-[#F0F4F8] hover:text-[#1D4ED8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <span className="block">{text(item.key)}</span>
            </a>
          ))}
        </nav>

        {menuOpen && (
          <div id="landing-menu" className="border-t border-[#d9e2ec] bg-white px-4 py-4 min-[900px]:hidden dark:border-slate-800 dark:bg-slate-950">
            <div className="flex gap-2">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-[#1D4ED8] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                {text("landingLogin")}
              </Link>
              <Link
                href="/login?mode=signup"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-[#1D4ED8] px-4 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:border-blue-400 dark:text-blue-300 dark:hover:bg-slate-800"
              >
                {text("landingSignup")}
              </Link>
            </div>
            <div className="mt-3 flex items-center gap-2" role="group" aria-label={text("landingLangLabel")}>
              <LangButton active={lang === "en"} onClick={() => setLanguage("en")}>English</LangButton>
              <LangButton active={lang === "am"} onClick={() => setLanguage("am")}>አማርኛ</LangButton>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        <section
          aria-label={text("landingBannerCaption")}
          className="relative h-[170px] w-full overflow-hidden bg-[#102A43] sm:h-[220px] lg:h-[260px]"
        >
            <Image
              src="/images/hossana-landing-banner.png"
              alt={text("landingBannerAlt")}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071525]/70 via-transparent to-[#071525]/10" />
          <p className="absolute bottom-4 left-4 rounded-md bg-[#071525]/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-sm sm:bottom-5 sm:left-8">
            {text("landingBannerCaption")}
          </p>
        </section>

        <section id="home" className="scroll-mt-40 lg:scroll-mt-24 bg-[#102A43] text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#fcd116]">
                <Shield size={14} aria-hidden />
                {text("landingHeroKicker")}
              </p>
              <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                {text("landingHeroTitle")}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[#D9E2EC] sm:text-lg">
                {text("landingHeroBody")}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/citizen/report"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#102A43] transition-transform hover:-translate-y-0.5 hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transform-none"
                >
                  {text("landingReportCrime")}
                  <ArrowRight size={16} aria-hidden />
                </Link>
                <Link
                  href="/citizen/track"
                  className="inline-flex items-center justify-center rounded-md border border-white/70 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {text("landingTrackReport")}
                </Link>
                <Link
                  href="/login?mode=signup"
                  className="inline-flex items-center justify-center rounded-md border border-white/30 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {text("landingSignup")}
                </Link>
              </div>
            </div>

            <motion.aside
              {...scrollRevealProps}
              className="rounded-2xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-sm sm:p-7"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#fcd116]">
                <Shield size={22} aria-hidden />
              </span>
              <motion.h2 variants={cardTextVariants} className="mt-4 text-xl font-bold">{text("landingQuickAccessTitle")}</motion.h2>
              <motion.p variants={cardTextVariants} className="mt-2 text-sm leading-6 text-[#D9E2EC]">{text("landingQuickAccessBody")}</motion.p>
              <div className="mt-5 flex items-center gap-3 border-t border-white/15 pt-4 text-sm">
                <MapPin className="shrink-0 text-[#fcd116]" size={17} aria-hidden />
                <div>
                  <motion.p variants={cardTextVariants} className="text-xs text-[#9FB3C8]">{text("landingAreaLabel")}</motion.p>
                  <motion.p variants={cardTextVariants} className="font-semibold">{text("landingArea")}</motion.p>
                </div>
              </div>
            </motion.aside>
          </div>
        </section>

        <section id="about" className="scroll-mt-40 lg:scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-[#102A43] dark:text-slate-100">{text("landingAboutTitle")}</h2>
              <p className="mt-4 text-base leading-7 text-[#486581] dark:text-slate-300">{text("landingAboutLead")}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <motion.article {...scrollRevealProps} className="rounded-2xl border border-[#d9e2ec] bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <motion.h3 variants={cardTextVariants} className="text-lg font-semibold text-[#102A43] dark:text-slate-100">{text("landingMissionTitle")}</motion.h3>
                <motion.p variants={cardTextVariants} className="mt-3 text-sm leading-6 text-[#486581] dark:text-slate-300">{text("landingMission")}</motion.p>
              </motion.article>
              <motion.article {...scrollRevealProps} className="rounded-2xl border border-[#d9e2ec] bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <motion.h3 variants={cardTextVariants} className="text-lg font-semibold text-[#102A43] dark:text-slate-100">{text("landingPurposeTitle")}</motion.h3>
                <motion.p variants={cardTextVariants} className="mt-3 text-sm leading-6 text-[#486581] dark:text-slate-300">{text("landingPurpose")}</motion.p>
              </motion.article>
            </div>
          </div>
        </section>

        <section id="services" className="scroll-mt-40 lg:scroll-mt-24 bg-white px-4 py-16 sm:px-6 sm:py-20 dark:bg-slate-950">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#102A43] dark:text-slate-100">{text("landingServicesTitle")}</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#486581] dark:text-slate-300">{text("landingServicesLead")}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <motion.article
                    {...scrollRevealProps}
                    key={service.href + service.title}
                    className="group flex flex-col rounded-2xl border border-[#d9e2ec] bg-[#F4F7FB] p-6 transition-all hover:-translate-y-1 hover:border-[#1D4ED8]/30 hover:bg-white hover:shadow-lg motion-reduce:transform-none dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#102A43] text-white">
                      <Icon size={20} aria-hidden />
                    </span>
                    <motion.h3 variants={cardTextVariants} className="mt-4 text-lg font-semibold text-[#102A43] dark:text-slate-100">{service.title}</motion.h3>
                    <motion.p variants={cardTextVariants} className="mt-2 flex-1 text-sm leading-6 text-[#486581] dark:text-slate-300">{service.body}</motion.p>
                    <Link
                      href={service.href}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:text-blue-300 dark:hover:text-blue-200"
                    >
                      <motion.span variants={cardTextVariants}>{service.action}</motion.span>
                      <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                    </Link>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="safety" className="scroll-mt-40 lg:scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#102A43] dark:text-slate-100">{text("landingSafetyTitle")}</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-2">
              {safety.map((item, index) => (
                <motion.li {...scrollRevealProps} key={item.title} className="rounded-2xl border border-[#d9e2ec] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <motion.p variants={cardTextVariants} className="text-xs font-bold tracking-[0.16em] text-[#B45309]">0{index + 1}</motion.p>
                  <motion.h3 variants={cardTextVariants} className="mt-2 text-lg font-semibold text-[#102A43] dark:text-slate-100">{item.title}</motion.h3>
                  <motion.p variants={cardTextVariants} className="mt-2 text-sm leading-6 text-[#486581] dark:text-slate-300">{item.body}</motion.p>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        <section id="how" className="scroll-mt-40 lg:scroll-mt-24 bg-[#102A43] px-4 py-16 text-white sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight">{text("landingHowTitle")}</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#D9E2EC]">{text("landingHowLead")}</p>
            <ol className="mt-8 grid gap-4 md:grid-cols-4">
              {steps.map((step, index) => (
                <motion.li {...scrollRevealProps} key={step.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <motion.p variants={cardTextVariants} className="text-sm font-bold text-[#fcd116]">{index + 1}</motion.p>
                  <motion.h3 variants={cardTextVariants} className="mt-3 text-base font-semibold">{step.title}</motion.h3>
                  <motion.p variants={cardTextVariants} className="mt-2 text-sm leading-6 text-[#D9E2EC]">{step.body}</motion.p>
                  <Link href={step.href} className="mt-4 inline-flex text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                    <motion.span variants={cardTextVariants}>{step.href === "/citizen/track" ? text("landingTrackReport") : step.href === "/login" ? text("landingLogin") : text("landingReportCrime")}</motion.span>
                  </Link>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        <section id="testimonials" className="scroll-mt-40 lg:scroll-mt-24 bg-gradient-to-br from-[#102A43] via-[#172554] to-[#064E3B] px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300 transition-colors hover:text-amber-300">
                  {text("landingTestimonialEyebrow")}
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-white transition-colors hover:text-amber-200">
                  {text("landingTestimonialTitle")}
                </h2>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {testimonials.slice(0, showMoreJourneys ? testimonials.length : 6).map((testimonial, index) => (
                <TestimonialCard
                  key={testimonial.title}
                  testimonial={testimonial}
                  index={index}
                  prefersReducedMotion={prefersReducedMotion}
                  storyLabel={text("landingTestimonialStoryLabel")}
                  readLabel={text("landingTestimonialOpen")}
                  ratingLabel={text("landingOutOfFive")}
                  onClick={() => setActiveJourney(index)}
                />
              ))}
            </div>
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setShowMoreJourneys((show) => !show)}
                aria-expanded={showMoreJourneys}
                className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#078930] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                {text(showMoreJourneys ? "landingShowLess" : "landingShowMore")}
                <ArrowRight size={16} aria-hidden className={`transition-transform ${showMoreJourneys ? "-rotate-90" : "rotate-90"}`} />
              </button>
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-40 lg:scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_1fr]">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-[#102A43] dark:text-slate-100">{text("landingContactTitle")}</h2>
              <p className="mt-4 text-base leading-7 text-[#486581] dark:text-slate-300">{text("landingContactLead")}</p>
              <Link
                href="/login"
                className="mt-6 inline-flex rounded-md bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                {text("landingGoLogin")}
              </Link>
            </div>
            <dl className="divide-y divide-[#d9e2ec] rounded-2xl border border-[#d9e2ec] bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              <motion.div {...scrollRevealProps} className="p-5">
                <motion.dt variants={cardTextVariants} className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98] dark:text-slate-400">{text("landingAreaLabel")}</motion.dt>
                <motion.dd variants={cardTextVariants} className="mt-2 text-base font-semibold text-[#102A43] dark:text-slate-100">{text("landingArea")}</motion.dd>
              </motion.div>
              <motion.div {...scrollRevealProps} className="p-5">
                <motion.dt variants={cardTextVariants} className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98] dark:text-slate-400">{text("landingChannelLabel")}</motion.dt>
                <motion.dd variants={cardTextVariants} className="mt-2 text-sm leading-6 text-[#334E68] dark:text-slate-300">{text("landingChannel")}</motion.dd>
              </motion.div>
              <motion.div {...scrollRevealProps} className="p-5">
                <motion.dt variants={cardTextVariants} className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98] dark:text-slate-400">{text("landingAddressLabel")}</motion.dt>
                <motion.dd variants={cardTextVariants} className="mt-2 text-sm leading-6 text-[#334E68] dark:text-slate-300">
                  {text("landingEmergencyLead")}{" "}
                  <a href="tel:911" className="font-bold text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF] dark:text-blue-300">
                    911
                  </a>
                  {text("landingEmergencySuffix")}
                </motion.dd>
              </motion.div>
            </dl>
          </div>
        </section>
      </main>

      <footer className="bg-[#071525] text-[#D9E2EC] dark:bg-white dark:text-[#334E68]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <LogoIcon size={40} />
              <p className="text-sm font-bold text-white dark:text-[#102A43]">HCOPS</p>
            </div>
            <p className="mt-2 text-sm">{text("landingArea")}</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white dark:text-[#102A43]">{text("landingFooterLinks")}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="hover:text-white dark:hover:text-[#1D4ED8]">{text(item.key)}</a>
                </li>
              ))}
              <li><Link href="/login" className="hover:text-white dark:hover:text-[#1D4ED8]">{text("landingLogin")}</Link></li>
              <li><Link href="/login?mode=signup" className="hover:text-white dark:hover:text-[#1D4ED8]">{text("landingSignup")}</Link></li>
              <li><Link href="/citizen/report" className="hover:text-white dark:hover:text-[#1D4ED8]">{text("landingReportCrime")}</Link></li>
              <li><Link href="/citizen/track" className="hover:text-white dark:hover:text-[#1D4ED8]">{text("landingTrackReport")}</Link></li>
              <li><Link href="/citizen/traffic" className="hover:text-white dark:hover:text-[#1D4ED8]">{text("landingSvcTrafficTitle")}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white dark:text-[#102A43]">{text("landingFooterContact")}</h2>
            <p className="mt-3 text-sm leading-6">{text("landingChannel")}</p>
            <p className="mt-3 text-sm leading-6">
              {text("landingEmergencyLead")}{" "}
              <a href="tel:911" className="font-bold text-white underline underline-offset-2 dark:text-[#1D4ED8]">
                911
              </a>
              {text("landingEmergencySuffix")}
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 dark:border-[#d9e2ec]">
          <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-[#9FB3C8] dark:text-[#627D98] sm:px-6">
            © {new Date().getFullYear()} {text("landingBrand")}. {text("landingRights")}
          </p>
        </div>
      </footer>

      {selectedTestimonial && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071525]/70 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveJourney(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="testimonial-dialog-title"
            className="relative w-full max-w-xl rounded-2xl border border-[#d9e2ec] bg-white p-6 shadow-2xl sm:p-8 dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              autoFocus
              onClick={() => setActiveJourney(null)}
              aria-label={text("landingTestimonialClose")}
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#334E68] transition hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1D4ED8] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <h2 id="testimonial-dialog-title" className="mt-3 pr-10 text-2xl font-bold text-[#102A43] dark:text-slate-100">
              {selectedTestimonial.title}
            </h2>
            <div className="mt-4 flex items-center gap-0.5" aria-label={`${selectedTestimonial.rating} ${text("landingOutOfFive")}`}>
              {Array.from({ length: 5 }, (_, starIndex) => (
                <Star
                  key={starIndex}
                  size={17}
                  aria-hidden="true"
                  className={starIndex < selectedTestimonial.rating ? "fill-amber-400 text-amber-500" : "text-slate-300"}
                />
              ))}
              <span className="ml-1 text-sm font-semibold text-slate-600">{selectedTestimonial.rating}/5</span>
            </div>
            <p className="mt-4 rounded-xl bg-[#F4F7FB] p-4 text-sm leading-7 text-[#334E68] dark:bg-slate-800 dark:text-slate-300">
              “{selectedTestimonial.quote}”
            </p>
            <p className="mt-4 text-xs leading-5 text-amber-800 dark:text-amber-300">
              {text("landingTestimonialDisclaimer")}
            </p>
            <Link
              href={selectedTestimonial.href}
              onClick={() => setActiveJourney(null)}
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#078930] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              {text("landingOpenService")}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        </div>
      )}
    </div>
  );
}

function TestimonialCard({
  testimonial,
  index,
  prefersReducedMotion,
  storyLabel,
  readLabel,
  ratingLabel,
  onClick,
}: {
  testimonial: LandingTestimonial;
  index: number;
  prefersReducedMotion: boolean | null;
  storyLabel: string;
  readLabel: string;
  ratingLabel: string;
  onClick: () => void;
}) {
  const cardVariants = {
    hidden: {
      opacity: 1,
    },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.65,
        delay: (index % 3) * 0.12,
        ease: [0.22, 1, 0.36, 1],
        staggerChildren: 0.08,
        delayChildren: 0.1,
      },
    },
  };
  const textVariants = {
    hidden: { opacity: 1, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  return (
    <motion.button
      type="button"
      initial={prefersReducedMotion ? false : "hidden"}
      whileInView={prefersReducedMotion ? undefined : "visible"}
      whileHover={prefersReducedMotion ? undefined : { y: -5, scale: 1.01 }}
      variants={cardVariants}
      viewport={{ once: true, amount: 0.25 }}
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label={`${testimonial.title}. ${readLabel}`}
      className="group flex h-full w-full flex-col rounded-2xl border border-white/60 border-t-4 border-t-emerald-500 bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50 p-6 text-left shadow-lg transition-colors duration-300 hover:border-amber-400 hover:border-t-amber-400 hover:from-amber-50 hover:via-orange-50 hover:to-emerald-50 hover:shadow-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
    >
        <motion.span
          variants={textVariants}
          className="inline-flex w-fit rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 transition-colors group-hover:bg-amber-50 group-hover:text-amber-800"
        >
          {storyLabel}
        </motion.span>
        <motion.span
          variants={textVariants}
          className="mt-4 text-base font-bold text-[#102A43] transition-colors group-hover:tracking-wide group-hover:text-[#1D4ED8]"
        >
          {testimonial.title}
        </motion.span>
        <motion.span
          variants={textVariants}
          className="mt-3 flex items-center gap-0.5"
          aria-label={`${testimonial.rating} ${ratingLabel}`}
        >
          {Array.from({ length: 5 }, (_, starIndex) => (
            <Star
              key={starIndex}
              size={15}
              aria-hidden="true"
              className={starIndex < testimonial.rating ? "fill-amber-400 text-amber-500" : "text-slate-300"}
            />
          ))}
          <span className="ml-1 text-xs font-semibold text-slate-600">{testimonial.rating}/5</span>
        </motion.span>
        <motion.span variants={textVariants} className="mt-2 flex-1 text-sm leading-6 text-[#486581]">
          “{testimonial.quote}”
        </motion.span>
        <motion.span variants={textVariants} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8]">
          {readLabel}
          <ArrowRight size={15} aria-hidden="true" />
        </motion.span>
    </motion.button>
  );
}

function LangButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded px-2.5 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
        active ? "bg-[#102A43] text-white dark:bg-slate-700" : "text-[#334E68] hover:bg-[#F0F4F8] dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      {children}
    </button>
  );
}
