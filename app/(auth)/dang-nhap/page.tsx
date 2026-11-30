import type { Metadata } from "next";
import { AuthSwitcher, SignInForm } from "@/components/auth-forms";
import { DemoBlock } from "../demo-block";

export const metadata: Metadata = { title: "Đăng nhập" };

const ERRORS: Record<string, string> = {
  demo: "Tài khoản demo chưa sẵn sàng (quản trị cần chạy npm run seed).",
  config: "Hệ thống chưa kết nối Supabase.",
};

export default async function SignInPage({ searchParams }: PageProps<"/dang-nhap">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  return (
    <>
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="text-[28px] leading-9 font-extrabold">Kho riêng trong điện thoại</h1>
        <p className="text-[17px] leading-normal text-neutral-600">Đăng nhập để xem ảnh từng thùng, gia hạn hay đặt giao lại chỉ với 1–2 chạm.</p>
      </div>
      <AuthSwitcher active="signin" next={next} />
      <SignInForm next={next} />
      <DemoBlock next={next} error={error} />
    </>
  );
}
