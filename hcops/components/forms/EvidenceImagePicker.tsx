"use client";

import { useRef, useState } from "react";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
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
  const cameraInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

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
      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="environment"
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
          onClick={() => cameraInput.current?.click()}>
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
    </section>
  );
}
