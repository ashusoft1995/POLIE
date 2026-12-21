"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Camera, Save, Edit3, X, User, Mail, Phone, MapPin, Calendar, CreditCard, ArrowLeft } from "lucide-react";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import Modal from "@/components/ui/modal";
import { profileApi } from "@/lib/api-client";
import { compressProfileAvatar, compressProfileAvatarDataUrl } from "@/lib/profile-avatar";

export interface CitizenProfile {
  name: string;
  email: string;
  phone: string;
  idNumber: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  bio: string;
}

type Errors = Partial<Record<keyof CitizenProfile, string>>;

function validate(d: CitizenProfile): Errors {
  const e: Errors = {};
  // Only validate fields the user has actually filled in — all optional
  if (d.name?.trim() && d.name.trim().length < 4)
    e.name = "Name must be at least 4 characters.";
  if (d.email?.trim() && !d.email.includes("@"))
    e.email = "Enter a valid email address.";
  if (d.phone?.trim() && !/^(09|07)\d{8}$/.test(d.phone.replace(/\s/g, "")))
    e.phone = "Phone must start with 09 or 07, 10 digits.";
  return e;
}

interface Props {
  initial: CitizenProfile;
  citizenNumber?: string;
  initialAvatarDataUrl?: string | null;
}

export default function CitizenProfileCard({
  initial,
  citizenNumber,
  initialAvatarDataUrl,
}: Props) {
  const router = useRouter();
  const [profile, setProfile] = useState<CitizenProfile>(initial);
  const [draft, setDraft] = useState<CitizenProfile>(initial);
  const [avatar, setAvatar] = useState<string | null>(initialAvatarDataUrl ?? null);
  const [modalOpen, setModalOpen] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const fileRefModal = useRef<HTMLInputElement>(null);

  const addToast = useCallback((type: ToastMessage["type"], message: string) =>
    setToasts(t => [...t, { id: `${Date.now()}-${Math.random()}`, type, message }]), []);
  const removeToast = useCallback((id: string) =>
    setToasts(t => t.filter(x => x.id !== id)), []);

  useEffect(() => {
    let active = true;
    setAvatar(initialAvatarDataUrl ?? null);
    if (!initialAvatarDataUrl) {
      const legacyAvatar = localStorage.getItem("hcops_citizen_avatar");
      if (legacyAvatar?.startsWith("data:image/")) {
        void compressProfileAvatarDataUrl(legacyAvatar)
          .then(compressed => profileApi.updateAvatar(compressed))
          .then(saved => {
            if (!active) return;
            setAvatar(saved.avatarDataUrl || null);
            localStorage.removeItem("hcops_citizen_avatar");
            window.dispatchEvent(new Event("profile-avatar-updated"));
          })
          .catch(() => {
            if (active) addToast("error", "Could not sync your existing profile photo. Please upload it again.");
          });
      }
    }
    return () => { active = false; };
  }, [addToast, initialAvatarDataUrl]);

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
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

  function set(field: keyof CitizenProfile, value: string) {
    setDraft(d => ({ ...d, [field]: value }));
    if (errors[field]) setErrors(e => { const c = { ...e }; delete c[field]; return c; });
  }

  function openEdit() { setDraft({ ...profile }); setErrors({}); setModalOpen(true); }

  async function handleSave(ev: React.FormEvent) {
    ev.preventDefault();
    const errs = validate(draft);
    if (Object.keys(errs).length > 0) { setErrors(errs); addToast("error", "Please fix the highlighted fields."); return; }
    setSaving(true);
    try {
      const saved = await profileApi.update({
        name: draft.name,
        phone: draft.phone,
        nationalId: draft.idNumber,
        dateOfBirth: draft.dateOfBirth,
        gender: draft.gender,
        address: draft.address,
        city: draft.city,
        bio: draft.bio,
      });
      const updated: CitizenProfile = {
        ...draft,
        name: saved.name || draft.name,
        email: saved.email || draft.email,
        phone: saved.phone || draft.phone,
        idNumber: saved.nationalId || draft.idNumber,
        dateOfBirth: saved.dateOfBirth || draft.dateOfBirth,
        gender: saved.gender || draft.gender,
        address: saved.address || draft.address,
        city: saved.city || draft.city,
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
      setModalOpen(false);
      addToast("success", "Profile updated successfully.");
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  const initials = profile.name.trim()
    ? profile.name.trim().split(" ").filter(Boolean).map(n => n[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  const infoFields: { label: string; key: keyof CitizenProfile; Icon: typeof User }[] = [
    { label: "Full Name", key: "name", Icon: User },
    { label: "Email", key: "email", Icon: Mail },
    { label: "Phone", key: "phone", Icon: Phone },
    { label: "National ID", key: "idNumber", Icon: CreditCard },
    { label: "Date of Birth", key: "dateOfBirth", Icon: Calendar },
    { label: "Gender", key: "gender", Icon: User },
    { label: "Address", key: "address", Icon: MapPin },
    { label: "City", key: "city", Icon: MapPin },
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-2xl space-y-5 pb-8">

        {/* Back button + header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/citizen")}
              className="p-2 rounded-xl border border-[var(--border)] transition-colors hover:bg-[var(--surface)]"
              style={{ backgroundColor: "var(--surface2)", color: "var(--slate)" }}
              aria-label="Back to dashboard"
              title="Back to dashboard"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h2 className="text-xl font-bold" style={{ color: "var(--navy)" }}>My Profile</h2>
              <p className="text-sm mt-0.5" style={{ color: "var(--slate)" }}>Your personal information.</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={openEdit}
            className="btn-primary min-h-11 w-full sm:w-auto"
          >
            <Edit3 size={14} /> Edit Profile
          </motion.button>
        </div>

        {/* Avatar card */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden ring-4 ring-[var(--green-light)]"
                style={{
                  background: avatar ? undefined : "linear-gradient(135deg, var(--green), var(--green-dark))",
                }}
              >
                {avatar ? (
                  <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-extrabold text-white select-none">{initials}</span>
                )}
              </div>
              {/* Camera button */}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Change photo"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full text-white flex items-center justify-center shadow border-2 transition-colors"
                style={{
                  backgroundColor: "var(--green)",
                  borderColor: "var(--card-bg)",
                }}
              >
                <Camera size={12} />
              </button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
            </div>

            {/* Name + badges */}
            <div className="text-center sm:text-left">
              <p className="text-lg font-extrabold" style={{ color: "var(--navy)" }}>{profile.name}</p>
              <p className="text-sm" style={{ color: "var(--slate)" }}>{profile.city}</p>
              {citizenNumber && <p className="mt-1 text-xs font-mono font-semibold" style={{ color: "var(--green)" }}>Citizen ID: {citizenNumber}</p>}
              <div className="flex items-center gap-2 mt-2 justify-center sm:justify-start flex-wrap">
                <span className="badge badge-green">Citizen</span>
                <span className="badge badge-blue">Verified</span>
              </div>
              <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
                Tap the camera icon to change your photo from gallery
              </p>
            </div>
          </div>
        </motion.div>

        {/* Info card */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.07 }} className="card p-4 sm:p-5">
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
                  {profile[key] || "—"}
                </p>
              </div>
            ))}
          </div>
          {profile.bio && (
            <div className="mt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide mb-1" style={{ color: "var(--slate)" }}>Bio</p>
              <p className="p-3 rounded-xl text-sm leading-relaxed" style={{ backgroundColor: "var(--surface2)", color: "var(--charcoal)" }}>
                {profile.bio}
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Edit Profile" size="sm" accent="green">
        <form onSubmit={handleSave} noValidate className="space-y-3">

          {/* Photo upload in modal */}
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--green)" }}>
                <Camera size={12} /> Upload from Gallery
              </button>
              <p className="text-[10px] mt-1" style={{ color: "var(--muted)" }}>JPG, PNG or WebP · max 2 MB</p>
              <input ref={fileRefModal} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Name */}
            <div className="col-span-2">
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>Full Name</label>
              <input type="text" value={draft.name} onChange={e => set("name", e.target.value)}
                className="input text-sm w-full" placeholder="Your full name (optional)" />
              {errors.name && <p className="text-[11px] text-red-500 mt-0.5">{errors.name}</p>}
            </div>

            {/* Email */}
            <div className="col-span-2">
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>Email</label>
              <input type="email" value={draft.email} readOnly
                className="input text-sm w-full" />
              <p className="text-[11px] text-[var(--muted)] mt-0.5">Contact support to change your account email.</p>
            </div>

            {/* Phone */}
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>Phone</label>
              <input type="tel" value={draft.phone} onChange={e => set("phone", e.target.value)}
                className="input text-sm w-full" placeholder="09XXXXXXXX (optional)" />
              {errors.phone && <p className="text-[11px] text-red-500 mt-0.5">{errors.phone}</p>}
            </div>

            {/* National ID */}
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>National ID</label>
              <input type="text" value={draft.idNumber} onChange={e => set("idNumber", e.target.value)}
                className="input text-sm w-full" placeholder="ID number" />
            </div>

            {/* DOB */}
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>Date of Birth</label>
              <input type="date" value={draft.dateOfBirth} onChange={e => set("dateOfBirth", e.target.value)}
                className="input text-sm w-full" />
            </div>

            {/* Gender */}
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>Gender</label>
              <select value={draft.gender} onChange={e => set("gender", e.target.value)} className="input text-sm w-full">
                <option value="">Select…</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Address */}
            <div className="col-span-2">
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>Address</label>
              <input type="text" value={draft.address} onChange={e => set("address", e.target.value)}
                className="input text-sm w-full" placeholder="Street / Kebele (optional)" />
              {errors.address && <p className="text-[11px] text-red-500 mt-0.5">{errors.address}</p>}
            </div>

            {/* City */}
            <div className="col-span-2">
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>City</label>
              <input type="text" value={draft.city} onChange={e => set("city", e.target.value)}
                className="input text-sm w-full" placeholder="Hossana" />
            </div>

            {/* Bio */}
            <div className="col-span-2">
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1" style={{ color: "var(--slate)" }}>Bio</label>
              <textarea rows={2} value={draft.bio} onChange={e => set("bio", e.target.value)}
                className="input text-sm w-full h-auto px-3 py-2 resize-none" placeholder="Short bio (optional)…" />
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
            <button type="button" onClick={() => setModalOpen(false)}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-medium transition-colors"
              style={{ borderColor: "var(--border)", color: "var(--slate)", backgroundColor: "var(--surface2)" }}>
              <X size={14} /> Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 btn-primary">
              {saving ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Saving…
                </span>
              ) : <><Save size={14} /> Save Changes</>}
            </button>
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
