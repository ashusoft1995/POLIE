"use client";
import { useEffect, useState } from "react";
import CitizenProfileCard, { CitizenProfile } from "@/components/dashboard/CitizenProfileCard";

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

const STORAGE_KEY = "hcops_citizen_profile";

export default function CitizenProfilePage() {
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [storageKey, setStorageKey] = useState(STORAGE_KEY);
  const [citizenNumber, setCitizenNumber] = useState<string>();

  useEffect(() => {
    try {
      const sessionUser = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
      setCitizenNumber(sessionUser.citizenNumber);
      const scope = encodeURIComponent(
        sessionUser.id?.toString() || sessionUser.email?.trim().toLowerCase() || sessionUser.username?.trim() || "citizen"
      );
      const key = `${STORAGE_KEY}:${scope}`;
      setStorageKey(key);
      const saved = localStorage.getItem(key);
      if (saved) {
        setProfile(JSON.parse(saved));
      } else {
        setProfile({
          ...DEFAULT_PROFILE,
          name: sessionUser.fullName ?? sessionUser.name ?? "",
          email: sessionUser.email ?? "",
          phone: "",
        });
      }
    } catch {
      setProfile(DEFAULT_PROFILE);
    }
  }, []);

  if (!profile) return null; // wait for localStorage to load

  return (
    <CitizenProfileCard
      initial={profile}
      storageKey={storageKey}
      citizenNumber={citizenNumber}
    />
  );
}
