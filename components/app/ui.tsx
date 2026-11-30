import QRCode from "qrcode";
import Link from "next/link";
import { Camera, ChevronLeft, CircleCheck, CircleX, Clock, Info, MapPin, PackageCheck, Truck, Wallet, Warehouse, Wine, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { BOX_STATUS_LABEL, DELIVERY_STATUS_LABEL, ORDER_STATUS_LABEL, type BoxStatus, type DeliveryStatus, type OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

// Badge trạng thái theo design system: pill, icon 18px + chữ 15px đậm, nền sắc độ 100 / chữ 800.
const TONE = {
  warning: "bg-warning-100 text-warning-800 border-warning-800/15",
  info: "bg-info-100 text-info-800 border-info-800/15",
  success: "bg-success-100 text-success-800 border-success-800/15",
  primary: "bg-primary-100 text-primary-800 border-primary-800/15",
  neutral: "bg-neutral-100 text-neutral-600 border-neutral-600/15",
} as const;

type Tone = keyof typeof TONE;

function StatusPill({ tone, icon: Icon, children, className }: { tone: Tone; icon: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[15px] leading-tight font-bold whitespace-nowrap", TONE[tone], className)}>
      <Icon aria-hidden className="size-[18px] shrink-0" strokeWidth={2} />
      {children}
    </span>
  );
}

const BOX_STYLE: Record<BoxStatus, [Tone, LucideIcon]> = {
  awaiting_pickup: ["warning", Clock],
  picked_up: ["info", PackageCheck],
  stored: ["success", Warehouse],
  out_for_delivery: ["primary", Truck],
  returned: ["neutral", CircleCheck],
};

export function BoxStatusBadge({ status, className }: { status: BoxStatus; className?: string }) {
  const [tone, icon] = BOX_STYLE[status];
  return (
    <StatusPill tone={tone} icon={icon} className={className}>
      {BOX_STATUS_LABEL[status]}
    </StatusPill>
  );
}

const ORDER_STYLE: Record<OrderStatus, [Tone, LucideIcon]> = {
  pending_payment: ["warning", Wallet],
  scheduled: ["warning", Clock],
  picking_up: ["info", Truck],
  stored: ["success", Warehouse],
  returning: ["primary", Truck],
  completed: ["neutral", CircleCheck],
  cancelled: ["neutral", CircleX],
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const [tone, icon] = ORDER_STYLE[status];
  return (
    <StatusPill tone={tone} icon={icon}>
      {ORDER_STATUS_LABEL[status]}
    </StatusPill>
  );
}

const DELIVERY_STYLE: Record<DeliveryStatus, [Tone, LucideIcon]> = {
  scheduled: ["warning", Clock],
  en_route: ["info", Truck],
  arrived: ["primary", MapPin],
  done: ["success", CircleCheck],
  cancelled: ["neutral", CircleX],
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  const [tone, icon] = DELIVERY_STYLE[status];
  return (
    <StatusPill tone={tone} icon={icon}>
      {DELIVERY_STATUS_LABEL[status]}
    </StatusPill>
  );
}

/** QR định danh thùng — trỏ tới /q/<mã thùng>. */
export async function QrSvg({ value, size = 160, className }: { value: string; size?: number; className?: string }) {
  const svg = await QRCode.toString(value, { type: "svg", margin: 1, width: size, color: { dark: "#1c2a2a", light: "#ffffff" } });
  return <span className={cn("inline-block [&>svg]:h-auto [&>svg]:w-full", className)} style={{ width: size }} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function Sparkline({ values, className, label }: { values: number[]; className?: string; label: string }) {
  if (values.length < 2) return null;
  const w = 240;
  const h = 56;
  const min = Math.min(...values) - 1;
  const max = Math.max(...values) + 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - ((v - min) / (max - min)) * h}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn("h-14 w-full", className)} role="img" aria-label={label} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Biểu đồ độ ẩm 7 ngày (1 chuỗi, nét 2px, điểm tròn, nhãn giá trị cuối) — theo design system. */
export function HumidityChart({ readings, className }: { readings: { humidity: number; recorded_at: string }[]; className?: string }) {
  const byDay = new Map<string, number[]>();
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" });
  for (const r of readings) {
    const d = fmt.format(new Date(r.recorded_at));
    byDay.set(d, [...(byDay.get(d) ?? []), Number(r.humidity)]);
  }
  const days = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-7);
  if (days.length < 2) return null;
  const vals = days.map(([, v]) => Math.round(v.reduce((x, y) => x + y, 0) / v.length));
  const lo = Math.floor((Math.min(...vals) - 2) / 5) * 5;
  const hi = Math.max(lo + 10, Math.ceil((Math.max(...vals) + 2) / 5) * 5);
  const ticks = [lo, (lo + hi) / 2, hi];
  const x = (i: number) => 34 + (i * 274) / (days.length - 1);
  const y = (v: number) => 124 - ((v - lo) / (hi - lo)) * 110;
  const last = vals.at(-1)!;
  const label = `Độ ẩm khu kho 7 ngày qua: ${days.map(([d], i) => `${d.slice(8)}/${d.slice(5, 7)} ${vals[i]}%`).join(", ")}`;
  return (
    <svg role="img" aria-label={label} viewBox="0 0 320 150" preserveAspectRatio="none" className={cn("block h-[150px] w-full overflow-visible", className)}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1="34" x2="308" y1={y(t)} y2={y(t)} stroke="#E6DFD3" strokeWidth="1" />
          <text x="26" y={y(t) + 4} textAnchor="end" fontSize="11" fill="#4F5B58">
            {Math.round(t)}%
          </text>
        </g>
      ))}
      {days.map(([d], i) => (
        <text key={d} x={x(i)} y="144" textAnchor="middle" fontSize="11" fill="#4F5B58">
          {d.slice(8)}
        </text>
      ))}
      <polyline points={vals.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke="#0F5E5B" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {vals.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r={i === vals.length - 1 ? 5 : 3.5} fill={i === vals.length - 1 ? "#0F5E5B" : "#FFFFFF"} stroke="#0F5E5B" strokeWidth="2" />
      ))}
      <text x="300" y={y(last) - 12} textAnchor="end" fontSize="12" fontWeight="700" fill="#1C2A2A">
        Hôm nay {last}%
      </text>
    </svg>
  );
}

export function EmptyState({ title, body, action, icon }: { title: string; body?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-neutral-200 bg-white px-5 py-8 text-center">
      {icon && (
        <span className="grid size-24 place-items-center rounded-[28px] border border-primary-200 bg-primary-50 text-primary-700 [&_svg]:size-12">{icon}</span>
      )}
      <h2 className="text-[22px] leading-tight font-extrabold">{title}</h2>
      {body && <p className="max-w-[420px] text-[17px] leading-relaxed text-neutral-600">{body}</p>}
      {action && <div className="flex w-full max-w-[360px] flex-col gap-2.5">{action}</div>}
    </div>
  );
}

/** Tiêu đề trang (cổng khách): mobile 26px, desktop 32px. */
export function PageTitle({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-4 md:mb-6">
      <div className="min-w-0">
        {eyebrow && <div className="text-base text-neutral-600">{eyebrow}</div>}
        <h1 className="text-[26px] leading-[34px] font-extrabold tracking-[-0.02em] md:text-[32px] md:leading-10">{title}</h1>
        {subtitle && <p className="mt-1 text-base text-neutral-600 md:text-[17px]">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

/**
 * Thanh tiêu đề màn hình con: mobile = header dính 64px "‹ Quay lại" + tiêu đề + dòng phụ;
 * desktop = link quay lại + H1 32px.
 */
export function TopBar({ title, subtitle, back = "/app/kho", actions }: { title: string; subtitle?: ReactNode; back?: string; actions?: ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 -mt-5 mb-4 flex h-16 items-center gap-2 border-b border-neutral-200 bg-[rgba(251,248,243,0.97)] pr-3 pl-1 md:hidden">
        <Link href={back} className="inline-flex min-h-12 min-w-12 items-center gap-0.5 pr-2 text-base font-bold text-primary-700">
          <ChevronLeft aria-hidden className="size-5" /> Quay lại
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate text-lg leading-tight font-extrabold">{title}</h1>
          {subtitle && <span className="truncate text-sm text-neutral-600">{subtitle}</span>}
        </div>
      </header>
      <div className="mb-6 hidden flex-wrap items-end justify-between gap-4 md:flex">
        <div className="min-w-0">
          <Link href={back} className="mb-1 inline-flex min-h-10 items-center gap-0.5 text-base font-bold text-primary-700">
            <ChevronLeft aria-hidden className="size-5" /> Quay lại
          </Link>
          <h1 className="text-[32px] leading-10 font-extrabold tracking-[-0.02em]">{title}</h1>
          {subtitle && <p className="mt-1 text-[17px] text-neutral-600">{subtitle}</p>}
        </div>
        {actions}
      </div>
    </>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-[20px] border border-neutral-200 bg-white p-4 md:p-5", className)}>{children}</section>;
}

export function CardTitle({ children, aside, className }: { children: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="text-[19px] leading-snug font-extrabold">{children}</h2>
      {aside}
    </div>
  );
}

const CALLOUT_TONE = {
  warning: "bg-warning-100 text-warning-800",
  info: "bg-info-100 text-info-800",
  success: "bg-success-100 text-success-800",
  primary: "bg-primary-50 text-primary-800",
  danger: "bg-danger-100 text-danger-800",
} as const;

/** Dải ghi chú có icon (cảnh báo hạn, mẹo, xác nhận). */
export function Callout({ tone = "primary", icon: Icon = Info, children, className }: { tone?: keyof typeof CALLOUT_TONE; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-[14px] px-3.5 py-3 text-base leading-normal font-semibold", CALLOUT_TONE[tone], className)}>
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initial = (name.trim().split(/\s+/).at(-1) ?? "?").charAt(0).toUpperCase() || "?";
  return (
    <span aria-hidden className={cn("grid size-12 shrink-0 place-items-center rounded-full bg-primary-100 text-[19px] font-extrabold text-primary-800", className)}>
      {initial}
    </span>
  );
}

/** Nhãn nội dung thùng (teal nhạt) và nhãn "Dễ vỡ" (đỏ nhạt). */
export function Chip({ children, tone = "primary", icon: Icon, className }: { children: ReactNode; tone?: "primary" | "danger" | "accent" | "neutral"; icon?: LucideIcon; className?: string }) {
  const tones = {
    primary: "bg-primary-100 text-primary-800",
    danger: "bg-danger-100 text-danger-800",
    accent: "bg-accent-100 text-accent-800",
    neutral: "bg-neutral-100 text-neutral-600",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold whitespace-nowrap", tones[tone], className)}>
      {Icon && <Icon aria-hidden className="size-3.5 shrink-0" />}
      {children}
    </span>
  );
}

export function FragileChip() {
  return (
    <Chip tone="danger" icon={Wine}>
      Dễ vỡ
    </Chip>
  );
}

/** Ảnh thùng thu nhỏ hoặc khung sọc "Ảnh thùng" khi chưa có ảnh. */
export function BoxThumb({ url, alt, className }: { url?: string; alt: string; className?: string }) {
  return (
    <span className={cn("relative grid size-[76px] shrink-0 place-items-center overflow-hidden rounded-md", !url && PLACEHOLDER_STRIPES, className)}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt} className="size-full object-cover" />
      ) : (
        <span className="flex flex-col items-center gap-1 text-center text-xs leading-snug font-semibold text-[#5c5142]">
          <Camera aria-hidden className="size-5" strokeWidth={1.75} />
          Ảnh thùng
        </span>
      )}
    </span>
  );
}

export const PLACEHOLDER_STRIPES =
  "bg-neutral-150 [background-image:repeating-linear-gradient(135deg,rgba(107,94,75,0.09)_0_2px,transparent_2px_14px)]";

/** Dòng thông tin trái/phải (dt/dd). */
export function InfoRow({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <dt className="text-base text-neutral-600">{label}</dt>
      <dd className="text-right text-base font-bold">{children}</dd>
    </div>
  );
}
