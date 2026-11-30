import { Loader2 } from "lucide-react";

/** Đang tải Chi tiết đơn: khung trạng thái + 3 thẻ + bảng thùng (skeleton). */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="space-y-5">
      <div aria-hidden className="space-y-3">
        <span className="block h-4 w-48 animate-pulse rounded-full bg-neutral-150" />
        <span className="block h-9 w-80 animate-pulse rounded-full bg-neutral-150" />
        <span className="block h-4 w-96 animate-pulse rounded-full bg-neutral-100" />
      </div>
      <p className="flex items-center gap-2.5 text-base font-bold text-primary-700">
        <Loader2 aria-hidden className="size-6 animate-spin text-primary-300" strokeWidth={2.5} /> Đang tải chi tiết đơn...
      </p>
      <div aria-hidden className="h-28 animate-pulse rounded-xl border border-neutral-200 bg-white" />
      <div aria-hidden className="grid gap-5 xl:grid-cols-[1.15fr_1fr_1fr]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-xl border border-neutral-200 bg-white" />
        ))}
      </div>
      <div aria-hidden className="h-96 animate-pulse rounded-xl border border-neutral-200 bg-white" />
    </div>
  );
}
