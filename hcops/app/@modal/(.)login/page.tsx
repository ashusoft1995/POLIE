"use client";

import { Suspense } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoginFormPage } from "@/components/auth/LoginFormPage";

export default function LoginModal() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname !== "/login") return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-950/70 px-3 py-2 backdrop-blur-sm sm:px-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) router.replace("/");
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Account access"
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
