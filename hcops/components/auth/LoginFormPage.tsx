"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye, EyeOff, AlertCircle, X, Mail, ArrowLeft, CheckCircle, Clock, KeyRound, Lock,
} from "lucide-react";
import {
  loginApi,
  roleDashboardMap,
  forgotPasswordApi,
  verifyOtpApi,
  resetPasswordApi,
  registerCitizenApi,
  resendCitizenRegistrationOtp,
  verifyCitizenRegistrationOtp,
} from "@/lib/api";
import { saveSession, isSessionAlive, clearSession } from "@/lib/session";

const glassInput =
  "w-full px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-white rounded-lg md:rounded-xl outline-none transition-all";
const glassInputStyle = {
  background: "rgba(255,255,255,0.07)",
  border: "1.5px solid rgba(255,255,255,0.15)",
};
const fullNamePattern = /^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^0[79]\d{8}$/;
function onFocusBorder(e: React.FocusEvent<HTMLInputElement>) {
  e.currentTarget.style.border = "1.5px solid rgba(167,139,250,0.7)";
}
function onBlurBorder(e: React.FocusEvent<HTMLInputElement>) {
  e.currentTarget.style.border = "1.5px solid rgba(255,255,255,0.15)";
}

function Blobs() {
  return (
    <>
      <div
        className="pointer-events-none absolute left-[-80px] bottom-[-60px] w-[340px] h-[340px] rounded-full opacity-60 hidden sm:block"
        style={{
          background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute right-[-60px] top-[10%] w-[260px] h-[260px] rounded-full opacity-50 hidden sm:block"
        style={{
          background: "radial-gradient(circle, #6d28d9 0%, transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute left-[10%] top-[-80px] w-[200px] h-[200px] rounded-full opacity-30 hidden sm:block"
        style={{
          background: "radial-gradient(circle, #8b5cf6 0%, transparent 70%)",
        }}
      />
    </>
  );
}
function ForgotPasswordModal({
  onClose,
  onResetComplete,
}: {
  onClose: () => void;
  onResetComplete: (email: string) => void;
}) {
  const [step, setStep] = useState<"email" | "otp" | "reset">("email");
  const [fpEmail, setFpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [fpLoading, setFpLoading] = useState(false);
  const [fpError, setFpError] = useState("");
  const [fpInfo, setFpInfo] = useState("");

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    if (!fpEmail.trim()) return;
    setFpError("");
    setFpLoading(true);
    try {
      const res = await forgotPasswordApi(fpEmail.trim());
      if (res.success) {
        setOtp("");
        setFpInfo(`Enter the 6-digit OTP sent to ${fpEmail.trim()}`);
        setStep("otp");
      } else {
        setFpError(res.message || "Something went wrong.");
      }
    } catch {
      setFpError("Cannot reach server. Try again.");
    } finally {
      setFpLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length !== 6) return;
    setFpError("");
    setFpLoading(true);
    try {
      const res = await verifyOtpApi(fpEmail.trim(), otp.trim());
      if (res.success) {
        setFpInfo("OTP verified. Set your new password.");
        setStep("reset");
      } else {
        setFpError(res.message || "Invalid or expired OTP.");
      }
    } catch {
      setFpError("Cannot reach server. Try again.");
    } finally {
      setFpLoading(false);
    }
  }

  async function handleResendOtp() {
    setFpError("");
    setFpLoading(true);
    try {
      const res = await forgotPasswordApi(fpEmail.trim());
      if (res.success) {
        setOtp("");
        setFpInfo(`A new 6-digit OTP was sent to ${fpEmail.trim()}`);
      } else {
        setFpError(res.message || "Unable to resend OTP.");
      }
    } catch {
      setFpError("Cannot reach server. Try again.");
    } finally {
      setFpLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setFpError("");
    if (newPw.length < 8) {
      setFpError("Password must be at least 8 characters.");
      return;
    }
    if (newPw !== confirmPw) {
      setFpError("Passwords do not match.");
      return;
    }
    setFpLoading(true);
    try {
      const res = await resetPasswordApi(fpEmail.trim(), otp.trim(), newPw);
      if (res.success) {
        onResetComplete(fpEmail.trim());
      } else {
        setFpError(res.message || "Unable to reset password.");
      }
    } catch {
      setFpError("Cannot reach server. Try again.");
    } finally {
      setFpLoading(false);
    }
  }

  return (
    <motion.div
      key="fp-backdrop"
      data-forgot-password-modal
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-3"
      style={{ background: "rgba(5,2,20,0.72)", backdropFilter: "blur(6px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        key="fp-card"
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.96 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative w-full max-w-[320px] rounded-2xl px-5 py-5"
        style={{
          background: "rgba(18, 11, 46, 0.95)",
          backdropFilter: "blur(28px)",
          WebkitBackdropFilter: "blur(28px)",
          border: "1.5px solid rgba(255,255,255,0.16)",
          boxShadow:
            "0 8px 48px 0 rgba(109,40,217,0.45), inset 0 1px 0 rgba(255,255,255,0.12)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close reset password modal"
          className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full text-purple-300 hover:text-white transition-colors"
          style={{ background: "rgba(255,255,255,0.08)" }}
        >
          <X size={14} />
        </button>

        <div className="flex flex-col items-center mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-2 shadow-lg overflow-hidden"
            style={{
              background: "rgba(255,255,255,0.10)",
              border: "1.5px solid rgba(255,255,255,0.18)",
            }}
          >
            <img
              src="/images/hossana-logo.svg"
              alt="Hossana Police"
              className="w-7 h-7 object-contain"
            />
          </div>
          <h2 className="text-[16px] font-bold text-white tracking-tight">
            {step === "email" ? "Reset Password" : step === "otp" ? "Verify OTP" : "New Password"}
          </h2>
          <p className="text-[10px] text-purple-300/75 mt-0.5 text-center">
            {step === "email"
              ? "Enter your email to receive a 6-digit OTP"
              : fpInfo}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {step === "email" && (
            <motion.form
              key="fp-email"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleForgot}
              noValidate
              className="space-y-3"
            >
              <div>
                <label className="block text-[10px] text-purple-200 mb-1 font-medium">
                  Email address
                </label>
                <div className="relative">
                  <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" />
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={fpEmail}
                    onChange={(e) => { setFpEmail(e.target.value); setFpError(""); }}
                    suppressHydrationWarning
                    className="w-full pl-9 pr-3 py-2 text-sm text-white rounded-lg outline-none transition-all"
                    style={glassInputStyle}
                    onFocus={onFocusBorder}
                    onBlur={onBlurBorder}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {fpError && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] text-red-300" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
                  <AlertCircle size={12} className="shrink-0" />
                  {fpError}
                </div>
              )}

              <button
                type="submit"
                disabled={fpLoading || !fpEmail.trim()}
                className="w-full h-9 rounded-lg text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", border: "1px solid rgba(167,139,250,0.4)" }}
              >
                {fpLoading ? "Sending…" : "Send OTP"}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full flex items-center justify-center gap-1.5 text-[10px] text-purple-200 hover:text-white pt-0.5"
              >
                <ArrowLeft size={12} /> Back to Login
              </button>
            </motion.form>
          )}

          {step === "otp" && (
            <motion.form
              key="fp-otp"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleVerifyOtp}
              noValidate
              className="space-y-3"
            >
              <div className="relative">
                <KeyRound size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "").slice(0, 6)); setFpError(""); }}
                  className="w-full pl-9 pr-3 py-2 text-center text-base font-bold tracking-[0.4em] text-white rounded-lg outline-none transition-all"
                  style={glassInputStyle}
                  onFocus={onFocusBorder}
                  onBlur={onBlurBorder}
                  placeholder="000000"
                />
              </div>

              {fpError && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] text-red-300" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
                  <AlertCircle size={12} className="shrink-0" />
                  {fpError}
                </div>
              )}

              <button
                type="submit"
                disabled={fpLoading || otp.length !== 6}
                className="w-full h-9 rounded-lg text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", border: "1px solid rgba(167,139,250,0.4)" }}
              >
                {fpLoading ? "Verifying…" : "Verify OTP"}
              </button>

              <div className="flex items-center justify-between text-[10px] pt-0.5">
                <button
                  type="button"
                  onClick={() => { setStep("email"); setFpError(""); setOtp(""); }}
                  className="text-purple-200/80 hover:text-white underline underline-offset-2"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={fpLoading}
                  onClick={handleResendOtp}
                  className="font-semibold text-white underline underline-offset-2 disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </div>
            </motion.form>
          )}

          {step === "reset" && (
            <motion.form
              key="fp-reset"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleReset}
              noValidate
              className="space-y-2.5"
            >
              <div>
                <label className="block text-[10px] text-purple-200 mb-1 font-medium">
                  New Password (8+ characters)
                </label>
                <div className="relative">
                  <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" />
                  <input
                    type={showPw ? "text" : "password"}
                    required
                    value={newPw}
                    onChange={(e) => { setNewPw(e.target.value); setFpError(""); }}
                    className="w-full pl-9 pr-9 py-2 text-sm text-white rounded-lg outline-none transition-all"
                    style={glassInputStyle}
                    onFocus={onFocusBorder}
                    onBlur={onBlurBorder}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300 hover:text-white"
                  >
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-purple-200 mb-1 font-medium">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" />
                  <input
                    type={showPw ? "text" : "password"}
                    required
                    value={confirmPw}
                    onChange={(e) => { setConfirmPw(e.target.value); setFpError(""); }}
                    className="w-full pl-9 pr-3 py-2 text-sm text-white rounded-lg outline-none transition-all"
                    style={glassInputStyle}
                    onFocus={onFocusBorder}
                    onBlur={onBlurBorder}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {fpError && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] text-red-300" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
                  <AlertCircle size={12} className="shrink-0" />
                  {fpError}
                </div>
              )}

              <button
                type="submit"
                disabled={fpLoading || !newPw || !confirmPw}
                className="w-full h-9 rounded-lg text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", border: "1px solid rgba(167,139,250,0.4)" }}
              >
                {fpLoading ? "Saving…" : "Reset Password"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function SignupOtpModal({
  email,
  otp,
  setOtp,
  resendCountdown,
  verifying,
  resending,
  error,
  success,
  onSubmit,
  onResend,
  onEditDetails,
  onClose,
}: {
  email: string;
  otp: string;
  setOtp: (val: string) => void;
  resendCountdown: number;
  verifying: boolean;
  resending: boolean;
  error: string;
  success: string;
  onSubmit: (e: React.FormEvent) => void;
  onResend: () => void;
  onEditDetails: () => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      key="signup-otp-backdrop"
      data-signup-otp-modal
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-3"
      style={{ background: "rgba(5,2,20,0.72)", backdropFilter: "blur(6px)" }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        key="signup-otp-card"
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.96 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative w-full max-w-[320px] rounded-2xl px-5 py-5"
        style={{
          background: "rgba(18, 11, 46, 0.95)",
          backdropFilter: "blur(28px)",
          WebkitBackdropFilter: "blur(28px)",
          border: "1.5px solid rgba(255,255,255,0.16)",
          boxShadow:
            "0 8px 48px 0 rgba(109,40,217,0.45), inset 0 1px 0 rgba(255,255,255,0.12)",
        }}
      >
        <div className="flex flex-col items-center mb-3.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-2 shadow-lg overflow-hidden"
            style={{
              background: "rgba(255,255,255,0.10)",
              border: "1.5px solid rgba(255,255,255,0.18)",
            }}
          >
            <img
              src="/images/hossana-logo.svg"
              alt="Hossana Police"
              className="w-7 h-7 object-contain"
            />
          </div>
          <p className="text-[11px] text-center text-purple-200/85">
            Enter the code sent to <span className="font-semibold text-white">{email}</span>
          </p>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-3">
          <input
            id="signup-otp"
            aria-label="Six-digit email verification code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
            className="w-full px-3 py-2 text-center text-lg font-bold tracking-[0.4em] text-white rounded-lg outline-none transition-all"
            style={glassInputStyle}
            onFocus={onFocusBorder}
            onBlur={onBlurBorder}
            placeholder="000000"
          />

          <p role="status" className={`text-center text-[10px] ${resendCountdown > 0 ? "text-purple-200/75" : "font-semibold text-red-300"}`}>
            {resendCountdown > 0
              ? `Code expires in ${resendCountdown} seconds.`
              : "Code expired. Resend a new code to continue."}
          </p>

          {success && (
            <div role="status" className="flex items-center gap-2 rounded-lg border border-green-300/30 bg-green-500/15 px-3 py-1.5 text-[10px] text-green-200">
              <CheckCircle size={12} className="shrink-0" />
              {success}
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] text-red-300" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
              <AlertCircle size={12} className="shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={verifying || resending || otp.length !== 6}
            className="w-full h-9 rounded-lg text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", border: "1px solid rgba(167,139,250,0.4)" }}
          >
            {verifying ? (
              <>
                <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Verifying code…
              </>
            ) : "Verify and Create Account"}
          </button>

          <div className="flex items-center justify-between text-[10px] pt-0.5">
            <button
              type="button"
              disabled={verifying || resending}
              onClick={onEditDetails}
              className="text-purple-200/80 hover:text-white underline underline-offset-2"
            >
              Edit details
            </button>
            <button
              type="button"
              disabled={resendCountdown > 0 || verifying || resending}
              onClick={onResend}
              className="font-semibold text-white underline underline-offset-2 disabled:cursor-not-allowed disabled:text-purple-300/50 disabled:no-underline"
            >
              {resending ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Sending…
                </span>
              ) : resendCountdown > 0 ? `Resend in ${resendCountdown}s` : "Resend code"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export function LoginFormPage({ asModal = false }: { asModal?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginFormRef = useRef<HTMLFormElement>(null);
  const [mode, setMode] = useState<"login" | "signup">(() =>
    searchParams.get("mode") === "signup" ? "signup" : "login",
  );
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [signupSubmitted, setSignupSubmitted] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [otpSent, setOtpSent] = useState(false);
  const [registrationEmail, setRegistrationEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resendCountdown, setResendCountdown] = useState(0);
  const [loginPassword, setLoginPassword] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadingAction, setLoadingAction] = useState<
    "login" | "signup" | "verify-signup" | "resend-signup" | null
  >(null);
  const [showForgot, setShowForgot] = useState(false);
  const sessionExpired = searchParams.get("expired") === "1";
  const passwordReset = searchParams.get("passwordReset") === "1";
  const accountActivated = searchParams.get("accountActivated") === "1";
  const showPasswordReset = passwordReset;
  function clearLoginCredentials() {
    setLoginIdentifier("");
    setLoginPassword("");
    loginFormRef.current?.reset();
  }
  const signupFieldErrors = {
    fullName: !fullName.trim()
      ? "Full name is required."
      : !fullNamePattern.test(fullName.trim())
        ? "Use letters, spaces, apostrophes, or hyphens only."
        : "",
    username: username.trim().length < 4 ? "Username must be at least 4 characters." : "",
    email: !emailPattern.test(signupEmail.trim()) ? "Enter a valid email address." : "",
    phone: !phonePattern.test(phone) ? "Use a 10-digit number starting with 09 or 07." : "",
    password: signupPassword.length < 8 ? "Password must be at least 8 characters." : "",
  };
  const formInputClass =
    mode === "signup"
      ? "w-full px-3 py-2 text-sm text-white rounded-lg outline-none transition-all"
      : glassInput;

  // Errors and success messages stay until user acts — no auto-clear timer

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = window.setTimeout(
      () => setResendCountdown((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [resendCountdown]);

  function signupFieldMessage(field: keyof typeof signupFieldErrors) {
    return (signupSubmitted || touchedFields[field]) ? signupFieldErrors[field] : "";
  }

  function signupFieldStyle(field: keyof typeof signupFieldErrors) {
    return signupFieldMessage(field)
      ? { ...glassInputStyle, border: "1.5px solid #f87171" }
      : glassInputStyle;
  }

  function handleSignupFieldBlur(
    field: keyof typeof signupFieldErrors,
    event: React.FocusEvent<HTMLInputElement>,
  ) {
    setTouchedFields((fields) => ({ ...fields, [field]: true }));
    if (signupFieldErrors[field]) {
      event.currentTarget.style.border = "1.5px solid #f87171";
    } else {
      onBlurBorder(event);
    }
  }

  // If already logged in, skip the login page entirely
  useEffect(() => {
    if (searchParams.get("loggedOut") === "1") {
      clearSession();
      return;
    }
    if (isSessionAlive()) {
      const user = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
      const dest = roleDashboardMap[user.role] ?? "/";
      router.replace(dest);
    }
  }, [router, searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "signup") {
      setError("");
      setSuccess("");
      if (!otpSent) {
        setSignupSubmitted(true);
        if (Object.values(signupFieldErrors).some(Boolean)) return;
      } else if (!/^\d{6}$/.test(otp)) {
        setError("Enter the six-digit verification code.");
        return;
      } else if (resendCountdown === 0) {
        setError("The verification code expired. Resend a code to continue.");
        return;
      }

      setLoadingAction(otpSent ? "verify-signup" : "signup");
      try {
        if (otpSent) {
          const result = await verifyCitizenRegistrationOtp({
            email: registrationEmail,
            otp,
          });
          setMode("login");
          setOtpSent(false);
          setSignupPassword("");
          setOtp("");
          setLoginIdentifier(registrationEmail);
          setSuccess(result.message || "Email verified. Your account is ready. Sign in to continue.");
          return;
        }

        const result = await registerCitizenApi({
          fullName: fullName.trim(),
          username: username.trim(),
          email: signupEmail.trim(),
          phone,
          password: signupPassword,
        });
        setRegistrationEmail(signupEmail.trim().toLowerCase());
        setOtpSent(true);
        setOtp("");
        setResendCountdown(result.data?.resendAfterSeconds ?? 60);
        setSuccess(result.message || "A six-digit verification code was sent to your email.");
      } catch (registrationError) {
        const message = registrationError instanceof Error
          ? registrationError.message
          : "Unable to complete sign up. Please try again.";
        setError(
          /already registered|already exists/i.test(message)
            ? "This email or username already exists."
            : message,
        );
      } finally {
        setLoadingAction(null);
      }
      return;
    }

    if (!loginIdentifier.trim() || !loginPassword) {
      setError("Please enter your email and password.");
      return;
    }
    setError("");
    setLoadingAction("login");
    try {
      const res = await loginApi({ identifier: loginIdentifier.trim(), password: loginPassword });
      if (res.success && res.data) {
        const { accessToken, refreshToken, user } = res.data;
        // saveSession writes both sessionStorage AND cookies (for middleware)
        saveSession(accessToken, refreshToken, user);
        clearLoginCredentials();
        sessionStorage.setItem("hcops_welcome_back", "1");
        // replace = login page removed from history → back button can't return here
        router.replace(roleDashboardMap[user.role] ?? "/");
        return;
      }
      setError(res.status === 429
        ? `Too many sign-in attempts. Try again in ${res.retryAfterSeconds ?? 900} seconds.`
        : "Incorrect username or password.");
    } catch (loginError) {
      setError(
        loginError instanceof Error && loginError.name === "TimeoutError"
          ? "The sign-in request timed out. Please try again."
          : "Unable to connect to the sign-in service. Please try again later.",
      );
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleResendSignupOtp() {
    setError("");
    setSuccess("");
    setLoadingAction("resend-signup");
    try {
      const result = await resendCitizenRegistrationOtp(registrationEmail);
      setOtp("");
      setResendCountdown(result.data?.resendAfterSeconds ?? 60);
      setSuccess(result.message || "A new verification code was sent to your email.");
    } catch (resendError) {
      setError(
        resendError instanceof Error
          ? resendError.message
          : "Unable to resend the verification code.",
      );
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <div
      className={`${asModal ? "relative" : "min-h-dvh"} flex items-center justify-center px-3 sm:px-4 overflow-x-hidden overflow-y-auto ${asModal ? "py-2" : "py-3 sm:py-0"}`}
      style={
        asModal
          ? undefined
          : { background: "radial-gradient(ellipse at 60% 40%, #3b1fa8 0%, #1a0a4a 40%, #0d0520 100%)" }
      }
    >
      {/* Hossana City background image */}
      {!asModal && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/hossana-city.webp')" }}
        />
      )}
      {/* Dark overlay so text is readable */}
      {!asModal && (
        <div className="absolute inset-0" style={{ background: "rgba(10, 5, 40, 0.72)" }} />
      )}

      {!asModal && <Blobs />}

      {!showForgot && !(mode === "signup" && otpSent) && <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        data-login-card
        className={`relative ${mode === "signup" ? "w-[min(100%,600px)] max-w-[600px]" : "w-[min(100%,480px)] max-w-[480px]"} max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl sm:rounded-3xl ${mode === "signup"
          ? "px-5 py-4 sm:px-8 sm:py-6"
          : "px-6 py-6 sm:px-10 sm:py-8"
          }`}
        style={{
          maxHeight: `calc(100dvh - ${asModal ? "1rem" : "1.5rem"})`,
          background: "rgba(255,255,255,0.07)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1.5px solid rgba(255,255,255,0.13)",
          boxShadow:
            "0 8px 48px 0 rgba(109,40,217,0.25), inset 0 1px 0 rgba(255,255,255,0.12)",
        }}
      >
        {/* Logo */}
        <div className={`flex flex-col items-center ${mode === "signup" ? "mb-2" : "mb-3 sm:mb-4"}`}>
          <div
            className={`${mode === "signup" ? "w-9 h-9 rounded-lg mb-1.5" : "w-12 sm:w-14 h-12 sm:h-14 rounded-xl sm:rounded-2xl mb-2 sm:mb-3"} flex items-center justify-center shadow-lg overflow-hidden`}
            style={{
              background: "rgba(255,255,255,0.10)",
              border: "1.5px solid rgba(255,255,255,0.18)",
            }}
          >
            <img
              src="/images/hossana-logo.svg"
              alt="Hossana Police"
              className={`${mode === "signup" ? "w-6 h-6" : "w-8 sm:w-10 h-8 sm:h-10"} object-contain`}
            />
          </div>
          <p className={`${mode === "signup" ? "text-[9px]" : "text-[10px] sm:text-[11px]"} font-bold text-purple-300 tracking-[0.18em] uppercase`}>
            Hossana City Police
          </p>
        </div>

        <div className={`${mode === "signup" ? "mb-2" : "mb-5"} grid grid-cols-2 rounded-xl border border-purple-300/20 bg-white/[0.04] p-1`} role="tablist" aria-label="Account options">
          {(["login", "signup"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={mode === tab}
              onClick={() => {
                setMode(tab);
                setError("");
                setSuccess("");
              }}
              className={`min-h-10 rounded-lg px-2 ${mode === "signup" ? "text-[12px]" : "text-sm"} font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300 ${mode === tab
                ? "bg-purple-300/20 text-white shadow-sm"
                : "text-purple-100 hover:bg-white/[0.05] hover:text-white"
                }`}
            >
              {tab === "login" ? "Login" : "Create Account"}
            </button>
          ))}
        </div>

        {mode === "signup" && !otpSent && (
          <div className="mb-2 text-center">
            <h1 className="text-[18px] font-bold tracking-tight text-white">
              Create Citizen Account
            </h1>
            <p className="mt-0.5 text-[10px] text-purple-300/70">
              Sign up for citizen services
            </p>
          </div>
        )}

        {/* Session expired banner */}
        <AnimatePresence>
          {mode === "login" && sessionExpired && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] sm:text-[11px] text-amber-300 mb-3 sm:mb-2"
              style={{
                background: "rgba(217,119,6,0.15)",
                border: "1px solid rgba(217,119,6,0.3)",
              }}
            >
              <Clock size={13} className="shrink-0" />
              Your session expired. Please sign in again.
            </motion.div>
          )}
        </AnimatePresence>

        <form ref={loginFormRef} onSubmit={handleSubmit} noValidate autoComplete="off" className={mode === "signup" ? "space-y-2.5" : "space-y-3 sm:space-y-4"}>
          <div
            className={
              mode === "signup" && !otpSent
                ? "max-h-[240px] overflow-y-auto overscroll-contain space-y-2 pr-1.5"
                : "space-y-3 sm:space-y-4"
            }
            style={
              mode === "signup" && !otpSent
                ? { scrollbarWidth: "thin", scrollbarColor: "rgba(196,181,253,0.45) transparent" }
                : undefined
            }
          >
          {mode === "signup" && !otpSent && (
            <div>
              <label htmlFor="signup-full-name" className="block text-[10px] sm:text-[11px] text-purple-200 mb-1 sm:mb-1.5 font-medium">
                Full Name
              </label>
              <input
                id="signup-full-name"
                type="text"
                autoComplete="name"
                maxLength={100}
                required
                value={fullName}
                aria-invalid={Boolean(signupFieldMessage("fullName"))}
                onChange={(event) => {
                  setFullName(event.target.value);
                  setTouchedFields((fields) => ({ ...fields, fullName: true }));
                  setError("");
                }}
                className={formInputClass}
                style={signupFieldStyle("fullName")}
                onFocus={(event) => {
                  event.currentTarget.style.border = signupFieldMessage("fullName")
                    ? "1.5px solid #f87171"
                    : "1.5px solid rgba(167,139,250,0.7)";
                }}
                onBlur={(event) => handleSignupFieldBlur("fullName", event)}
                placeholder="Your full name"
              />
              {signupFieldMessage("fullName") && (
                <p className="mt-1 text-[10px] text-red-300">{signupFieldMessage("fullName")}</p>
              )}
            </div>
          )}

          {mode === "signup" && !otpSent && (
            <div>
              <label htmlFor="signup-username" className="block text-[10px] sm:text-[11px] text-purple-200 mb-1 sm:mb-1.5 font-medium">
                Username (at least 4 characters)
              </label>
              <input
                id="signup-username"
                type="text"
                autoComplete="username"
                minLength={4}
                maxLength={60}
                required
                value={username}
                aria-invalid={Boolean(signupFieldMessage("username"))}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setTouchedFields((fields) => ({ ...fields, username: true }));
                  setError("");
                }}
                className={formInputClass}
                style={signupFieldStyle("username")}
                onFocus={(event) => {
                  event.currentTarget.style.border = signupFieldMessage("username")
                    ? "1.5px solid #f87171"
                    : "1.5px solid rgba(167,139,250,0.7)";
                }}
                onBlur={(event) => handleSignupFieldBlur("username", event)}
                placeholder="Choose a username"
              />
              {signupFieldMessage("username") && (
                <p className="mt-1 text-[10px] text-red-300">{signupFieldMessage("username")}</p>
              )}
            </div>
          )}

          {/* Email / Username */}
          {(mode === "login" || !otpSent) && <div>
            <label htmlFor="account-email" className="block text-[10px] sm:text-[11px] text-purple-200 mb-1 sm:mb-1.5 font-medium">
              {mode === "login" ? "Email or Username" : "Email"}
            </label>
            <input
              id="account-email"
              name={mode === "login" ? "hcops-login-identifier" : "email"}
              type={mode === "login" ? "text" : "email"}
              autoComplete={mode === "login" ? "off" : "email"}
              maxLength={mode === "signup" ? 60 : undefined}
              required
              value={mode === "login" ? loginIdentifier : signupEmail}
              onChange={(event) => {
                if (mode === "signup") {
                  setSignupEmail(event.target.value);
                  setTouchedFields((fields) => ({ ...fields, email: true }));
                } else {
                  setLoginIdentifier(event.target.value);
                }
                setError("");
              }}
              suppressHydrationWarning
              className={formInputClass}
              style={mode === "signup" ? signupFieldStyle("email") : glassInputStyle}
              aria-invalid={mode === "signup" ? Boolean(signupFieldMessage("email")) : undefined}
              onFocus={(event) => {
                if (mode === "signup") {
                  event.currentTarget.style.border = signupFieldMessage("email")
                    ? "1.5px solid #f87171"
                    : "1.5px solid rgba(167,139,250,0.7)";
                } else {
                  onFocusBorder(event);
                }
              }}
              onBlur={(event) => {
                if (mode === "signup") handleSignupFieldBlur("email", event);
                else onBlurBorder(event);
              }}
              placeholder={mode === "login" ? "admin@hossana.gov.et" : "you@example.com"}
            />
            {mode === "signup" && signupFieldMessage("email") && (
              <p className="mt-1 text-[10px] text-red-300">{signupFieldMessage("email")}</p>
            )}
          </div>}

          {mode === "signup" && !otpSent && (
            <div>
              <label htmlFor="signup-phone" className="block text-[10px] sm:text-[11px] text-purple-200 mb-1 sm:mb-1.5 font-medium">
                Phone (09 or 07, 10 digits)
              </label>
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                pattern="0[79][0-9]{8}"
                maxLength={10}
                required
                value={phone}
                aria-invalid={Boolean(signupFieldMessage("phone"))}
                onChange={(event) => {
                  setPhone(event.target.value.replace(/\D/g, "").slice(0, 10));
                  setTouchedFields((fields) => ({ ...fields, phone: true }));
                  setError("");
                }}
                className={formInputClass}
                style={signupFieldStyle("phone")}
                onFocus={(event) => {
                  event.currentTarget.style.border = signupFieldMessage("phone")
                    ? "1.5px solid #f87171"
                    : "1.5px solid rgba(167,139,250,0.7)";
                }}
                onBlur={(event) => handleSignupFieldBlur("phone", event)}
                placeholder="09XXXXXXXX or 07XXXXXXXX"
              />
              {signupFieldMessage("phone") && (
                <p className="mt-1 text-[10px] text-red-300">{signupFieldMessage("phone")}</p>
              )}
            </div>
          )}

          {mode === "signup" && otpSent && (
            <div>
              <input
                id="signup-otp"
                aria-label="Six-digit email verification code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(event) => {
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                className={`${formInputClass} text-center text-lg tracking-[0.4em]`}
                style={glassInputStyle}
                onFocus={onFocusBorder}
                onBlur={onBlurBorder}
                placeholder="000000"
              />
              <p className="mt-1 text-center text-[10px] text-purple-200/80">
                Enter the code sent to {registrationEmail}
              </p>
              <p role="status" className={`mt-1 text-center text-[10px] ${resendCountdown > 0 ? "text-purple-200/70" : "font-semibold text-red-300"}`}>
                {resendCountdown > 0
                  ? `Code expires in ${resendCountdown} seconds.`
                  : "Code expired. Resend a new code to continue."}
              </p>
              <div className="mt-2 flex items-center justify-center gap-3 text-xs">
                <button
                  type="button"
                  disabled={loadingAction !== null}
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setError("");
                    setSuccess("");
                  }}
                  className="text-purple-200/80 hover:text-white underline underline-offset-2"
                >
                  Edit details
                </button>
                <span className="text-purple-300/40">·</span>
                <button
                  type="button"
                  disabled={resendCountdown > 0 || loadingAction !== null}
                  onClick={handleResendSignupOtp}
                  className="font-semibold text-white underline underline-offset-2 disabled:cursor-not-allowed disabled:text-purple-300/50 disabled:no-underline"
                >
                  {resendCountdown > 0 ? `Resend in ${resendCountdown}s` : "Resend code"}
                </button>
              </div>
            </div>
          )}

          {/* Password */}
          {(mode === "login" || !otpSent) && <div>
            <label className="block text-[10px] sm:text-[11px] text-purple-200 mb-1 sm:mb-1.5 font-medium">
              Password{mode === "signup" ? " (8+ characters)" : ""}
            </label>
            <div className="relative">
              <input
                name={mode === "login" ? "hcops-login-password" : "new-password"}
                type={showPw ? "text" : "password"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={mode === "signup" ? 8 : undefined}
                required
                value={mode === "login" ? loginPassword : signupPassword}
                aria-invalid={mode === "signup" ? Boolean(signupFieldMessage("password")) : undefined}
                onChange={(event) => {
                  if (mode === "signup") {
                    setSignupPassword(event.target.value);
                    setTouchedFields((fields) => ({ ...fields, password: true }));
                  } else {
                    setLoginPassword(event.target.value);
                  }
                  setError("");
                }}
                suppressHydrationWarning
                className={`${formInputClass} pr-10`}
                style={mode === "signup" ? signupFieldStyle("password") : glassInputStyle}
                onFocus={(event) => {
                  if (mode === "signup") {
                    event.currentTarget.style.border = signupFieldMessage("password")
                      ? "1.5px solid #f87171"
                      : "1.5px solid rgba(167,139,250,0.7)";
                  } else {
                    onFocusBorder(event);
                  }
                }}
                onBlur={(event) => {
                  if (mode === "signup") handleSignupFieldBlur("password", event);
                  else onBlurBorder(event);
                }}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? "Hide password" : "Show password"}
                aria-pressed={showPw}
                className="absolute right-3 top-1/2 min-h-11 min-w-11 -translate-y-1/2 text-purple-300 hover:text-white transition-colors"
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {mode === "login" && <div className="mt-1.5 sm:mt-2 text-right">
              <button
                type="button"
                onClick={() => setShowForgot(true)}
                className="text-[10px] sm:text-[11px] font-semibold text-white hover:underline underline-offset-2"
              >
                Forgot Password?
              </button>
            </div>}
            {mode === "signup" && signupFieldMessage("password") && (
              <p className="mt-1 text-[10px] text-red-300">{signupFieldMessage("password")}</p>
            )}
          </div>
          }
          </div>

          <AnimatePresence>
            {(success || (mode === "login" && (showPasswordReset || accountActivated))) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                role="status"
                className="flex items-center gap-2 rounded-lg border border-green-300/30 bg-green-500/15 px-3 py-2 text-[10px] sm:text-[11px] text-green-200"
              >
                <CheckCircle size={13} className="shrink-0" />
                {success || (accountActivated
                  ? "Your officer account is activated. Sign in with your badge number or email and new password."
                  : "Your password was changed. Sign in with your new password.")}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                role="alert"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] sm:text-[11px] text-red-300"
                style={{
                  background: "rgba(239,68,68,0.15)",
                  border: "1px solid rgba(239,68,68,0.3)",
                }}
              >
                <AlertCircle size={12} className="shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login button */}
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={
              loadingAction !== null ||
              (mode === "login" && (!loginIdentifier || !loginPassword)) ||
              (mode === "signup" && otpSent && otp.length !== 6)
            }
            className="w-full h-10 sm:h-11 rounded-lg sm:rounded-xl text-white text-xs sm:text-sm font-bold tracking-wide flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
              boxShadow: "0 4px 20px rgba(139,92,246,0.4)",
              border: "1px solid rgba(167,139,250,0.4)",
            }}
          >
            {(mode === "login" && loadingAction === "login") ||
            (mode === "signup" && otpSent && loadingAction === "verify-signup") ||
            (mode === "signup" && !otpSent && loadingAction === "signup") ? (
              <>
                <span className="w-3 sm:w-3.5 h-3 sm:h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />{" "}
                {mode === "login"
                  ? "Signing in…"
                  : otpSent
                    ? "Verifying code…"
                    : "Signing up…"}
              </>
            ) : (
              mode === "login"
                ? "Sign In"
                : otpSent
                  ? "Verify and Create Account"
                  : "Sign Up"
            )}
          </motion.button>

        </form>
      </motion.div>}

      <AnimatePresence>
        {showForgot && (
          <ForgotPasswordModal
            onClose={() => setShowForgot(false)}
            onResetComplete={() => {
              setShowForgot(false);
              setMode("login");
              setLoginIdentifier("");
              setLoginPassword("");
              setError("");
              setSuccess("Your password was changed. Sign in with your new password.");
            }}
          />
        )}
        {mode === "signup" && otpSent && (
          <SignupOtpModal
            email={registrationEmail}
            otp={otp}
            setOtp={(val) => {
              setOtp(val);
              setError("");
            }}
            resendCountdown={resendCountdown}
            verifying={loadingAction === "verify-signup"}
            resending={loadingAction === "resend-signup"}
            error={error}
            success={success}
            onSubmit={handleSubmit}
            onResend={handleResendSignupOtp}
            onClose={() => {
              setOtpSent(false);
              setOtp("");
              setMode("login");
            }}
            onEditDetails={() => {
              setOtpSent(false);
              setOtp("");
              setError("");
              setSuccess("");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
