import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, MessageCircleMore, Phone, ReceiptText, type LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Khung nội dung chuẩn của design: tối đa 1280px, lề 20px (mobile) / 48px (desktop). */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-5 md:px-12", className)}>{children}</div>;
}

const CHIP_TONES = {
  success: "border-transparent bg-success-100 text-success-800",
  teal: "border-primary-200 bg-primary-100 text-primary-800",
  amber: "border-transparent bg-accent-100 text-accent-800",
} as const;

/** Trust badge / chip: pill 40px, icon 18px + chữ 15px. */
export function Chip({
  icon: Icon,
  tone = "teal",
  children,
  className,
}: {
  icon?: LucideIcon;
  tone?: keyof typeof CHIP_TONES;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-h-10 w-fit items-center gap-2 rounded-full border px-3.5 py-2 text-[15px] leading-tight font-semibold",
        CHIP_TONES[tone],
        className,
      )}
    >
      {Icon && <Icon aria-hidden className="size-[18px] shrink-0" strokeWidth={1.75} />}
      {children}
    </span>
  );
}

/** Ô icon vuông bo góc (thẻ gói, tính năng). */
export function IconTile({ icon: Icon, className, size = "md" }: { icon: LucideIcon; className?: string; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center bg-primary-100 text-primary-700",
        size === "md" ? "size-12 rounded-[14px]" : "size-10 rounded-xl",
        className,
      )}
      aria-hidden
    >
      <Icon className={size === "md" ? "size-6" : "size-5"} strokeWidth={1.75} />
    </span>
  );
}

export function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Đường dẫn" className="flex items-center gap-2 text-[15px] text-neutral-600">
      <Link href="/" className="font-semibold text-primary-700 underline underline-offset-2">
        Trang chủ
      </Link>
      <ChevronRight aria-hidden className="size-4" />
      <span>{current}</span>
    </nav>
  );
}

/** Đầu trang con: breadcrumb + H1 + mô tả (+ chip / nút tùy chọn). */
export function PageHero({
  crumb,
  title,
  description,
  children,
  className,
}: {
  crumb: string;
  title: string;
  description: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3.5 md:gap-4", className)}>
      <Breadcrumb current={crumb} />
      <h1 className="text-[30px] leading-[38px] font-extrabold tracking-[-0.02em] md:text-[44px] md:leading-[52px]">{title}</h1>
      <p className="max-w-[720px] text-[17px] leading-[1.6] text-neutral-600 md:text-lg">{description}</p>
      {children}
    </div>
  );
}

/** Nút Zalo chuẩn (icon bong bóng chat + chữ "Zalo"). */
export function ZaloButton({ className, size = "lg", label = "Chat Zalo tư vấn 1-1" }: { className?: string; size?: "default" | "lg"; label?: string }) {
  return (
    <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo", size, className })}>
      <MessageCircleMore aria-hidden />
      {label}
    </a>
  );
}

export function EstimateButton({ className, href = "/bang-gia#uoc-tinh" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={buttonVariants({ variant: "cta", size: "lg", className })}>
      <ReceiptText aria-hidden />
      Ước tính chi phí ngay
    </Link>
  );
}

/** Thẻ "Muốn hỏi người thật?" — Zalo + hotline. */
export function HumanHelpCard({ title = "Muốn hỏi người thật?", className }: { title?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-[24px] bg-primary-700 p-6 text-white md:p-8", className)}>
      <MessageCircleMore aria-hidden className="size-8 text-accent-300" strokeWidth={1.75} />
      <h3 className="text-[22px] leading-tight font-extrabold md:text-[26px]">{title}</h3>
      <p className="text-[17px] leading-relaxed text-primary-200">
        Nhắn Zalo, nhân viên tư vấn 1-1 sẽ gọi lại hướng dẫn từng bước – không cần rành công nghệ.
      </p>
      <div className="mt-1 flex flex-col gap-3">
        <ZaloButton className="w-full border-white" />
        <a href={`tel:${SITE.hotline.replace(/\s/g, "")}`} className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-md border-2 border-white bg-white px-6 text-button font-bold text-primary-800 transition-colors hover:bg-primary-50 [&_svg]:size-5">
          <Phone aria-hidden />
          Gọi hotline {SITE.hotline}
        </a>
      </div>
    </div>
  );
}

/** Băng CTA cuối trang (nền hổ phách nhạt). */
export function CtaBanner() {
  return (
    <section className="py-12 md:py-24">
      <Container>
        <div className="flex flex-col gap-6 rounded-[28px] border-2 border-accent-300 bg-accent-50 p-6 md:flex-row md:items-center md:justify-between md:gap-12 md:p-12">
          <div className="flex max-w-[540px] flex-col gap-3">
            <h2 className="text-[26px] leading-[1.25] font-extrabold md:text-[36px]">Sửa nhà hay chuyển trọ – để đồ đạc cho Aura Vault giữ</h2>
            <p className="text-[17px] leading-relaxed text-neutral-600 md:text-lg">
              Biết trước tổng chi phí ngay khi chọn. Không phí ẩn, không cần để lại số điện thoại.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:shrink-0">
            <EstimateButton />
            <ZaloButton />
          </div>
        </div>
      </Container>
    </section>
  );
}
