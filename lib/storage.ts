import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type Bucket = "box-photos" | "signatures" | "student-cards" | "claims";

/** Tạo signed URL cho nhiều path (gọi SAU khi đã đọc row qua RLS → người dùng có quyền xem). */
export async function signUrls(bucket: Bucket, paths: (string | null | undefined)[], expiresIn = 3600) {
  const valid = Array.from(new Set(paths.filter((p): p is string => Boolean(p))));
  if (!valid.length) return {} as Record<string, string>;
  const { data } = await createAdminClient().storage.from(bucket).createSignedUrls(valid, expiresIn);
  const map: Record<string, string> = {};
  data?.forEach((d) => {
    if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
  });
  return map;
}

export async function signUrl(bucket: Bucket, path: string | null | undefined, expiresIn = 3600) {
  if (!path) return null;
  return (await signUrls(bucket, [path], expiresIn))[path] ?? null;
}

export async function uploadDataUrl(bucket: Bucket, path: string, dataUrl: string) {
  const match = /^data:(image\/(?:png|jpeg|svg\+xml));base64,(.+)$/.exec(dataUrl);
  if (!match) throw new Error("Ảnh không hợp lệ");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.byteLength > 2_000_000) throw new Error("Ảnh quá lớn");
  const { error } = await createAdminClient().storage.from(bucket).upload(path, bytes, { contentType: match[1], upsert: true });
  if (error) throw new Error(error.message);
  return path;
}
