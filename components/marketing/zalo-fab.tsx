import { MessageCircleMore } from "lucide-react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Nút Zalo nổi góc phải dưới (design: min-h 60, viền trắng 3px). */
export function ZaloFab({ className }: { className?: string }) {
  return (
    <a
      href={SITE.zaloUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat Zalo tư vấn 1-1"
      className={cn(
        "fixed right-4 bottom-4 z-40 inline-flex min-h-[60px] items-center gap-2.5 rounded-full border-[3px] border-white bg-zalo-500 pr-[22px] pl-[18px] text-[17px] font-extrabold text-white shadow-[0_10px_28px_rgba(0,104,255,0.35),0_2px_6px_rgba(28,42,42,0.15)] transition-colors hover:bg-zalo-600 focus-visible:ring-4 focus-visible:ring-zalo-500/40 focus-visible:outline-none md:right-7 md:bottom-7 max-lg:[body:has(#sticky-total)_&]:bottom-[124px]",
        className,
      )}
    >
      <MessageCircleMore aria-hidden className="size-6" />
      <span>Chat Zalo</span>
    </a>
  );
}
