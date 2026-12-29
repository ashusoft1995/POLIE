"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Camera, Save, Edit3, X, ArrowLeft } from "lucide-react";
import { User, Mail, Phone, MapPin, Shield } from "lucide-react";
import Modal from "@/components/ui/modal";
import FormField from "@/components/ui/FormField";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { validators } from "@/lib/validation";
import { profileApi } from "@/lib/api-client";
import { compressProfileAvatar, compressProfileAvatarDataUrl } from "@/lib/profile-avatar";

export interface ProfileData {
  name: string;
  email: string;
  phone: string;
  badge: string;
  rank: string;
  department: string;
  location: string;
  bio: string;
}

type Errors = Partial<Record<keyof ProfileData, string>>;

function validateProfile(d: ProfileData): Errors {
  const e: Errors = {};
  const name = validators.name(d.name); if (name) e.name = name;
  const email = validators.email(d.email); if (email) e.email = email;
  const phone = validators.phone(d.phone); if (phone) e.phone = phone;
  const badge = validators.badge(d.badge); if (badge) e.badge = badge;
  if (!d.rank) e.rank = "Rank is required.";
  if (!d.department) e.department = "Department is required.";
  if (!d.location || d.location.trim().length < 4) e.location = "Location is required.";
  return e;
}

interface Props {
  initial: ProfileData;
  badgeVariant?: "green" | "blue" | "yellow";
  storageKey?: string; // unique key per role to store avatar in localStorage
  adminControls?: boolean;
}

export default function ProfileCard({ initial, badgeVariant = "green", storageKey = "hcops_profile_avatar", adminControls = false }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const rootSegment = pathname.split("/").filter(Boolean)[0];
  const backHref = rootSegment ? `/${rootSegment}` : "/";
  const [profile, setProfile] = useState<ProfileData>(initial);
  const [draft, setDraft] = useState<ProfileData>(initial);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // separate ref for modal upload vs main card upload
  const fileRefMain = useRef<HTMLInputElement>(null);
  const fileRefModal = useRef<HTMLInputElement>(null);

  const addToast = useCallback(
    (type: ToastMessage["type"], message: string) =>
      setToasts(t => [...t, { id: `${Date.now()}-${Math.random()}`, type, message }]),
    []
  );
  const removeToast = useCallback(
    (id: string) => setToasts(t => t.filter(x => x.id !== id)),
    []
  );

  useEffect(() => {
    let active = true;
    profileApi.get().then(async saved => {
      if (!active) return;
      const loaded: ProfileData = {
        name: saved.name || initial.name,
        email: saved.email || initial.email,
        phone: saved.phone || initial.phone,
        badge: saved.badge || initial.badge,
        rank: saved.rank || initial.rank,
        department: saved.department || initial.department,
        location: saved.location || initial.location,
        bio: saved.bio || initial.bio,
      };
      setProfile(loaded);
      setDraft(loaded);
      setAvatar(saved.avatarDataUrl || null);
      if (!saved.avatarDataUrl) {
        const legacyAvatar = localStorage.getItem(storageKey);
        if (legacyAvatar?.startsWith("data:image/")) {
          try {
            const compressed = await compressProfileAvatarDataUrl(legacyAvatar);
            const avatarProfile = await profileApi.updateAvatar(compressed);
            if (active) {
              setAvatar(avatarProfile.avatarDataUrl || null);
              localStorage.removeItem(storageKey);
              window.dispatchEvent(new Event("profile-avatar-updated"));
            }
          } catch {
            if (active) addToast("error", "Could not sync your existing profile photo. Please upload it again.");
          }
        }
      }
    }).catch(error => {
      if (active) addToast("error", error instanceof Error ? error.message : "Could not load profile from server.");
    });
    return () => { active = false; };
  }, [addToast, initial]);

  async function processPhoto(file: File) {
    if (file.size > 2 * 1024 * 1024) { addToast("error", "Image must be smaller than 2 MB."); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { addToast("error", "Only JPG, PNG, or WebP accepted."); return; }
    try {
      const result = await compressProfileAvatar(file);
      const saved = await profileApi.updateAvatar(result);
      setAvatar(saved.avatarDataUrl || null);
      window.dispatchEvent(new Event("profile-avatar-updated"));
      addToast("success", "Profile photo updated.");
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not save your profile photo.");
    }
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void processPhoto(file);
  }

  async function removePhoto() {
    try {
      await profileApi.updateAvatar(null);
      setAvatar(null);
      localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event("profile-avatar-updated"));
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not remove your profile photo.");
    }
  }

  function set(field: keyof ProfileData, value: string) {
    setDraft(d => ({ ...d, [field]: value }));
    if (errors[field]) setErrors(e => { const c = { ...e }; delete c[field]; return c; });
  }

  function openEdit() { setDraft({ ...profile }); setErrors({}); setModalOpen(true); }

  async function handleSave(ev: React.FormEvent) {
    ev.preventDefault();
    const errs = validateProfile(draft);
    if (Object.keys(errs).length > 0) { setErrors(errs); addToast("error", "Please fix the highlighted fields."); return; }
    setSaving(true);
    try {
      const saved = await profileApi.update(draft);
      const updated: ProfileData = {
        ...draft,
        name: saved.name,
        email: saved.email,
        phone: saved.phone || draft.phone,
        badge: saved.badge || draft.badge,
        rank: saved.rank || draft.rank,
        department: saved.department || draft.department,
        location: saved.location || draft.location,
        bio: saved.bio || draft.bio,
      };
      setProfile(updated);
      setDraft(updated);
      const rawUser = sessionStorage.getItem("hcops_user");
      if (rawUser) {
        const user = JSON.parse(rawUser);
        user.fullName = updated.name;
        user.name = updated.name;
        sessionStorage.setItem("hcops_user", JSON.stringify(user));
      }
      window.dispatchEvent(new Event("profile-updated"));
      window.dispatchEvent(new Event("storage"));
      setModalOpen(false);
      addToast("success", "Profile updated successfully.");
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  const initials = profile.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();

  const infoFields: { label: string; key: keyof ProfileData; Icon: typeof User }[] = [
    { label: "Full Name", key: "name", Icon: User },
    { label: "Email", key: "email", Icon: Mail },
    { label: "Phone", key: "phone", Icon: Phone },
    { label: "Badge No.", key: "badge", Icon: Shield },
    { label: "Rank", key: "rank", Icon: Shield },
    { label: "Department", key: "department", Icon: Shield },
    { label: "Location", key: "location", Icon: MapPin },
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-2xl space-y-5 pb-8">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push(backHref)}
              className={`inline-flex items-center justify-center rounded-xl border border-[var(--border)] transition-colors hover:bg-[var(--surface)] ${adminControls ? "min-h-11 min-w-11" : "p-2"}`}
              style={{ backgroundColor: "var(--surface2)", color: "var(--slate)" }}
              aria-label="Back to dashboard"
              title="Back to dashboard"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h2 className="text-xl font-bold" style={{ color: "var(--navy)" }}>My Profile</h2>
              <p className="text-sm mt-0.5" style={{ color: "var(--slate)" }}>Your account information.</p>
            </div>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={openEdit}
            className={`btn-primary ${adminControls ? "min-h-11" : ""}`}>
            <Edit3 size={14} /> Edit Profile
          </motion.button>
        </div>

        {/* Avatar card */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl shadow-lg overflow-hidden ring-4 ring-[var(--green-light)]">
                {avatar
                  ? <img src={avatar} alt="Profile" className="w-full h-full object-cover block" />
                  : <div className="w-full h-full flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, var(--green), var(--green-dark))" }}>
                    <span className="text-2xl font-extrabold text-white select-none">{initials}</span>
                  </div>
                }
              </div>
              {/* Camera on main card */}
              <button type="button" onClick={() => fileRefMain.current?.click()} aria-label="Change profile photo"
                className={`absolute -bottom-2 -right-2 rounded-full text-white flex items-center justify-center shadow border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green)] ${adminControls ? "w-11 h-11" : "w-7 h-7"}`}
                style={{ backgroundColor: "var(--green)", borderColor: "var(--card-bg)" }}>
                <Camera size={12} />
              </button>
              <input ref={fileRefMain} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
            </div>

            <div className="text-center sm:text-left">
              <p className="text-lg font-extrabold" style={{ color: "var(--navy)" }}>{profile.name}</p>
              <p className="text-sm" style={{ color: "var(--slate)" }}>{profile.rank} · {profile.department}</p>
              <div className="flex items-center gap-2 mt-2 justify-center sm:justify-start flex-wrap">
                <span className={`badge badge-${badgeVariant}`}>{profile.badge}</span>
                <span className="badge badge-blue">Active</span>
              </div>
              {avatar && (
                <button type="button" onClick={() => void removePhoto()} aria-label="Remove profile photo"
                  className={`mt-2 text-[10px] text-red-400 hover:underline ${adminControls ? "min-h-11 px-2" : ""}`}>Remove photo</button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Info card */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="card p-5">
          <h3 className="text-sm font-bold mb-4 pb-3 border-b" style={{ color: "var(--navy)", borderColor: "var(--border)" }}>
            Personal Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {infoFields.map(({ label, key, Icon }) => (
              <div key={key}>
                <p className="text-[10px] font-semibold uppercase tracking-wide flex items-center gap-1 mb-1" style={{ color: "var(--slate)" }}>
                  <Icon size={11} /> {label}
                </p>
                <p className="h-9 flex items-center px-3 rounded-xl text-sm font-medium truncate"
                  style={{ backgroundColor: "var(--surface2)", color: "var(--navy)" }}>
                  {profile[key]}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="text-[10px] font-semibold uppercase tracking-wide mb-1" style={{ color: "var(--slate)" }}>Bio</p>
            <p className="p-3 rounded-xl text-sm leading-relaxed" style={{ backgroundColor: "var(--surface2)", color: "var(--charcoal)" }}>
              {profile.bio || "—"}
            </p>
          </div>
        </motion.div>
      </div>

      {/* ── Edit Modal ──────────────────────────────────── */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Edit Profile" size="sm" accent="blue">
        <form onSubmit={handleSave} noValidate className="space-y-4">

          {/* Photo upload inside modal */}
          <div className="flex items-center gap-4 p-3 rounded-2xl" style={{ backgroundColor: "var(--surface2)" }}>
            <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 ring-2 ring-[var(--green-light)]">
              {avatar
                ? <img src={avatar} alt="Profile" className="w-full h-full object-cover block" />
                : <div className="w-full h-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, var(--green), var(--green-dark))" }}>
                  <span className="text-lg font-extrabold text-white">{initials}</span>
                </div>
              }
            </div>
            <div>
              <p className="text-xs font-semibold mb-1" style={{ color: "var(--navy)" }}>Profile Photo</p>
              <button type="button" onClick={() => fileRefModal.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition-colors"
                style={{ backgroundColor: "var(--green)" }}>
                <Camera size={12} /> Upload from Gallery
              </button>
              <p className="text-[10px] mt-1" style={{ color: "var(--muted)" }}>JPG, PNG or WebP · max 2 MB</p>
              <input ref={fileRefModal} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Full Name" required id="pcName" type="text" placeholder="Min 4 letters"
              value={draft.name} onChange={e => set("name", (e.target as HTMLInputElement).value)}
              error={errors.name} className="sm:col-span-2" />
            <FormField label="Email" required id="pcEmail" type="email" placeholder="user@domain.gov.et"
              value={draft.email} readOnly
              hint="Contact an administrator to change your account email."
              className="sm:col-span-2" />
            <FormField label="Phone" required id="pcPhone" type="tel" placeholder="09XXXXXXXX"
              value={draft.phone} onChange={e => set("phone", (e.target as HTMLInputElement).value)}
              error={errors.phone} hint="09 or 07, 10 digits" />
            <FormField label="Badge No." required id="pcBadge" type="text" placeholder="DET-001"
              value={draft.badge} onChange={e => set("badge", (e.target as HTMLInputElement).value)}
              error={errors.badge} />
            <FormField label="Rank" required id="pcRank" type="text" placeholder="Detective Sergeant"
              value={draft.rank} onChange={e => set("rank", (e.target as HTMLInputElement).value)}
              error={errors.rank} />
            <FormField label="Department" required id="pcDept" type="text" placeholder="CID"
              value={draft.department} onChange={e => set("department", (e.target as HTMLInputElement).value)}
              error={errors.department} />
            <FormField label="Location" required id="pcLoc" type="text" placeholder="Hossana City"
              value={draft.location} onChange={e => set("location", (e.target as HTMLInputElement).value)}
              error={errors.location} className="sm:col-span-2" />
            <div className="sm:col-span-2">
              <label htmlFor="profile-bio" className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>Bio</label>
              <textarea id="profile-bio" rows={2} value={draft.bio} onChange={e => set("bio", e.target.value)}
                className="input h-auto px-3 py-2 resize-none text-sm w-full" placeholder="Short bio…" />
            </div>
          </div>

          <div className="flex gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
            <button type="button" onClick={() => setModalOpen(false)}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-medium transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--slate)", backgroundColor: "var(--surface2)" }}>
              <X size={13} /> Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 btn-primary">
              {saving
                ? <span className="flex items-center gap-2"><svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>Saving…</span>
                : <><Save size={14} /> Save Changes</>
              }
            </button>
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
