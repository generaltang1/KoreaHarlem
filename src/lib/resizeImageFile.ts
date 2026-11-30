/** 클라이언트 업로드 전 긴 변 maxEdge로 JPEG 리사이즈 (Storage 원본 용량 절감) */
export async function resizeImageFile(
  file: File,
  options?: { maxEdge?: number; quality?: number; mime?: string },
): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") {
    return file;
  }

  const maxEdge = options?.maxEdge ?? 1600;
  const quality = options?.quality ?? 0.82;
  const mime = options?.mime ?? "image/jpeg";

  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = bitmap;
    const long = Math.max(width, height);
    if (long <= maxEdge && file.size <= 900_000) {
      return file;
    }

    const scale = Math.min(1, maxEdge / long);
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, mime, quality),
    );
    if (!blob) return file;

    const base = file.name.replace(/\.[^.]+$/, "") || "image";
    const ext = mime === "image/webp" ? "webp" : "jpg";
    return new File([blob], `${base}.${ext}`, { type: mime, lastModified: Date.now() });
  } finally {
    bitmap.close();
  }
}
