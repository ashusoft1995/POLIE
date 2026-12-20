"use client";

import { Suspense } from "react";
import { useRouter } from "next/navigation";
import { LoginFormPage } from "@/components/auth/LoginFormPage";

export default function LoginPage() {
  const router = useRouter();

  return (
    <div
      onClick={(event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (
          target.closest("[data-login-card]") ||
          target.closest("[data-forgot-password-modal]") ||
          target.closest("[data-signup-otp-modal]")
        ) {
          return;
        }
        router.replace("/");
      }}
      className="min-h-screen flex items-center justify-center"
      style={{ background: "radial-gradient(ellipse at 60% 40%, #3b1fa8 0%, #1a0a4a 40%, #0d0520 100%)" }}
    >
      <Suspense fallback={null}>
        <LoginFormPage />
      </Suspense>
    </div>
  );
}
