import { Suspense } from "react";
import { LoginFormPage } from "@/components/auth/LoginFormPage";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormPage />
    </Suspense>
  );
}
