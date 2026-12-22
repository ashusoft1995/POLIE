"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Trash2, X } from "lucide-react";
import NextImage from "next/image";

export interface EvidenceImageUpload {
  fileName: string;
  contentType: string;
  dataUrl: string;
}

interface Props {
  images: EvidenceImageUpload[];
  onChange: (images: EvidenceImageUpload[]) => void;
}

const MAX_IMAGES = 3;
const MAX_INPUT_BYTES = 20 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 5 * 1024 * 1024;
const MAX_TOTAL_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read the selected image."));
    };
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(blob);
  });
}

async function prepareImage(file: File): Promise<EvidenceImageUpload> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error(`${file.name}: choose a JPEG, PNG, or WebP image.`);
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error(`${file.name}: images must be smaller than 20 MB.`);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error(`Could not open ${file.name}.`));
      image.src = objectUrl;
    });

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image processing is unavailable in this browser.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const compressed = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );
    if (!compressed) throw new Error(`Could not process ${file.name}.`);
    if (compressed.size > MAX_OUTPUT_BYTES) {
      throw new Error(`${file.name}: the compressed image is still larger than 5 MB.`);
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "evidence";
    return {
      fileName: `${baseName}.jpg`,
      contentType: "image/jpeg",
      dataUrl: await readAsDataUrl(compressed),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function EvidenceImagePicker({ images, onChange }: Props) {
  const deviceInput = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraAttempt, setCameraAttempt] = useState(0);

  useEffect(() => {
    if (!cameraOpen) return;

    let active = true;
    async function startCamera() {
      try {
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
          throw new Error("Live camera needs a secure HTTPS connection. Open this site using its HTTPS address, or choose a saved photo.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" } },
        });
        if (!active) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (cause) {
        if (!active) return;
        const name = cause instanceof DOMException ? cause.name : "";
        const message = name === "NotAllowedError" || name === "SecurityError"
          ? "Camera permission is blocked. Allow camera access for this site in your browser or device settings, then tap Try camera again."
          : name === "NotFoundError"
            ? "No camera was found on this device."
            : name === "NotReadableError"
              ? "The camera is busy in another app. Close that app and try again."
              : cause instanceof Error
                ? cause.message
                : "Could not start the camera. Check camera permission and try again.";
        setCameraError(message);
      }
    }

    void startCamera();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    };
  }, [cameraAttempt, cameraOpen]);

  async function addFiles(files: File[]) {
    if (!files.length) return;
    setError("");

    if (images.length + files.length > MAX_IMAGES) {
      setError(`You can attach up to ${MAX_IMAGES} images.`);
      return;
    }

    setProcessing(true);
    try {
      const prepared = await Promise.all(files.map(prepareImage));
      const nextImages = [...images, ...prepared];
      const totalBytes = nextImages.reduce((total, image) => {
        const base64 = image.dataUrl.split(",", 2)[1] ?? "";
        const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
        return total + Math.floor(base64.length * 3 / 4) - padding;
      }, 0);
      if (totalBytes > MAX_TOTAL_BYTES) {
        setError("Evidence images must total no more than 10 MB.");
        return;
      }
      onChange(nextImages);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not process the selected image.");
    } finally {
      setProcessing(false);
    }
  }

  async function capturePhoto() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError("The camera is still starting. Please try again in a moment.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("Photo capture is unavailable in this browser.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const photo = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!photo) {
      setCameraError("Could not capture the photo. Please try again.");
      return;
    }

    await addFiles([new File([photo], `evidence-${Date.now()}.jpg`, { type: "image/jpeg" })]);
    setCameraOpen(false);
  }

  return (
    <section className="space-y-2 rounded-xl border border-[var(--border)] p-3">
      <div>
        <h3 className="text-sm font-semibold text-[var(--navy)]">Evidence photos (optional)</h3>
        <p className="text-xs text-[var(--muted)]">Attach up to 3 JPEG, PNG, or WebP images.</p>
      </div>

      <input
        ref={deviceInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        onChange={event => {
          void addFiles(Array.from(event.currentTarget.files ?? []));
          event.currentTarget.value = "";
        }}
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-secondary px-3 py-2 text-xs" disabled={processing || images.length >= MAX_IMAGES}
          onClick={() => deviceInput.current?.click()}>
          <ImagePlus size={14} /> Choose from device
        </button>
        <button type="button" className="btn-secondary px-3 py-2 text-xs" disabled={processing || images.length >= MAX_IMAGES}
          onClick={() => { setCameraError(""); setCameraOpen(true); }}>
          <Camera size={14} /> Take photo
        </button>
        {processing && <span role="status" className="self-center text-xs text-[var(--muted)]">Preparing image…</span>}
      </div>

      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

      {images.length > 0 && (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {images.map((image, index) => (
            <li key={`${image.fileName}-${index}`} className="flex min-w-0 items-center gap-2 rounded-lg bg-[var(--surface2)] p-2">
              <NextImage src={image.dataUrl} alt="" width={40} height={40} unoptimized
                className="h-10 w-10 shrink-0 rounded-md object-cover" />
              <span className="min-w-0 flex-1 truncate text-xs text-[var(--charcoal)]">{image.fileName}</span>
              <button type="button" aria-label={`Remove ${image.fileName}`} className="rounded p-1 text-[var(--muted)] hover:text-red-600"
                onClick={() => onChange(images.filter((_, itemIndex) => itemIndex !== index))}>
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {cameraOpen && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Take an evidence photo">
          <div className="w-full max-w-xl rounded-2xl bg-[var(--card-bg)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-[var(--navy)]">Take an evidence photo</h4>
              <button type="button" onClick={() => setCameraOpen(false)} aria-label="Close camera" className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface2)]">
                <X size={18} />
              </button>
            </div>
            <video ref={videoRef} autoPlay playsInline muted className="max-h-[65vh] w-full rounded-xl bg-black object-contain" />
            {cameraError && (
              <div role="alert" className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-red-600">
                <span>{cameraError}</span>
                <button type="button" onClick={() => { setCameraError(""); setCameraAttempt(value => value + 1); }} className="font-semibold underline">
                  Try camera again
                </button>
              </div>
            )}
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" onClick={() => setCameraOpen(false)} className="btn-secondary px-3 py-2 text-xs">Cancel</button>
              <button type="button" onClick={() => void capturePhoto()} disabled={processing || Boolean(cameraError)} className="btn-primary px-3 py-2 text-xs">
                <Camera size={14} /> Capture photo
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
