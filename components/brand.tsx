import Link from "next/link";
import { Camera, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} aria-label="Aura Vault – Trang chủ" className={cn("inline-flex min-h-12 items-center gap-2.5 text-primary-700", className)}>
      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary-700" aria-hidden>
        <svg viewBox="0 0 24 24" className="size-[25px]" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9.5 12 5l8 4.5v8.2a1.3 1.3 0 0 1-.7 1.15L12 22l-7.3-3.15A1.3 1.3 0 0 1 4 17.7z" />
          <path d="M4 9.5 12 14l8-4.5" />
          <path d="M12 14v8" />
          <circle cx="12" cy="10.2" r="0.6" fill="#fff" />
        </svg>
      </span>
      <span className="text-[22px] leading-none font-extrabold tracking-[-0.02em]">Aura Vault</span>
    </Link>
  );
}

export function ZaloIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2C6.48 2 2 5.94 2 10.8c0 2.73 1.42 5.17 3.64 6.78-.13 1.1-.6 2.43-1.64 3.42 0 0 2.6.13 4.75-1.6.98.26 2.06.4 3.25.4 5.52 0 10-3.94 10-8.8S17.52 2 12 2Zm-3.7 11.4H5.6v-.75l1.9-2.55H5.7V9.2h2.6v.73l-1.9 2.57h1.9v.9Zm2.3 0h-.9V9.2h.9v4.2Zm3.6 0h-.86l-.1-.33a1.4 1.4 0 0 1-.92.38c-.83 0-1.45-.68-1.45-1.6 0-.93.62-1.62 1.45-1.62.36 0 .67.14.92.37V10.4h.96v3Zm3.7-.1c-.3.12-.6.18-.92.18-.95 0-1.68-.7-1.68-1.65s.73-1.65 1.68-1.65c.94 0 1.67.7 1.67 1.65 0 .65-.32 1.2-.75 1.47Z" />
    </svg>
  );
}

const PLACEHOLDER_TONES = {
  teal: "bg-primary-100 text-primary-800 [background-image:repeating-linear-gradient(135deg,rgba(15,94,91,0.08)_0_2px,transparent_2px_14px)]",
  amber: "bg-accent-100 text-accent-800 [background-image:repeating-linear-gradient(135deg,rgba(120,53,15,0.08)_0_2px,transparent_2px_14px)]",
  stone: "bg-neutral-150 text-[#5c5142] [background-image:repeating-linear-gradient(135deg,rgba(107,94,75,0.09)_0_2px,transparent_2px_14px)]",
} as const;

/** Khung ảnh placeholder: nền sọc chéo + icon + chú thích nội dung (theo design system). */
export function ImagePlaceholder({
  caption,
  className,
  tone = "teal",
  icon: Icon = Camera,
}: {
  caption: string;
  className?: string;
  tone?: keyof typeof PLACEHOLDER_TONES;
  icon?: LucideIcon;
}) {
  return (
    <div
      role="img"
      aria-label={caption}
      className={cn(
        "flex flex-col items-center justify-center gap-2 overflow-hidden rounded-[18px] p-3 text-center",
        PLACEHOLDER_TONES[tone],
        className,
      )}
    >
      <Icon aria-hidden className="size-7 shrink-0" strokeWidth={1.75} />
      <span className="max-w-[280px] text-[15px] leading-snug font-semibold">{caption}</span>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  className,
  align = "left",
}: {
  eyebrow?: string;
  eyebrowIcon?: LucideIcon;
  title: string;
  description?: string;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("flex max-w-3xl flex-col gap-4", align === "center" && "mx-auto items-center text-center", className)}>
      {eyebrow && (
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-100 px-3.5 py-1.5 text-[15px] leading-snug font-bold text-primary-700">
          {EyebrowIcon && <EyebrowIcon aria-hidden className="size-[18px] shrink-0" strokeWidth={1.75} />}
          {eyebrow}
        </span>
      )}
      <h2 className="text-[28px] leading-9 font-extrabold tracking-[-0.02em] md:text-[40px] md:leading-[48px]">{title}</h2>
      {description && <p className="text-body-lg text-neutral-600 md:text-[19px] md:leading-[1.6]">{description}</p>}
    </div>
  );
}
