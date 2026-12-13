import Link from "next/link";
import { LogoIcon } from "@/components/ui/Logo";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <header className="flex w-full items-center justify-between px-4 py-4 sm:px-8 sm:py-6 lg:px-12">
        <Link href="/" aria-label="Hossana Police home" className="shrink-0">
          <LogoIcon size={44} />
        </Link>
        <Link
          href="/login"
          className="rounded-md px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 sm:px-5"
        >
          Login
        </Link>
      </header>
    </main>
  );
}
