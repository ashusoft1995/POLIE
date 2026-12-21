"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ArrowLeft, KeyRound, Eye, EyeOff, Lock, AlertCircle } from "lucide-react";
import { forgotPasswordApi, verifyOtpApi, resetPasswordApi } from "@/lib/api";

type Step = "email" | "otp" | "reset";

const inputStyle = {
  background: "rgba(255,255,255,0.07)",
  border: "1.5px solid rgba(255,255,255,0.15)",
};

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = (searchParams.get("email") ?? "").trim();
  const [step, setStep] = useState<Step>(() => (initialEmail ? "otp" : "email"));
  const [email, setEmail] = useState(() => initialEmail);
  const [otp, setOtp] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(() =>
    initialEmail ? `Enter the 6-digit OTP sent to ${initialEmail}` : ""
  );

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await forgotPasswordApi(email.trim());
      if (!res.success) {
        setError(res.message || "Unable to send the reset code.");
        return;
      }
      setMessage(`Enter the 6-digit OTP sent to ${email.trim()}`);
      setStep("otp");
    } catch {
      setError("Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await verifyOtpApi(email.trim(), otp.trim());
      if (!res.success) {
        setError(res.message || "Invalid or expired OTP.");
        return;
      }
      setMessage("OTP verified. Set your new password.");
      setStep("reset");
    } catch {
      setError("Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    setError("");
    setLoading(true);
    try {
      const res = await forgotPasswordApi(email.trim());
      if (!res.success) {
        setError(res.message || "Unable to resend the reset code.");
        return;
      }
      setOtp("");
      setMessage(`A new 6-digit OTP was sent to ${email.trim()}`);
      setStep("otp");
    } catch {
      setError("Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (newPw.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPw !== confirmPw) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await resetPasswordApi(email.trim(), otp.trim(), newPw);
      if (!res.success) {
        setError(res.message || "Unable to reset password.");
        return;
      }
      window.location.assign("/login?passwordReset=1");
    } catch {
      setError("Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center overflow-y-auto px-3 py-3"
      style={{ background: "radial-gradient(ellipse at 60% 40%, #3b1fa8 0%, #1a0a4a 45%, #0d0520 100%)" }}
      onClick={(event) => {
        if (event.target === event.currentTarget) router.replace("/login");
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="max-h-[calc(100dvh-1.5rem)] w-full max-w-[320px] overflow-y-auto overscroll-contain rounded-2xl px-4 py-4 sm:px-5 sm:py-5"
        style={{
          background: "rgba(18, 11, 46, 0.92)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1.5px solid rgba(255,255,255,0.16)",
          boxShadow: "0 8px 48px 0 rgba(109,40,217,0.4)",
        }}
      >
        <div className="flex flex-col items-center mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-2 shadow-lg overflow-hidden"
            style={{ background: "rgba(255,255,255,0.10)", border: "1.5px solid rgba(255,255,255,0.18)" }}
          >
            <img src="/images/hossana-logo.svg" alt="Hossana Police" className="w-7 h-7 object-contain" />
          </div>
          <h1 className="text-[16px] font-bold text-white tracking-tight">
            {step === "email" ? "Reset Password" : step === "otp" ? "Verify OTP" : "New Password"}
          </h1>
          <p className="text-[10px] text-purple-300/75 mt-0.5 text-center">
            {step === "email" ? "Enter your email to receive a 6-digit OTP" : message}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {step === "email" && (
            <motion.form
              key="email"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleRequestOtp}
              className="space-y-3"
            >
              <div className="relative">
                <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2 text-sm text-white rounded-lg outline-none"
                  style={inputStyle}
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] text-red-300" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
                  <AlertCircle size={12} className="shrink-0" />
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full h-9 rounded-lg text-white text-xs font-bold disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", border: "1px solid rgba(167,139,250,0.4)" }}
              >
                {loading ? "Sending…" : "Send OTP"}
              </button>
            </motion.form>
          )}

          {step === "otp" && (
            <motion.form
              key="otp"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleVerifyOtp}
              className="space-y-3"
            >
              <div className="relative">
                <KeyRound size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }}
                  placeholder="000000"
                  className="w-full pl-9 pr-3 py-2 text-center text-base font-bold tracking-[0.4em] text-white rounded-lg outline-none"
                  style={inputStyle}
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] text-red-300" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
                  <AlertCircle size={12} className="shrink-0" />
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full h-9 rounded-lg text-white text-xs font-bold disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", border: "1px solid rgba(167,139,250,0.4)" }}
              >
                {loading ? "Verifying…" : "Verify OTP"}
              </button>
              <div className="flex items-center justify-between text-[10px]">
                <button
                  type="button"
                  onClick={() => { setStep("email"); setError(""); setOtp(""); }}
                  className="text-purple-200/80 hover:text-white underline underline-offset-2"
                >
                  Change email
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="font-semibold text-white underline underline-offset-2 disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </div>
            </motion.form>
          )}

          {step === "reset" && (
            <motion.form
              key="reset"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleReset}
              className="space-y-2.5"
            >
              <div className="relative">
                <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" />
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={newPw}
                  onChange={(e) => { setNewPw(e.target.value); setError(""); }}
                  placeholder="New password (8+ chars)"
                  className="w-full pl-9 pr-9 py-2 text-sm text-white rounded-lg outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300 hover:text-white"
                >
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <div className="relative">
                <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" />
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={confirmPw}
                  onChange={(e) => { setConfirmPw(e.target.value); setError(""); }}
                  placeholder="Confirm password"
                  className="w-full pl-9 pr-3 py-2 text-sm text-white rounded-lg outline-none"
                  style={inputStyle}
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] text-red-300" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
                  <AlertCircle size={12} className="shrink-0" />
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading || !newPw || !confirmPw}
                className="w-full h-9 rounded-lg text-white text-xs font-bold disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", border: "1px solid rgba(167,139,250,0.4)" }}
              >
                {loading ? "Saving…" : "Reset Password"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={() => window.location.assign("/login")}
            className="text-[10px] text-purple-200/80 hover:text-white inline-flex items-center gap-1"
          >
            <ArrowLeft size={11} /> Back to Login
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white bg-[#0d0520]">Loading...</div>}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
