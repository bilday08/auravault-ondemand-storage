import type { Metadata } from "next";
import { AuthSwitcher, SignUpForm } from "@/components/auth-forms";
import { DemoBlock } from "../demo-block";

export const metadata: Metadata = { title: "Đăng ký" };

export default async function SignUpPage({ searchParams }: PageProps<"/dang-ky">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return (
    <>
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="text-[28px] leading-9 font-extrabold">Kho riêng trong điện thoại</h1>
        <p className="text-[17px] leading-normal text-neutral-600">Đăng ký chưa đến 1 phút – đặt lịch lấy đồ và theo dõi từng thùng ngay trên điện thoại.</p>
      </div>
      <AuthSwitcher active="signup" next={next} />
      <SignUpForm next={next} />
      <DemoBlock next={next} />
    </>
  );
}
