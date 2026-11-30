import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 font-bold text-primary", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground" aria-hidden>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 8.5 12 4l9 4.5v9L12 22l-9-4.5v-9Z" strokeLinejoin="round" />
          <path d="M3 8.5 12 13l9-4.5M12 13v9" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-xl tracking-tight">Aura Vault</span>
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

/** Khung ảnh placeholder có chú thích nội dung (theo yêu cầu prompt design). */
export function ImagePlaceholder({
  caption,
  className,
  tone = "teal",
}: {
  caption: string;
  className?: string;
  tone?: "teal" | "amber" | "stone";
}) {
  const tones = {
    teal: "from-secondary to-[#cfe3e1] text-secondary-foreground",
    amber: "from-accent to-[#fde68a] text-accent-foreground",
    stone: "from-muted to-[#e7dccb] text-muted-foreground",
  };
  return (
    <div
      role="img"
      aria-label={caption}
      className={cn(
        "relative flex items-end overflow-hidden rounded-2xl bg-gradient-to-br p-4",
        tones[tone],
        className,
      )}
    >
      <svg className="absolute inset-0 m-auto size-16 opacity-25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="10" r="2" />
        <path d="m21 16-5-5-8 8" />
      </svg>
      <span className="relative rounded-md bg-white/80 px-2 py-1 text-sm font-medium">{caption}</span>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>}
      <h2 className="text-3xl font-bold md:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-lg text-muted-foreground">{description}</p>}
    </div>
  );
}
