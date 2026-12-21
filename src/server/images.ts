import "server-only";

const IMAGE_SIGNATURES: { mime: string; matches: (b: Buffer) => boolean }[] = [
  { mime: "image/png", matches: (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) },
  { mime: "image/jpeg", matches: (b) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) },
  {
    mime: "image/webp",
    matches: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP",
  },
];

/** Validates an uploaded image data URL; the file contents decide the type, not the declared one. */
export function parseImageUpload(
  dataUrl: string,
  maxBytes: number,
): { mimeType: string; data: string } | { error: string } {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return { error: "Chọn một ảnh PNG, JPG hoặc WebP." };
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > maxBytes) return { error: `Ảnh quá lớn. Hãy chọn ảnh nhỏ hơn ${Math.round(maxBytes / 1024)} KB.` };
  const kind = IMAGE_SIGNATURES.find((s) => s.matches(bytes));
  if (!kind) return { error: "File không phải ảnh hợp lệ." };
  return { mimeType: kind.mime, data: bytes.toString("base64") };
}
