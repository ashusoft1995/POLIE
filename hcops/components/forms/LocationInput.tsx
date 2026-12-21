"use client";

import { useState } from "react";
import { LoaderCircle, MapPin } from "lucide-react";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";
import FormInput from "./FormInput";

interface LocationInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  required?: boolean;
}

interface ReverseGeocodeResult {
  display_name?: string;
  address?: Record<string, string>;
}

function isGeolocationError(error: unknown): error is GeolocationPositionError {
  return typeof error === "object"
    && error !== null
    && "code" in error
    && typeof error.code === "number";
}

function getReadableAddress(result: ReverseGeocodeResult): string {
  const address = result.address;
  if (address) {
    const locality = address.city
      ?? address.town
      ?? address.village
      ?? address.municipality
      ?? address.county;
    const parts = [
      address.road,
      address.neighbourhood ?? address.suburb,
      locality,
      address.state,
      address.country,
    ].filter((part): part is string => Boolean(part));
    const uniqueParts = [...new Set(parts)];
    if (uniqueParts.length) return uniqueParts.join(", ");
  }
  return result.display_name?.trim() ?? "";
}

export default function LocationInput({
  value,
  onChange,
  onBlur,
  error,
  required,
}: LocationInputProps) {
  const { lang } = useTheme();
  const [loading, setLoading] = useState(false);
  const [scanError, setScanError] = useState("");

  async function scanLocation() {
    if (!navigator.geolocation) {
      setScanError(localizeUiLabel("This device does not support location.", lang));
      return;
    }

    setLoading(true);
    setScanError("");
    let position: GeolocationPosition;
    try {
      position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 15_000,
        });
      });
    } catch (error) {
      const message = isGeolocationError(error)
        ? error.code === 1
          ? "Location access was denied. Allow location access and try again."
          : error.code === 3
            ? "Location scan timed out. Try again."
            : "Your location is unavailable. Try again or enter it manually."
        : "Could not scan your location. Please enter it manually.";
      setScanError(localizeUiLabel(message, lang));
      setLoading(false);
      return;
    }

    const coordinates = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
    const accuracy = Math.max(1, Math.round(position.coords.accuracy));
    const gpsLocation = `GPS: ${coordinates} (accuracy ±${accuracy} m)`;
    try {
      const params = new URLSearchParams({
        format: "jsonv2",
        lat: String(position.coords.latitude),
        lon: String(position.coords.longitude),
        zoom: "16",
        addressdetails: "1",
        "accept-language": lang === "am" ? "am,en" : "en",
      });
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
        { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10_000) },
      );
      if (!response.ok) throw new Error("Address lookup failed. Please enter the location manually.");

      const result = await response.json() as ReverseGeocodeResult;
      const address = getReadableAddress(result);
      if (!address) throw new Error("No address was found for this location. Please enter it manually.");
      onChange(`${address} (GPS: ${coordinates}; accuracy ±${accuracy} m)`);
    } catch {
      onChange(gpsLocation);
      setScanError(localizeUiLabel("Address lookup failed. GPS coordinates were filled; enter a place name manually.", lang));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="col-span-2 space-y-2">
      <FormInput
        label="Location"
        required={required}
        placeholder="Where did it happen?"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        error={error}
      />
      <button
        type="button"
        onClick={scanLocation}
        disabled={loading}
        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-semibold text-[var(--navy)] transition hover:border-[var(--green)] hover:text-[var(--green)] disabled:cursor-wait disabled:opacity-60"
      >
        {loading ? <LoaderCircle size={16} className="animate-spin" /> : <MapPin size={16} />}
        {localizeUiLabel(loading ? "Scanning location…" : "Scan current location", lang)}
      </button>
      <p className="text-xs text-[var(--muted)]">
        {localizeUiLabel("Your browser will ask permission. GPS coordinates are sent to OpenStreetMap for the address and included in your report. Use this only if the incident happened where you are now.", lang)}{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          OpenStreetMap
        </a>
      </p>
      {scanError && <p role="alert" className="text-xs font-medium text-red-600">{scanError}</p>}
    </div>
  );
}
