"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  FileSearch,
  Info,
  MapPin,
  Menu,
  Shield,
  ShieldAlert,
  X,
} from "lucide-react";
import { LogoIcon } from "@/components/ui/Logo";
import i18n, { translations, type Lang } from "@/lib/i18n";

const NAV = [
  { href: "#home", key: "landingNavHome" },
  { href: "#about", key: "landingNavAbout" },
  { href: "#services", key: "landingNavServices" },
  { href: "#contact", key: "landingNavContact" },
] as const;

type CopyKey = keyof typeof translations.en;

function resolveLang(value: string | undefined): Lang {
  return value?.toLowerCase().startsWith("en") ? "en" : "am";
}

export default function PublicLanding() {
  const [lang, setLang] = useState<Lang>("am");
  const [menuOpen, setMenuOpen] = useState(false);
  const copy = translations[lang];
  const text = (key: CopyKey) => copy[key];
  const fontClass = lang === "am" ? "landing-am" : "landing-en";

  useEffect(() => {
    setLang(resolveLang(i18n.resolvedLanguage || i18n.language));
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function setLanguage(next: Lang) {
    setLang(next);
    void i18n.changeLanguage(next);
    localStorage.setItem("preferredLanguage", next);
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

  return (
    <div className={`${fontClass} bg-[#F4F7FB] text-[#243B53]`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-[#102A43] focus:shadow-lg"
      >
        {text("landingSkip")}
      </a>

      <div className="h-1 bg-gradient-to-r from-[#078930] via-[#fcd116] to-[#da121a]" aria-hidden />

      <header className="sticky top-0 z-40 border-b border-[#d9e2ec] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#home" className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
            <LogoIcon size={44} />
            <span className="min-w-0">
              <span className="block text-sm font-bold leading-tight tracking-wide text-[#102A43]">HCOPS</span>
              <span className="block truncate text-xs text-[#627D98]">{text("landingBrand")}</span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 lg:flex" aria-label={text("landingNavHome")}>
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#334E68] transition-colors hover:text-[#1D4ED8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
              >
                {text(item.key)}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden items-center rounded-md border border-[#d9e2ec] p-0.5 sm:flex" role="group" aria-label={text("landingLangLabel")}>
              <LangButton active={lang === "en"} onClick={() => setLanguage("en")}>English</LangButton>
              <LangButton active={lang === "am"} onClick={() => setLanguage("am")}>አማርኛ</LangButton>
            </div>
            <Link
              href="/login"
              className="hidden rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:inline-flex"
            >
              {text("landingLogin")}
            </Link>
            <Link
              href="/login?mode=signup"
              className="hidden rounded-md border border-[#1D4ED8] px-4 py-2 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:inline-flex"
            >
              {text("landingSignup")}
            </Link>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#102A43] hover:bg-[#F0F4F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] lg:hidden"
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
          <div id="landing-menu" className="border-t border-[#d9e2ec] bg-white px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label={text("landingNavHome")}>
              {NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-3 text-base font-medium text-[#102A43] hover:bg-[#F0F4F8]"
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
              className="mt-2 flex items-center justify-center rounded-md border border-[#1D4ED8] px-4 py-3 text-sm font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
            >
              {text("landingSignup")}
            </Link>
          </div>
        )}
      </header>

      <main id="main">
        <section id="home" className="relative isolate overflow-hidden bg-[#102A43] text-white scroll-mt-24">
          <div className="absolute inset-0" aria-hidden>
            <Image
              src="/images/hossana-city.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#071525] via-[#102A43]/92 to-[#102A43]/45" />
          </div>

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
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

            <aside className="rounded-2xl border border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur-sm">
              <div className="overflow-hidden rounded-xl">
                <Image
                  src="/images/hossana-city.webp"
                  alt="Hossana city centre"
                  width={960}
                  height={640}
                  className="h-52 w-full object-cover sm:h-64"
                />
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 shrink-0 text-[#fcd116]" size={16} aria-hidden />
                  <div>
                    <dt className="text-[#9FB3C8]">{text("landingAreaLabel")}</dt>
                    <dd className="font-semibold">{text("landingArea")}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="mt-0.5 shrink-0 text-[#fcd116]" size={16} aria-hidden />
                  <div>
                    <dt className="text-[#9FB3C8]">HCOPS</dt>
                    <dd className="font-semibold">{text("landingBrand")}</dd>
                  </div>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-[#102A43]">{text("landingAboutTitle")}</h2>
              <p className="mt-4 text-base leading-7 text-[#486581]">{text("landingAboutLead")}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="rounded-2xl border border-[#d9e2ec] bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                <h3 className="text-lg font-semibold text-[#102A43]">{text("landingMissionTitle")}</h3>
                <p className="mt-3 text-sm leading-6 text-[#486581]">{text("landingMission")}</p>
              </article>
              <article className="rounded-2xl border border-[#d9e2ec] bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                <h3 className="text-lg font-semibold text-[#102A43]">{text("landingPurposeTitle")}</h3>
                <p className="mt-3 text-sm leading-6 text-[#486581]">{text("landingPurpose")}</p>
              </article>
            </div>
          </div>
        </section>

        <section id="services" className="scroll-mt-24 bg-white px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#102A43]">{text("landingServicesTitle")}</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#486581]">{text("landingServicesLead")}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.href + service.title}
                    className="group flex flex-col rounded-2xl border border-[#d9e2ec] bg-[#F4F7FB] p-6 transition-all hover:-translate-y-1 hover:border-[#1D4ED8]/30 hover:bg-white hover:shadow-lg motion-reduce:transform-none"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#102A43] text-white">
                      <Icon size={20} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-[#102A43]">{service.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-[#486581]">{service.body}</p>
                    <Link
                      href={service.href}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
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
            <h2 className="text-3xl font-bold tracking-tight text-[#102A43]">{text("landingSafetyTitle")}</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-2">
              {safety.map((item, index) => (
                <li key={item.title} className="rounded-2xl border border-[#d9e2ec] bg-white p-6">
                  <p className="text-xs font-bold tracking-[0.16em] text-[#B45309]">0{index + 1}</p>
                  <h3 className="mt-2 text-lg font-semibold text-[#102A43]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#486581]">{item.body}</p>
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

        <section id="contact" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_1fr]">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-[#102A43]">{text("landingContactTitle")}</h2>
              <p className="mt-4 text-base leading-7 text-[#486581]">{text("landingContactLead")}</p>
              <Link
                href="/login"
                className="mt-6 inline-flex rounded-md bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                {text("landingGoLogin")}
              </Link>
            </div>
            <dl className="divide-y divide-[#d9e2ec] rounded-2xl border border-[#d9e2ec] bg-white">
              <div className="p-5">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98]">{text("landingAreaLabel")}</dt>
                <dd className="mt-2 text-base font-semibold text-[#102A43]">{text("landingArea")}</dd>
              </div>
              <div className="p-5">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98]">{text("landingChannelLabel")}</dt>
                <dd className="mt-2 text-sm leading-6 text-[#334E68]">{text("landingChannel")}</dd>
              </div>
              <div className="p-5">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#627D98]">{text("landingAddressLabel")}</dt>
                <dd className="mt-2 text-sm leading-6 text-[#334E68]">{text("landingAddress")}</dd>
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
        active ? "bg-[#102A43] text-white" : "text-[#334E68] hover:bg-[#F0F4F8]"
      }`}
    >
      {children}
    </button>
  );
}
