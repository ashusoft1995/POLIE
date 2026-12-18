"use client";
import { useCallback, useEffect, useState } from "react";
import CitizenProfileCard, { CitizenProfile } from "@/components/dashboard/CitizenProfileCard";
import { profileApi } from "@/lib/api-client";

const DEFAULT_PROFILE: CitizenProfile = {
  name: "",
  email: "",
  phone: "",
  idNumber: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  city: "Hossana",
  bio: "",
};

export default function CitizenProfilePage() {
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [citizenNumber, setCitizenNumber] = useState<string>();
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");

  const loadProfile = useCallback(() =>
    profileApi.get().then(saved => {
      const sessionUser = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
      setLoadError("");
      setCitizenNumber(sessionUser.citizenNumber);
      setAvatarDataUrl(saved.avatarDataUrl || null);
      setProfile({
        ...DEFAULT_PROFILE,
        name: saved.name || "",
        email: saved.email || "",
        phone: saved.phone || "",
        idNumber: saved.nationalId || "",
        dateOfBirth: saved.dateOfBirth || "",
        gender: saved.gender || "",
        address: saved.address || "",
        city: saved.city || "",
        bio: saved.bio || "",
      });
    }).catch(error => {
      setLoadError(error instanceof Error ? error.message : "Could not load your profile.");
    }), []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  if (loadError) {
    return (
      <div role="alert" className="card p-5 space-y-3">
        <p className="text-sm text-red-600">{loadError}</p>
        <button type="button" className="btn-primary" onClick={loadProfile}>Retry</button>
      </div>
    );
  }
  if (!profile) return <p className="text-sm text-[var(--muted)]">Loading profile…</p>;

  return (
    <CitizenProfileCard
      initial={profile}
      citizenNumber={citizenNumber}
      initialAvatarDataUrl={avatarDataUrl}
    />
  );
}
