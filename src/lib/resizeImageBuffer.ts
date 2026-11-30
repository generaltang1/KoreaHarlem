import sharp from "sharp";

/** 서버 업로드(아바타 등) — 긴 변 maxEdge WebP */
export async function resizeImageBuffer(
  input: Buffer,
  options?: { maxEdge?: number; quality?: number },
): Promise<{ buffer: Buffer; contentType: string; ext: string }> {
  const maxEdge = options?.maxEdge ?? 1200;
  const quality = options?.quality ?? 82;
  const buffer = await sharp(input)
    .rotate()
    .resize({
      width: maxEdge,
      height: maxEdge,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality })
    .toBuffer();
  return { buffer, contentType: "image/webp", ext: "webp" };
}
