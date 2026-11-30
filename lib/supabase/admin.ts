import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Client dùng secret key — bỏ qua RLS. CHỈ gọi trong Server Action / Route Handler
 * SAU KHI đã kiểm tra quyền (requireUser / requireAdmin).
 */
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
