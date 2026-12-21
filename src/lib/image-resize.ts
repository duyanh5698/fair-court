/** Shrinks an image file in the browser to a JPEG data URL under `maxBytes`. */
export async function toCompactDataUrl(file: File, { maxSide, maxBytes }: { maxSide: number; maxBytes: number }): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  // White background so transparent PNGs stay readable as JPEG
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  for (const quality of [0.9, 0.8, 0.65]) {
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    if ((dataUrl.length * 3) / 4 <= maxBytes) return dataUrl;
  }
  throw new Error("too-large");
}
