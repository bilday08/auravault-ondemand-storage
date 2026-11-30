import QRCode from "qrcode";
import type { ReactNode } from "react";
import { BOX_STATUS_LABEL, DELIVERY_STATUS_LABEL, ORDER_STATUS_LABEL, type BoxStatus, type DeliveryStatus, type OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const BOX_TONE: Record<BoxStatus, string> = {
  awaiting_pickup: "bg-warning-soft text-warning",
  picked_up: "bg-info-soft text-info",
  stored: "bg-success-soft text-success",
  out_for_delivery: "bg-accent text-accent-foreground",
  returned: "bg-muted text-muted-foreground",
};

export function BoxStatusBadge({ status, className }: { status: BoxStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap", BOX_TONE[status], className)}>
      {BOX_STATUS_LABEL[status]}
    </span>
  );
}

const ORDER_TONE: Record<OrderStatus, string> = {
  pending_payment: "bg-warning-soft text-warning",
  scheduled: "bg-info-soft text-info",
  picking_up: "bg-info-soft text-info",
  stored: "bg-success-soft text-success",
  returning: "bg-accent text-accent-foreground",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-muted text-muted-foreground",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-sm font-semibold", ORDER_TONE[status])}>{ORDER_STATUS_LABEL[status]}</span>;
}

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  const tone = status === "done" ? "bg-success-soft text-success" : status === "en_route" || status === "arrived" ? "bg-accent text-accent-foreground" : "bg-info-soft text-info";
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-sm font-semibold", tone)}>{DELIVERY_STATUS_LABEL[status]}</span>;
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
