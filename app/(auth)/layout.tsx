import { BadgeCheck, LockKeyhole, MessageCircle } from "lucide-react";
import { Logo } from "@/components/brand";
import { SITE } from "@/lib/site";

/** Bố cục Đăng nhập / Đăng ký theo design "App-DangNhap": mobile toàn màn hình, desktop là thẻ giữa trang. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-50 md:items-center md:justify-center md:bg-primary-50 md:px-6 md:py-12">
      <main className="mx-auto flex w-full max-w-[440px] flex-col gap-[22px] px-5 pt-7 pb-10 md:rounded-2xl md:border md:border-neutral-200 md:bg-neutral-50 md:px-8 md:py-9 md:shadow-lg">
        <div className="flex justify-center">
          <Logo className="gap-2.5 [&>span:first-child]:size-11 [&>span:last-child]:text-2xl" />
        </div>
        {children}
        <div className="flex flex-wrap justify-center gap-2">
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-transparent bg-success-100 px-3.5 py-2 text-[15px] leading-tight font-semibold text-success-800">
            <BadgeCheck aria-hidden className="size-5" strokeWidth={1.75} /> Không phí ẩn
          </span>
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary-200 bg-primary-100 px-3.5 py-2 text-[15px] leading-tight font-semibold text-primary-800">
            <LockKeyhole aria-hidden className="size-5" strokeWidth={1.75} /> Seal + mã QR
          </span>
        </div>
        <a
          href={SITE.zaloUrl}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 text-base font-bold text-zalo-500 hover:text-zalo-600"
        >
          <MessageCircle aria-hidden className="size-5" strokeWidth={1.75} /> Cần giúp đăng nhập? Chat Zalo 1-1
        </a>
      </main>
    </div>
  );
}
