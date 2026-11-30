import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: "customer" | "admin";
  student_verified: boolean;
  student_card_path: string | null;
}

/** Người dùng hiện tại + profile (cache theo request). */
export const getSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null, supabase };
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, student_verified, student_card_path")
    .eq("id", user.id)
    .single<Profile>();
  return { user, profile, supabase };
});

export async function requireUser(next?: string) {
  const session = await getSession();
  if (!session.user || !session.profile) {
    redirect(`/dang-nhap${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  }
  return session as typeof session & { user: NonNullable<typeof session.user>; profile: Profile };
}

export async function requireAdmin() {
  const session = await requireUser("/admin");
  if (session.profile.role !== "admin") redirect("/app/kho");
  return session;
}
