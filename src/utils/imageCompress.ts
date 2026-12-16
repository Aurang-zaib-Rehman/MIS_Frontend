/**
 * Client-side image resize and JPEG compression utility for profile avatars.
 * Converts validated image files into compact data URLs safe for JSON payloads.
 */
export async function compressAvatarToDataUrl(
  file: File,
  maxDimension = 256,
  quality = 0.82,
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode the selected image."));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Image processing is unavailable in this browser.");
    }

    // White background so transparent PNGs convert cleanly to JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    if (!dataUrl.startsWith("data:image/jpeg;base64,")) {
      throw new Error("Failed to encode profile photo.");
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const MAX_CERTIFICATE_BYTES = Math.floor(1.5 * 1024 * 1024);

/**
 * Converts a validated PDF or image File into a compact base64 data URL (<= 1.5 MB).
 * Images are resized/compressed to JPEG so scans stay crisp without bloating payloads.
 */
export async function prepareDocumentDataUrl(file: File): Promise<string> {
  if (file.type === "application/pdf") {
    if (file.size > MAX_CERTIFICATE_BYTES) {
      throw new Error("PDF file exceeds the 1.5 MB limit.");
    }
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = typeof reader.result === "string" ? reader.result : "";
        if (!res.startsWith("data:application/pdf;base64,")) {
          reject(new Error("Could not encode PDF document."));
          return;
        }
        resolve(res);
      };
      reader.onerror = () => reject(new Error("Failed to read PDF file."));
      reader.readAsDataURL(file);
    });
  }

  return compressAvatarToDataUrl(file, 1400, 0.85);
}

/**
 * Safely opens a data URL (PDF or image) in a new browser tab using a Blob URL.
 * Decodes base64 directly in memory (no fetch) to stay compliant with strict CSP.
 */
export function openDataUrlInNewTab(dataUrl: string): void {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return;
  const header = dataUrl.slice(0, commaIdx);
  const base64 = dataUrl.slice(commaIdx + 1);
  const mimeMatch = /^data:([^;]+);base64$/i.exec(header);
  const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream";

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mime });
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}
