"use client";
/**
 * Shared settings shell — used by every role dashboard.
 * Pass role-specific notification labels via `notifLabels`.
 */
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Bell, Shield, Globe, Moon, Sun, Save, KeyRound } from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { languages, localizeUiLabel } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import ChangePasswordModal from "@/components/ui/ChangePasswordModal";
import { preferencesApi } from "@/lib/api-client";

interface NotifLabel { key: string; label: string; sub: string }

interface Props {
  notifLabels?: NotifLabel[];
  adminControls?: boolean;
}

function SettingSection({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .35 }} className="card p-5">
      <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-[var(--border)]">
        <div className="p-2 rounded-xl bg-[var(--green-light)]">
          <Icon size={16} className="text-[var(--green)]" />
        </div>
        <h3 className="text-sm font-bold text-[var(--navy)]">{localizeUiLabel(title, useTheme().lang)}</h3>
      </div>
      {children}
    </motion.div>
  );
}

function Toggle({ label, sub, checked, onChange, adminControls }: { label: string; sub?: string; checked: boolean; onChange: () => void; adminControls?: boolean }) {
  const { lang } = useTheme();
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 border-b border-[var(--border)] last:border-0">
      <div>
        <p className="text-sm font-medium text-[var(--navy)]">{localizeUiLabel(label, lang)}</p>
        {sub && <p className="text-xs text-[var(--muted)] mt-0.5">{localizeUiLabel(sub, lang)}</p>}
      </div>
      <button type="button" role="switch" aria-label={localizeUiLabel(label, lang)} aria-checked={checked} onClick={onChange}
        className={`inline-flex shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green)] ${adminControls ? "h-11 w-11" : "h-6 w-11"}`}>
        <span className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${checked ? "bg-[var(--green)]" : "bg-[var(--border)]"}`}>
          <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${checked ? "translate-x-6" : "translate-x-1"}`} />
        </span>
      </button>
    </div>
  );
}

const DEFAULT_NOTIFS: NotifLabel[] = [
  { key: "email", label: "Email Notifications", sub: "Receive updates via email" },
  { key: "browser", label: "Browser Notifications", sub: "Show desktop alerts" },
  { key: "assignments", label: "Assignment Alerts", sub: "Notify on new case or task assignments" },
  { key: "system", label: "System Alerts", sub: "Maintenance and security notices" },
];

export default function SettingsShell({ notifLabels = DEFAULT_NOTIFS, adminControls = false }: Props) {
  const { dark, toggleDark, lang, setLang } = useTheme();
  const label = (text: string) => localizeUiLabel(text, lang);
  const [notifs, setNotifs] = useState<Record<string, boolean>>(
    Object.fromEntries(notifLabels.map(n => [n.key, true]))
  );
  const [pwOpen, setPwOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [saving, setSaving] = useState(false);

  const addToast = useCallback((type: ToastMessage["type"], message: string) =>
    setToasts(t => [...t, { id: `${Date.now()}`, type, message }]), []);
  const removeToast = useCallback((id: string) =>
    setToasts(t => t.filter(x => x.id !== id)), []);

  useEffect(() => {
    let active = true;
    preferencesApi.get().then(saved => {
      if (active) setNotifs(current => ({ ...current, ...saved.notifications }));
    }).catch(error => {
      if (active) addToast("error", error instanceof Error ? error.message : "Could not load preferences.");
    });
    return () => { active = false; };
  }, [addToast]);

  async function saveSettings() {
    setSaving(true);
    try {
      await preferencesApi.update({
        darkMode: dark,
        language: lang,
        notifications: notifs,
      });
      addToast("success", "Settings saved successfully.");
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="mx-auto w-full max-w-2xl space-y-5 pb-8">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">{label("Settings")}</h2>
          <p className="text-sm text-[var(--slate)] mt-0.5">{label("Manage your preferences and account security.")}</p>
        </div>

        {/* Appearance */}
        <SettingSection title={label("Appearance")} icon={dark ? Moon : Sun}>
          <Toggle label={label("Dark Mode")} sub={label("Switch between light and dark interface")} checked={dark} onChange={toggleDark} adminControls={adminControls} />
        </SettingSection>

        {/* Language */}
        <SettingSection title={label("Language")} icon={Globe}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {languages.map(l => (
              <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => setLang(l.code as Lang)}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border-2 p-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green)] ${adminControls ? "min-h-16" : ""} ${lang === l.code ? "border-[var(--green)] bg-[var(--green-light)]" : "border-[var(--border)] hover:border-[var(--green)]"}`}>
                <span className="text-base font-bold text-[var(--navy)]">{l.native}</span>
                <span className="text-xs text-[var(--slate)]">{l.label}</span>
                {lang === l.code && <span className="badge badge-green text-[10px] mt-0.5">{label("Active")}</span>}
              </button>
            ))}
          </div>
        </SettingSection>

        {/* Notifications */}
        <SettingSection title={label("Notifications")} icon={Bell}>
          {notifLabels.map(n => (
            <Toggle key={n.key} label={n.label} sub={n.sub}
              checked={notifs[n.key] ?? true}
              adminControls={adminControls}
              onChange={() => setNotifs(s => ({ ...s, [n.key]: !s[n.key] }))} />
          ))}
        </SettingSection>

        {/* Security */}
        <SettingSection title={label("Security")} icon={Shield}>
          <div className="flex items-center justify-between gap-4 py-2">
            <div>
              <p className="text-sm font-medium text-[var(--navy)]">{label("Change Password")}</p>
              <p className="text-xs text-[var(--muted)] mt-0.5">{label("Update your account password. Use a strong, unique password.")}</p>
            </div>
            <button type="button" onClick={() => setPwOpen(true)}
              className={`flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 text-sm font-medium text-[var(--charcoal)] transition-colors hover:border-[var(--green)] hover:text-[var(--green)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green)] shrink-0 ${adminControls ? "min-h-11" : "py-2"}`}>
              <KeyRound size={14} /> {label("Change")}
            </button>
          </div>
        </SettingSection>

        <div className="flex justify-end">
          <button onClick={saveSettings} disabled={saving} aria-busy={saving}
            className={`btn-primary ${adminControls ? "min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green)]" : ""}`}>
            <Save size={14} /> {label(saving ? "Saving…" : "Save Settings")}
          </button>
        </div>
      </div>

      <ChangePasswordModal isOpen={pwOpen} onClose={() => setPwOpen(false)} />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
