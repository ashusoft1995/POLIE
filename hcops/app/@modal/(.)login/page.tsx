"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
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
        if (event.target === event.currentTarget) router.replace("/");
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Sign in"
        className="relative my-auto w-full max-w-[420px] overflow-y-auto rounded-3xl"
        style={{ maxHeight: "calc(100dvh - 2rem)" }}
      >
        <Suspense fallback={null}>
          <LoginFormPage asModal />
        </Suspense>
      </section>
    </div>
  );
}
