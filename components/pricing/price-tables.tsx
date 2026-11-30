import { ADDON_TABLE, PLAN_ORDER, POLICY_LINES, STORAGE_PLANS } from "@/lib/pricing/config";
import { formatVnd } from "@/lib/pricing/format";
import { cn } from "@/lib/utils";

export function StoragePriceTable({ highlight }: { highlight?: "student" | "renovation" }) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full min-w-[720px] text-left text-[15px]">
        <caption className="sr-only">Bảng giá lưu kho cơ bản</caption>
        <thead className="bg-muted text-sm">
          <tr>
            <th className="p-4 font-semibold">Gói</th>
            <th className="p-4 font-semibold">Kích thước / Sức chứa</th>
            <th className={cn("p-4 font-semibold", highlight === "student" && "bg-secondary text-secondary-foreground")}>
              Ngắn hạn (chuyển trọ)
            </th>
            <th className={cn("p-4 font-semibold", highlight === "renovation" && "bg-secondary text-secondary-foreground")}>
              Dài hạn (sửa nhà)
            </th>
            <th className="p-4 font-semibold">Quyền lợi đi kèm</th>
          </tr>
        </thead>
        <tbody>
          {PLAN_ORDER.map((code) => {
            const p = STORAGE_PLANS[code];
            return (
              <tr key={code} className="border-t align-top">
                <th scope="row" className="p-4 font-semibold">
                  {p.name}
                </th>
                <td className="p-4 text-muted-foreground">{p.capacity}</td>
                <td className={cn("p-4 font-semibold tabular-nums", highlight === "student" && "bg-secondary/40")}>
                  {p.weekPrice ? `${formatVnd(p.weekPrice)} / tuần` : <span className="font-normal text-muted-foreground">Không áp dụng</span>}
                  {code === "COMBO_SV" && <span className="block text-sm font-normal text-success">Tiết kiệm 12%</span>}
                </td>
                <td className={cn("p-4 font-semibold tabular-nums", highlight === "renovation" && "bg-secondary/40")}>
                  {formatVnd(p.monthPrice)} / tháng
                </td>
                <td className="p-4">{p.benefits}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function AddonPriceTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full min-w-[720px] text-left text-[15px]">
        <caption className="sr-only">Bảng giá dịch vụ gia tăng</caption>
        <thead className="bg-muted text-sm">
          <tr>
            <th className="p-4 font-semibold">Hạng mục</th>
            <th className="p-4 font-semibold">Chi tiết triển khai</th>
            <th className="p-4 font-semibold">Mức giá</th>
            <th className="p-4 font-semibold">Ghi chú áp dụng</th>
          </tr>
        </thead>
        <tbody>
          {ADDON_TABLE.map((a) => (
            <tr key={a.name} className="border-t align-top">
              <th scope="row" className="p-4 font-semibold">
                {a.name}
              </th>
              <td className="p-4 text-muted-foreground">{a.detail}</td>
              <td className="p-4 font-semibold">{a.price}</td>
              <td className="p-4">{a.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PolicyCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border bg-card p-6">
        <h3 className="text-lg font-bold">Chính sách đặt cọc</h3>
        <ul className="mt-3 space-y-3">
          {POLICY_LINES.deposit.map((l) => (
            <li key={l} className="flex gap-3">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
              <span>{l}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border bg-accent/50 p-6">
        <h3 className="text-lg font-bold">Ưu đãi giữ chân</h3>
        <ul className="mt-3 space-y-3">
          {POLICY_LINES.promotions.map((l) => (
            <li key={l} className="flex gap-3">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-cta" aria-hidden />
              <span>{l}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
