"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type FeedbackState = { ok?: boolean; error?: string } | undefined;

const score = z.coerce.number().int().min(1).max(5);

export async function submitFeedback(_: FeedbackState, formData: FormData): Promise<FeedbackState> {
  if (!process.env.SUPABASE_SECRET_KEY) return { error: "Hệ thống chưa sẵn sàng." };
  const parsed = z
    .object({
      persona: z.enum(["renovation", "student", "other"]),
      rating: score,
      ease: score,
      trust: score,
      would_use: z.enum(["yes", "maybe", "no"]),
      comment: z.string().max(2000).optional(),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Vui lòng trả lời đủ các câu chấm điểm." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await createAdminClient()
    .from("feedback")
    .insert({ ...parsed.data, user_id: user?.id ?? null });
  if (error) return { error: "Không gửi được, thử lại sau." };
  return { ok: true };
}
