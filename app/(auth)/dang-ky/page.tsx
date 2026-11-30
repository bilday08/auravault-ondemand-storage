import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Đăng ký" };

export default async function SignUpPage({ searchParams }: PageProps<"/dang-ky">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return (
    <div className="rounded-3xl border bg-card p-6 shadow-xl shadow-primary/5 md:p-8">
      <h1 className="text-3xl font-extrabold">Đăng ký nhanh</h1>
      <p className="mt-1 text-muted-foreground">Chưa đến 1 phút — dùng ngay để đặt lịch lấy đồ.</p>
      <div className="mt-6">
        <SignUpForm next={next} />
      </div>
    </div>
  );
}
