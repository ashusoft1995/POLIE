const MAX_DATA_URL_LENGTH = 700_000;

function compressImageSource(source: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Your browser could not process this image."));
        return;
      }

      let scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
      for (let attempt = 0; attempt < 8; attempt += 1) {
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        for (const quality of [0.82, 0.68, 0.54, 0.4]) {
          const compressed = canvas.toDataURL("image/jpeg", quality);
          if (compressed.length <= MAX_DATA_URL_LENGTH) {
            resolve(compressed);
            return;
          }
        }
        scale *= 0.8;
      }
      reject(new Error("This image could not be compressed to the profile photo size limit."));
    };
    image.onerror = () => reject(new Error("Could not read the selected image."));
    image.src = source;
  });
}

export async function compressProfileAvatar(file: File): Promise<string> {
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string"
      ? resolve(reader.result)
      : reject(new Error("Could not read the selected image."));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
  return compressImageSource(source);
}

export function compressProfileAvatarDataUrl(dataUrl: string): Promise<string> {
  return compressImageSource(dataUrl);
}
