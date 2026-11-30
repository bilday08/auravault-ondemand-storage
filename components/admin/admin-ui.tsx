import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Tiêu đề trang admin: H1 30/38 extrabold + mô tả. */
export function AdminTitle({ title, subtitle, actions, className }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="text-[30px] leading-[38px] font-extrabold tracking-[-0.02em]">{title}</h1>
        {subtitle && <p className="mt-1 text-base text-neutral-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

/** Thẻ trắng viền ấm, bo 20px (khối lớn trong design admin). */
export function Panel({ children, className, title, aside }: { children: ReactNode; className?: string; title?: ReactNode; aside?: ReactNode }) {
  return (
    <section className={cn("rounded-xl border border-neutral-200 bg-white p-5", className)}>
      {(title || aside) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-xl leading-7 font-extrabold">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

/** Chip lọc có số đếm: đang chọn = nền teal + dấu ✓ (không chỉ đổi màu). */
export function FilterChip({ href, active, label, count }: { href: string; active: boolean; label: string; count?: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-4 text-base font-bold whitespace-nowrap transition-colors",
        active ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-200 bg-white text-neutral-900 hover:border-primary-300",
      )}
    >
      {active && <Check aria-hidden className="size-4" strokeWidth={3} />}
      {label}
      {count !== undefined && (
        <span className={cn("inline-flex h-6 min-w-[26px] items-center justify-center rounded-full px-1.5 text-sm font-extrabold", active ? "bg-white/20" : "bg-neutral-100")}>
          {count}
        </span>
      )}
    </Link>
  );
}

/** Ô bảng admin: header nền primary-50, chữ 14px extrabold primary-800. */
export const TH = "px-4 py-3.5 text-left text-sm font-extrabold tracking-[0.02em] whitespace-nowrap text-primary-800";
export const TD = "border-t border-neutral-200 px-4 py-3.5 align-middle text-base";

/** Tên gói ngắn gọn cho bảng: "8 thùng M", "3 túi S", "Combo SV", "Sửa nhà Căn hộ". */
export function planShort(o: Pick<Order, "plan_code" | "box_count" | "quantity">) {
  switch (o.plan_code) {
    case "S":
      return `${o.box_count} túi S`;
    case "M":
      return `${o.box_count} thùng M`;
    case "COMBO_SV":
      return o.quantity > 1 ? `${o.quantity} × Combo SV` : "Combo SV";
    case "RENO_APT":
      return "Sửa nhà Căn hộ";
    case "RENO_HOUSE":
      return "Sửa nhà Phố";
    default:
      return o.plan_code;
  }
}

/** Che bớt số điện thoại trong danh sách: "0909 ••• 318". */
export function maskPhone(phone: string | null | undefined) {
  const d = (phone ?? "").replace(/\D/g, "");
  if (d.length < 7) return phone ?? "";
  return `${d.slice(0, 4)} ••• ${d.slice(-3)}`;
}
