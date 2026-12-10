"use client";
import CitizenProfileCard from "@/components/dashboard/CitizenProfileCard";

export default function CitizenProfilePage() {
  return (
    <CitizenProfileCard
      initial={{
        name:        "Citizen User",
        email:       "citizen@example.com",
        phone:       "0911000001",
        idNumber:    "ETH-2024-001",
        dateOfBirth: "1990-01-01",
        gender:      "Male",
        address:     "Kebele 01, Hossana Town",
        city:        "Hossana",
        bio:         "Registered citizen of Hossana City Police Station portal.",
      }}
    />
  );
}
