import type { Metadata } from "next";
import localFont from "next/font/local";
import PublicLanding from "@/components/landing/PublicLanding";

const notoSans = localFont({
  src: "./fonts/NotoSans-VF.ttf",
  weight: "100 900",
  variable: "--font-landing",
  display: "swap",
});

const notoEthiopic = localFont({
  src: "./fonts/NotoSansEthiopic-VF.ttf",
  weight: "100 900",
  variable: "--font-ethiopic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HCOPS | Hossana City Online Police Station",
  description:
    "Public page for the Hossana City Online Police Station. Report a crime, track a report, and open citizen services.",
};

export default function HomePage() {
  return (
    <div className={`${notoSans.variable} ${notoEthiopic.variable}`}>
      <PublicLanding />
    </div>
  );
}
