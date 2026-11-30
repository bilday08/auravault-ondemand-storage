import { Loader2 } from "lucide-react";
import { AdminTitle, TD, TH } from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";

const COLS = [
  { label: "Mã đơn", w: "w-[70px]" },
  { label: "Khách hàng", w: "w-[120px]" },
  { label: "Ngày lấy", w: "w-[86px]" },
  { label: "Quận", w: "w-[46px]" },
  { label: "Vận chuyển", w: "w-[104px]" },
  { label: "Gói", w: "w-[36px]" },
  { label: "Trạng thái", w: "w-[94px]" },
  { label: "", w: "w-[48px]" },
];

/** Trạng thái đang tải của Danh sách đơn (design "Admin-DonHangTai"). */
export default function Loading() {
  return (
    <div role="status" aria-live="polite">
      <AdminTitle title="Danh sách đơn" subtitle="Lọc theo trạng thái, tìm theo mã đơn hoặc tên khách." />
      <div className="mb-[18px] flex flex-col gap-3.5" aria-hidden>
        <div className="flex flex-wrap gap-3">
          <div className="h-13 flex-[1_1_420px] rounded-md border-2 border-neutral-200 bg-white" />
          <div className="h-13 flex-[0_0_240px] rounded-md border-2 border-neutral-200 bg-white" />
        </div>
        <div className="flex flex-wrap gap-2">
          {[112, 120, 128, 158, 140, 128].map((w, i) => (
            <span key={i} className="h-12 animate-pulse rounded-full border-2 border-neutral-200 bg-white" style={{ width: w }} />
          ))}
        </div>
      </div>
      <p className="mb-3.5 flex items-center gap-2.5 text-base font-bold text-primary-700">
        <Loader2 aria-hidden className="size-6 animate-spin text-primary-300" strokeWidth={2.5} /> Đang tải danh sách đơn...
      </p>
      <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white" aria-hidden>
        <table className="w-full min-w-[980px] border-collapse">
          <thead>
            <tr className="bg-primary-50">
              {COLS.map((c, i) => (
                <th key={i} className={TH}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 7 }).map((_, r) => (
              <tr key={r}>
                {COLS.map((c, i) => (
                  <td key={i} className={cn(TD, "py-4")}>
                    <span className={cn("block h-4 animate-pulse rounded-full bg-gradient-to-r from-neutral-100 to-neutral-150", c.w)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
