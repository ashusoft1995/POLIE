"use client";

import Link from "next/link";
import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { LoginFormPage } from "@/components/auth/LoginFormPage";

export default function LoginModal() {
  const router = useRouter();

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        router.push("/");
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [router]);

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 px-3 py-4 backdrop-blur-sm sm:px-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) router.push("/");
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Sign in"
        className="relative my-auto w-full max-w-[420px] overflow-y-auto rounded-3xl"
        style={{ maxHeight: "calc(100dvh - 2rem)" }}
      >
        <Link
          href="/"
          aria-label="Close sign in"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <X size={18} />
        </Link>
        <Suspense fallback={null}>
          <LoginFormPage asModal />
        </Suspense>
      </section>
    </div>
  );
}
