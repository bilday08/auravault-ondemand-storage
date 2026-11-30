"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { DEMO_CUSTOMER } from "@/lib/demo";

export type AuthState = { error?: string } | undefined;

function safeNext(next: FormDataEntryValue | null) {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/app/kho";
}

function configured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

const NOT_CONFIGURED = "Hệ thống chưa kết nối Supabase (thiếu biến môi trường). Vui lòng thử lại sau.";

export async function signIn(_: AuthState, formData: FormData): Promise<AuthState> {
  if (!configured()) return { error: NOT_CONFIGURED };
  const parsed = z
    .object({ email: z.email("Email không hợp lệ"), password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự") })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Email hoặc mật khẩu chưa đúng." };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  const next = safeNext(formData.get("next"));
  redirect(profile?.role === "admin" && next === "/app/kho" ? "/admin" : next);
}

export async function signInDemo(formData: FormData) {
  if (!configured()) redirect("/dang-nhap?error=config");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: DEMO_CUSTOMER.email, password: DEMO_CUSTOMER.password });
  if (error) redirect("/dang-nhap?error=demo");
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  if (!configured()) return { error: NOT_CONFIGURED };
  const parsed = z
    .object({
      full_name: z.string().trim().min(2, "Vui lòng nhập họ tên"),
      phone: z.string().trim().regex(/^[0-9 +.]{9,15}$/, "Số điện thoại không hợp lệ"),
      email: z.email("Email không hợp lệ"),
      password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.full_name, phone: parsed.data.phone } },
  });
  if (error) {
    return { error: error.message.includes("registered") ? "Email này đã có tài khoản — hãy đăng nhập." : "Không đăng ký được, thử lại sau." };
  }
  if (!data.session) {
    return { error: "Tài khoản đã tạo nhưng cần xác nhận email. (Quản trị: tắt Confirm email trong Supabase.)" };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
