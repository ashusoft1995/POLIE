"use client";

import { Suspense } from "react";
import { LoginFormPage } from "@/components/auth/LoginFormPage";

export default function LoginPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "radial-gradient(ellipse at 60% 40%, #3b1fa8 0%, #1a0a4a 40%, #0d0520 100%)" }}
    >
      <Suspense fallback={null}>
        <LoginFormPage />
      </Suspense>
    </div>
  );
}
