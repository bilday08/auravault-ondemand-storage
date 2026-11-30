import { Loader2 } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-ui";

/** Đang tải Khu kho. */
export default function Loading() {
  return (
    <div role="status" aria-live="polite">
      <AdminTitle title="Khu kho" subtitle="Danh sách khu, nhập nhiệt độ/độ ẩm và xem lịch sử đo." />
      <p className="mb-4 flex items-center gap-2.5 text-base font-bold text-primary-700">
        <Loader2 aria-hidden className="size-6 animate-spin text-primary-300" strokeWidth={2.5} /> Đang tải số đo các khu...
      </p>
      <div aria-hidden className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-60 animate-pulse rounded-xl border border-neutral-200 bg-white" />
        ))}
      </div>
      <div aria-hidden className="mt-5 grid gap-5 lg:grid-cols-[420px_1fr]">
        <div className="h-96 animate-pulse rounded-xl border border-neutral-200 bg-white" />
        <div className="h-96 animate-pulse rounded-xl border border-neutral-200 bg-white" />
      </div>
    </div>
  );
}
