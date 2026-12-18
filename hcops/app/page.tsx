import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Ethiopic } from "next/font/google";
import PublicLanding from "@/components/landing/PublicLanding";

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-landing",
  display: "swap",
});

const notoEthiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["400", "500", "600", "700"],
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
