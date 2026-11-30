"use client";

import { createClient } from "@/lib/supabase/client";

/** Thu nhỏ ảnh còn tối đa `max` px (JPEG) trước khi tải lên — ảnh điện thoại thường 3–8 MB. */
export async function compressImage(file: File, max = 1600, quality = 0.82): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Vui lòng chọn file ảnh");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Không xử lý được ảnh"))), "image/jpeg", quality));
}

/** Tải ảnh lên Storage qua signed upload URL do server cấp (không cần mở quyền ghi bucket). */
export async function uploadToSigned(bucket: string, path: string, token: string, blob: Blob) {
  const { error } = await createClient().storage.from(bucket).uploadToSignedUrl(path, token, blob, { contentType: "image/jpeg", upsert: true });
  if (error) throw new Error(error.message);
}
