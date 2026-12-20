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
  return "am";
}

export default function PublicLanding() {
  const { dark, toggleDark } = useTheme();
  const lang = useSyncExternalStore(
    subscribeToLanguageChange,
    getLanguageSnapshot,
    getServerLanguageSnapshot,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const copy = translations[lang];
  const text = (key: CopyKey) => copy[key];
  const fontClass = lang === "am" ? "landing-am" : "landing-en";

  useEffect(() => {
    document.body.style.overflow = menuOpen || activeTestimonial !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, activeTestimonial]);

  useEffect(() => {
    if (activeTestimonial === null) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveTestimonial(null);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [activeTestimonial]);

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
      caseTitle: text("landingTestimonialCrimeCaseTitle"),
      caseDescription: text("landingTestimonialCrimeCase"),
    },
    {
      title: text("landingTestimonialTrafficTitle"),
      quote: text("landingTestimonialTrafficQuote"),
      caseTitle: text("landingTestimonialTrafficCaseTitle"),
      caseDescription: text("landingTestimonialTrafficCase"),
    },
    {
      title: text("landingTestimonialTrackTitle"),
      quote: text("landingTestimonialTrackQuote"),
      caseTitle: text("landingTestimonialTrackCaseTitle"),
      caseDescription: text("landingTestimonialTrackCase"),
    },
  ];
  const selectedTestimonial =
    activeTestimonial === null ? null : testimonials[activeTestimonial];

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
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#home" className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
            <LogoIcon size={44} />
            <span className="min-w-0">
              <span className="block text-sm font-bold leading-tight tracking-wide text-[#102A43] dark:text-slate-100">HCOPS</span>
              <span className="block truncate text-xs text-[#627D98] dark:text-slate-400">{text("landingBrand")}</span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 lg:flex" aria-label={text("landingNavHome")}>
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

          <div className="flex items-center gap-2">
            <div className="hidden items-center rounded-md border border-[#d9e2ec] p-0.5 sm:flex dark:border-slate-700" role="group" aria-label={text("landingLangLabel")}>
              <LangButton active={lang === "en"} onClick={() => setLanguage("en")}>English</LangButton>
              <LangButton active={lang === "am"} onClick={() => setLanguage("am")}>አማርኛ</LangButton>
            </div>
            <button
              type="button"
              onClick={toggleDark}
              aria-label={text(dark ? "landingLightMode" : "landingDarkMode")}
              title={text(dark ? "landingLightMode" : "landingDarkMode")}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#334E68] transition-colors hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <Link
              href="/login"
              className="hidden rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:inline-flex"
            >
              {text("landingLogin")}
            </Link>
            <Link
              href="/login?mode=signup"
              className="hidden rounded-md border border-[#1D4ED8] px-4 py-2 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:inline-flex dark:border-blue-400 dark:text-blue-300 dark:hover:bg-slate-800"
            >
              {text("landingSignup")}
            </Link>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#102A43] hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] lg:hidden dark:text-slate-100 dark:hover:bg-slate-800"
              aria-expanded={menuOpen}
              aria-controls="landing-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}
              <span className="sr-only">{menuOpen ? text("landingCloseMenu") : text("landingOpenMenu")}</span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="landing-menu" className="border-t border-[#d9e2ec] bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-950">
            <nav className="flex flex-col gap-1" aria-label={text("landingNavHome")}>
              {NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-3 text-base font-medium text-[#102A43] hover:bg-[#F0F4F8] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {text(item.key)}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex items-center gap-2" role="group" aria-label={text("landingLangLabel")}>
              <LangButton active={lang === "en"} onClick={() => setLanguage("en")}>English</LangButton>
              <LangButton active={lang === "am"} onClick={() => setLanguage("am")}>አማርኛ</LangButton>
            </div>
            <Link
              href="/login"
              className="mt-4 flex items-center justify-center rounded-md bg-[#1D4ED8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              {text("landingLogin")}
            </Link>
            <Link
              href="/login?mode=signup"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center justify-center rounded-md border border-[#1D4ED8] px-4 py-3 text-sm font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] dark:border-blue-400 dark:text-blue-300 dark:hover:bg-slate-800"
            >
              {text("landingSignup")}
            </Link>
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

        <section id="home" className="scroll-mt-24 bg-[#102A43] text-white">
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

            <aside className="rounded-2xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-sm sm:p-7">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#fcd116]">
                <Shield size={22} aria-hidden />
              </span>
              <h2 className="mt-4 text-xl font-bold">{text("landingQuickAccessTitle")}</h2>
              <p className="mt-2 text-sm leading-6 text-[#D9E2EC]">{text("landingQuickAccessBody")}</p>
              <div className="mt-5 flex items-center gap-3 border-t border-white/15 pt-4 text-sm">
                <MapPin className="shrink-0 text-[#fcd116]" size={17} aria-hidden />
                <div>
                  <p className="text-xs text-[#9FB3C8]">{text("landingAreaLabel")}</p>
                  <p className="font-semibold">{text("landingArea")}</p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <div className="overflow-hidden border-b border-[#d9e2ec] bg-white py-3.5 text-[#102A43] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
          <p className="sr-only">{text("landingTickerAccessible")}</p>
          <motion.div
            aria-hidden="true"
            className="flex w-max items-center"
            animate={prefersReducedMotion ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
          >
            {[0, 1].map((copyIndex) => (
              <div key={copyIndex} className="flex shrink-0 items-center gap-8 px-4">
                {[text("landingReportCrime"), text("landingSvcTrafficTitle"), text("landingTrackReport"), text("landingSignup")].map((item, index) => (
                  <span key={`${copyIndex}-${index}`} className="inline-flex items-center gap-8 text-sm font-semibold">
                    {item}
                    <span className="h-1.5 w-1.5 rounded-full bg-[#078930]" />
                  </span>
                ))}
              </div>
            ))}
          </motion.div>
        </div>

        <section id="about" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-[#102A43] dark:text-slate-100">{text("landingAboutTitle")}</h2>
              <p className="mt-4 text-base leading-7 text-[#486581] dark:text-slate-300">{text("landingAboutLead")}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="rounded-2xl border border-[#d9e2ec] bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-lg font-semibold text-[#102A43] dark:text-slate-100">{text("landingMissionTitle")}</h3>
                <p className="mt-3 text-sm leading-6 text-[#486581] dark:text-slate-300">{text("landingMission")}</p>
              </article>
              <article className="rounded-2xl border border-[#d9e2ec] bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-lg font-semibold text-[#102A43] dark:text-slate-100">{text("landingPurposeTitle")}</h3>
                <p className="mt-3 text-sm leading-6 text-[#486581] dark:text-slate-300">{text("landingPurpose")}</p>
              </article>
            </div>
          </div>
        </section>

        <section id="services" className="scroll-mt-24 bg-white px-4 py-16 sm:px-6 sm:py-20 dark:bg-slate-950">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#102A43] dark:text-slate-100">{text("landingServicesTitle")}</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#486581] dark:text-slate-300">{text("landingServicesLead")}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.href + service.title}
                    className="group flex flex-col rounded-2xl border border-[#d9e2ec] bg-[#F4F7FB] p-6 transition-all hover:-translate-y-1 hover:border-[#1D4ED8]/30 hover:bg-white hover:shadow-lg motion-reduce:transform-none dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#102A43] text-white">
                      <Icon size={20} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-[#102A43] dark:text-slate-100">{service.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-[#486581] dark:text-slate-300">{service.body}</p>
                    <Link
                      href={service.href}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:text-blue-300 dark:hover:text-blue-200"
                    >
                      {service.action}
                      <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="safety" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#102A43] dark:text-slate-100">{text("landingSafetyTitle")}</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-2">
              {safety.map((item, index) => (
                <li key={item.title} className="rounded-2xl border border-[#d9e2ec] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs font-bold tracking-[0.16em] text-[#B45309]">0{index + 1}</p>
                  <h3 className="mt-2 text-lg font-semibold text-[#102A43] dark:text-slate-100">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#486581] dark:text-slate-300">{item.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="how" className="scroll-mt-24 bg-[#102A43] px-4 py-16 text-white sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight">{text("landingHowTitle")}</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#D9E2EC]">{text("landingHowLead")}</p>
            <ol className="mt-8 grid gap-4 md:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm font-bold text-[#fcd116]">{index + 1}</p>
                  <h3 className="mt-3 text-base font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#D9E2EC]">{step.body}</p>
                  <Link href={step.href} className="mt-4 inline-flex text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                    {step.href === "/citizen/track" ? text("landingTrackReport") : step.href === "/login" ? text("landingLogin") : text("landingReportCrime")}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="testimonials" className="scroll-mt-24 bg-white px-4 py-16 sm:px-6 sm:py-20 dark:bg-slate-950">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1D4ED8] dark:text-blue-300">
                  {text("landingTestimonialEyebrow")}
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#102A43] dark:text-slate-100">
                  {text("landingTestimonialTitle")}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#486581] dark:text-slate-300">
                  {text("landingTestimonialIntro")}
                </p>
              </div>
              <div className="rounded-2xl border border-[#d9e2ec] bg-[#F4F7FB] px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#627D98] dark:text-slate-400">
                  {text("landingSampleRating")}
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-3xl font-bold text-[#102A43] dark:text-slate-100">4.0</span>
                  <div>
                    <div className="flex gap-0.5" aria-label={`4 ${text("landingOutOfFive")}`}>
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          size={16}
                          aria-hidden="true"
                          className={index < 4 ? "fill-amber-400 text-amber-500" : "text-slate-300"}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-[#627D98] dark:text-slate-400">{text("landingOutOfFive")}</p>
                  </div>
                </div>
                <p className="mt-3 max-w-xs text-xs leading-5 text-[#627D98] dark:text-slate-400">
                  {text("landingSampleRatingDisclaimer")}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <motion.button
                  key={testimonial.title}
                  type="button"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  onClick={() => setActiveTestimonial(index)}
                  aria-haspopup="dialog"
                  aria-label={`${testimonial.title}. ${text("landingTestimonialOpen")}`}
                  className="flex h-full flex-col rounded-2xl border border-[#d9e2ec] bg-[#F4F7FB] p-6 text-left transition hover:-translate-y-1 hover:border-[#1D4ED8]/40 hover:bg-white hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] motion-reduce:transform-none dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  <span className="inline-flex w-fit rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    {text("landingSampleStory")}
                  </span>
                  <span className="mt-4 flex gap-0.5" aria-hidden="true">
                    {Array.from({ length: 4 }, (_, starIndex) => (
                      <Star key={starIndex} size={15} className="fill-amber-400 text-amber-500" />
                    ))}
                  </span>
                  <span className="mt-3 text-base font-bold text-[#102A43] dark:text-slate-100">{testimonial.title}</span>
                  <span className="mt-2 flex-1 text-sm leading-6 text-[#486581] dark:text-slate-300">
                    “{testimonial.quote}”
                  </span>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] dark:text-blue-300">
                    {text("landingTestimonialOpen")}
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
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
              <div className="p-5">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98] dark:text-slate-400">{text("landingAreaLabel")}</dt>
                <dd className="mt-2 text-base font-semibold text-[#102A43] dark:text-slate-100">{text("landingArea")}</dd>
              </div>
              <div className="p-5">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98] dark:text-slate-400">{text("landingChannelLabel")}</dt>
                <dd className="mt-2 text-sm leading-6 text-[#334E68] dark:text-slate-300">{text("landingChannel")}</dd>
              </div>
              <div className="p-5">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98] dark:text-slate-400">{text("landingAddressLabel")}</dt>
                <dd className="mt-2 text-sm leading-6 text-[#334E68] dark:text-slate-300">{text("landingAddress")}</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>

      <footer className="bg-[#071525] text-[#D9E2EC]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <LogoIcon size={40} />
              <p className="text-sm font-bold text-white">HCOPS</p>
            </div>
            <p className="mt-3 text-sm leading-6">{text("landingBrand")}</p>
            <p className="mt-2 text-sm">{text("landingArea")}</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">{text("landingFooterLinks")}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="hover:text-white">{text(item.key)}</a>
                </li>
              ))}
              <li><Link href="/login" className="hover:text-white">{text("landingLogin")}</Link></li>
              <li><Link href="/login?mode=signup" className="hover:text-white">{text("landingSignup")}</Link></li>
              <li><Link href="/citizen/report" className="hover:text-white">{text("landingReportCrime")}</Link></li>
              <li><Link href="/citizen/track" className="hover:text-white">{text("landingTrackReport")}</Link></li>
              <li><Link href="/citizen/traffic" className="hover:text-white">{text("landingSvcTrafficTitle")}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">{text("landingFooterContact")}</h2>
            <p className="mt-3 text-sm leading-6">{text("landingChannel")}</p>
            <p className="mt-3 text-sm leading-6">{text("landingAddress")}</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-[#9FB3C8] sm:px-6">
            © {new Date().getFullYear()} {text("landingBrand")}. {text("landingRights")}
          </p>
        </div>
      </footer>

      {selectedTestimonial && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071525]/70 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveTestimonial(null);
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
              onClick={() => setActiveTestimonial(null)}
              aria-label={text("landingTestimonialClose")}
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#334E68] transition hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1D4ED8] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <p className="pr-10 text-xs font-bold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-300">
              {text("landingSampleStory")}
            </p>
            <h2 id="testimonial-dialog-title" className="mt-3 pr-10 text-2xl font-bold text-[#102A43] dark:text-slate-100">
              {selectedTestimonial.title}
            </h2>
            <p className="mt-4 rounded-xl bg-[#F4F7FB] p-4 text-sm leading-6 text-[#334E68] dark:bg-slate-800 dark:text-slate-200">
              “{selectedTestimonial.quote}”
            </p>
            <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-[#627D98] dark:text-slate-400">
              {selectedTestimonial.caseTitle}
            </h3>
            <p className="mt-2 text-sm leading-7 text-[#334E68] dark:text-slate-300">
              {selectedTestimonial.caseDescription}
            </p>
            <p className="mt-5 border-t border-[#d9e2ec] pt-4 text-xs leading-5 text-[#627D98] dark:border-slate-700 dark:text-slate-400">
              {text("landingSampleRatingDisclaimer")}
            </p>
          </section>
        </div>
      )}
    </div>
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
