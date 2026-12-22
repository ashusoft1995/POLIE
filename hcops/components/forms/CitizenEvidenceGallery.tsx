import Image from "next/image";

export interface CitizenEvidenceImage {
  fileName: string;
  contentType: string;
  imageData: string;
}

interface Props {
  images?: CitizenEvidenceImage[];
}

export default function CitizenEvidenceGallery({ images }: Props) {
  if (!images?.length) return null;

  return (
    <div className="rounded-xl bg-[var(--surface2)] p-3">
      <p className="mb-2 text-xs text-[var(--muted)]">Citizen evidence photos</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((image, index) => {
          const src = image.imageData.startsWith("data:")
            ? image.imageData
            : `data:${image.contentType};base64,${image.imageData}`;

          return (
            <li key={`${image.fileName}-${index}`} className="min-w-0">
              <a href={src} target="_blank" rel="noreferrer" className="block">
                <Image
                  src={src}
                  alt={image.fileName}
                  width={240}
                  height={160}
                  unoptimized
                  className="h-28 w-full rounded-lg object-cover"
                />
                <span className="mt-1 block truncate text-[11px] text-[var(--charcoal)]">{image.fileName}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
