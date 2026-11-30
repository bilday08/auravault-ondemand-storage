import QRCode from "qrcode";
import { CircleCheck, CircleX, Clock, MapPin, PackageCheck, Truck, Wallet, Warehouse, type LucideIcon } from "lucide-react";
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
  const svg = await QRCode.toString(value, { type: "svg", margin: 1, width: size, color: { dark: "#0b3f3d", light: "#ffffff" } });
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

export function EmptyState({ title, body, action, icon }: { title: string; body?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed bg-card p-10 text-center">
      {icon && <div className="mb-3 text-primary">{icon}</div>}
      <h2 className="text-xl font-bold">{title}</h2>
      {body && <p className="mt-1 max-w-md text-muted-foreground">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-extrabold">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-2xl border bg-card p-5", className)}>{children}</section>;
}
