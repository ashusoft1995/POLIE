"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authApi } from "@/lib/api-client";

function ActivateAccountForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function activate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("This activation link is missing its security token. Request a new link from your administrator.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await authApi.activateAccount({ token, password, confirmPassword });
      setSuccess(true);
    } catch (activationError) {
      setError(activationError instanceof Error
        ? activationError.message
        : "Unable to activate your account. The link may have expired or already been used.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-[#102A43]">
          {success ? "Account activated" : "Activate your officer account"}
        </h1>
        {success ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-6 text-[#475569]">
              Your password has been set and your account is ready. You can now sign in with your badge number or email address.
            </p>
            <Link href="/login?accountActivated=1" className="btn-primary flex w-full justify-center">
              Continue to login
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-[#64748B]">
              Set a new password to complete your account activation. This secure link can only be used once and expires after 24 hours.
            </p>
            <form onSubmit={activate} className="mt-6 space-y-4">
              <label className="block text-sm font-medium text-[#334E68]">
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="input mt-1 w-full"
                />
              </label>
              <label className="block text-sm font-medium text-[#334E68]">
                Confirm password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="input mt-1 w-full"
                />
              </label>
              {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                {loading ? "Activating…" : "Set password and activate"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

export default function ActivateAccountPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center">Loading…</main>}>
      <ActivateAccountForm />
    </Suspense>
  );
}
