"use client";

import { Suspense, useEffect } from "react";
import { LoginFormPage } from "@/components/auth/LoginFormPage";

export default function LoginModal() {
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        window.location.replace("/");
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-950/70 px-3 py-2 backdrop-blur-sm sm:px-6"
      onClickCapture={(event) => {
        if (!(event.target instanceof Element)) return;
        if (event.target.closest("[data-forgot-password-modal]")) return;
        if (!event.target.closest("[data-login-card]")) window.location.replace("/");
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Sign in"
        className="relative my-auto w-full max-w-[380px] overflow-hidden rounded-3xl"
        style={{ maxHeight: "calc(100dvh - 1rem)" }}
      >
        <Suspense fallback={null}>
          <LoginFormPage asModal />
        </Suspense>
      </section>
    </div>
  );
}
