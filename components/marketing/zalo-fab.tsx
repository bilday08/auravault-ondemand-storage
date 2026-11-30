import { ZaloIcon } from "@/components/brand";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function ZaloFab({ className }: { className?: string }) {
  return (
    <a
      href={SITE.zaloUrl}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "fixed right-4 bottom-4 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-zalo px-5 font-semibold text-zalo-foreground shadow-lg shadow-black/20 transition hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-zalo/40 md:right-6 md:bottom-6",
        className,
      )}
    >
      <ZaloIcon className="size-6" />
      <span>Chat Zalo</span>
    </a>
  );
}
