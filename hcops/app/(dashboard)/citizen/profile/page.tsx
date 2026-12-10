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

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setProfile(JSON.parse(saved));
      } else {
        setProfile(DEFAULT_PROFILE);
      }
    } catch {
      setProfile(DEFAULT_PROFILE);
    }
  }, []);

  if (!profile) return null; // wait for localStorage to load

  return (
    <CitizenProfileCard
      initial={profile}
      storageKey={STORAGE_KEY}
    />
  );
}
