"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock, Package, Phone, Truck, UserRound } from "lucide-react";
import { ZaloIcon } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { districtCoord, pointAlong, simulatedRoute, SIMULATED_TRIP_MINUTES, WAREHOUSE } from "@/lib/geo";
import type { DeliveryStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const TrackingMapInner = dynamic(() => import("./tracking-map-inner"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center bg-[#e9efe9] text-neutral-600">Đang tải bản đồ…</div>,
});

const STEPS: { key: DeliveryStatus; label: string }[] = [
  { key: "scheduled", label: "Đã nhận lịch" },
  { key: "en_route", label: "Đang đến" },
  { key: "arrived", label: "Đã đến" },
  { key: "done", label: "Hoàn tất" },
];

const hhmm = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(iso)) : "";

const maskPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length >= 6 ? `${d.slice(0, 2)}•• ••• ${d.slice(-3)}` : p;
};

/** Theo dõi chuyến xe kiểu ứng dụng gọi xe (design App-TheoDoi-Mobile). */
export function Tracking({
  status,
  startedAt,
  times,
  district,
  kind,
  driver,
  zaloUrl,
  info,
  boxCount,
  signHref,
}: {
  status: DeliveryStatus;
  startedAt: string | null;
  times: Partial<Record<DeliveryStatus, string | null>>;
  district: string;
  kind: "pickup" | "return" | "partial_return";
  driver: { name: string; phone: string; plate: string; vehicle: string } | null;
  zaloUrl: string;
  info: { label: string; value: string }[];
  boxCount: number;
  signHref?: string;
}) {
  const customer = districtCoord(district);
  const route = simulatedRoute(WAREHOUSE, customer);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (status !== "en_route") return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [status]);

  const total = SIMULATED_TRIP_MINUTES * 60_000;
  const progress =
    status === "arrived" || status === "done" ? 1 : status === "en_route" && startedAt ? Math.min(0.97, (now - Date.parse(startedAt)) / total) : 0;
  const etaMin = status === "en_route" ? Math.max(1, Math.ceil(((1 - progress) * total) / 60_000)) : 0;
  const etaClock = status === "en_route" && startedAt ? hhmm(new Date(Date.parse(startedAt) + total).toISOString()) : null;
  const position = pointAlong(route, progress);
  const stepIndex = STEPS.findIndex((s) => s.key === status);

  const headline =
    status === "en_route"
      ? { label: "Dự kiến đến", value: etaClock ?? "—" }
      : status === "arrived"
        ? { label: "Nhân viên đã đến", value: hhmm(times.arrived) || "Đã đến" }
        : status === "done"
          ? { label: "Hoàn tất lúc", value: hhmm(times.done) || "Hoàn tất" }
          : { label: "Trạng thái", value: "Chờ xuất phát" };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-6">
      <div
        role="img"
        aria-label={`Bản đồ chuyến xe tới ${district}`}
        className="relative -mx-4 -mt-4 h-[340px] overflow-hidden bg-[#e9efe9] md:mt-0 lg:sticky lg:top-8 lg:mx-0 lg:h-[600px] lg:rounded-[20px] lg:border lg:border-neutral-200"
      >
        <TrackingMapInner route={route} position={position} origin={WAREHOUSE} destination={customer} />
      </div>

      <section className="relative z-[500] -mx-4 -mt-7 flex flex-col gap-[18px] rounded-t-[28px] bg-white px-4 pt-5 pb-8 shadow-[0_-8px_24px_rgba(28,42,42,0.08)] lg:mx-0 lg:mt-0 lg:rounded-[20px] lg:border lg:border-neutral-200 lg:p-5 lg:shadow-none">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[15px] text-neutral-600">{headline.label}</p>
            <p className="text-[32px] leading-[1.1] font-extrabold text-primary-700 tabular-nums">{headline.value}</p>
          </div>
          {status === "en_route" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-100 px-3.5 py-2 text-base font-extrabold text-accent-800">
              <Clock className="size-4" aria-hidden /> còn khoảng {etaMin} phút
            </span>
          )}
        </div>

        <ol aria-label="Trạng thái chuyến xe" className="flex">
          {STEPS.map((s, i) => {
            const reached = i <= stepIndex;
            return (
              <li key={s.key} aria-current={i === stepIndex ? "step" : undefined} className="relative flex flex-1 flex-col items-center gap-1.5 text-center">
                {i > 0 && <span aria-hidden className={cn("absolute top-[15px] right-1/2 h-1 w-full", reached ? "bg-primary-700" : "bg-neutral-200")} />}
                <span
                  className={cn(
                    "relative grid size-8 place-items-center rounded-full border-[3px] border-white text-sm font-extrabold",
                    reached ? "bg-primary-700 text-white shadow-[0_0_0_1px_#0F5E5B]" : "bg-neutral-200 text-neutral-600 shadow-[0_0_0_1px_#E6DFD3]",
                  )}
                >
                  {i < stepIndex || status === "done" ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i === stepIndex && s.key === "en_route" ? <Truck className="size-4" aria-hidden /> : i + 1}
                </span>
                <span className={cn("text-sm leading-tight", i === stepIndex ? "font-extrabold text-foreground" : reached ? "font-semibold text-foreground" : "font-semibold text-neutral-600")}>
                  {s.label}
                </span>
                <span className="text-[13px] text-neutral-600">{reached ? hhmm(times[s.key]) || " " : " "}</span>
              </li>
            );
          })}
        </ol>

        {driver ? (
          <>
            <div className="flex items-center gap-3 rounded-[20px] border border-neutral-200 bg-white p-3.5">
              <span
                aria-label="Ảnh nhân viên"
                role="img"
                className="grid size-16 shrink-0 place-items-center rounded-full bg-neutral-150 text-[#5c5142] [background-image:repeating-linear-gradient(135deg,rgba(107,94,75,0.09)_0_2px,transparent_2px_14px)]"
              >
                <UserRound className="size-6" aria-hidden strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-extrabold">{driver.name}</p>
                <p className="text-sm text-neutral-600">Nhân viên giao nhận Aura Vault</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-sm font-bold">
                    <Truck className="size-3.5" aria-hidden /> {driver.plate}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-sm font-bold">
                    <Phone className="size-3.5" aria-hidden /> SĐT {maskPhone(driver.phone)}
                  </span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <a href={`tel:${driver.phone.replace(/\s/g, "")}`} className={buttonVariants({ size: "lg", className: "w-full" })}>
                <Phone data-icon="inline-start" /> Gọi
              </a>
              <a href={zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo", size: "lg", className: "w-full" })}>
                <ZaloIcon className="size-5" /> Zalo
              </a>
            </div>
          </>
        ) : (
          <div className="rounded-[20px] border-2 border-dashed border-neutral-200 p-4 text-base text-neutral-600">
            Điều phối viên sẽ gán nhân viên và gửi thông tin (tên, biển số xe) trước giờ hẹn.
          </div>
        )}

        <dl className="flex flex-col gap-2.5 rounded-[20px] border border-neutral-200 bg-white p-4">
          {info.map((r) => (
            <div key={r.label} className="flex items-start justify-between gap-3">
              <dt className="text-base text-neutral-600">{r.label}</dt>
              <dd className="text-right text-base font-bold">{r.value}</dd>
            </div>
          ))}
        </dl>

        {kind === "pickup" && (
          <p className="flex items-start gap-2.5 rounded-[14px] bg-primary-50 px-3.5 py-3 text-base leading-normal font-semibold text-primary-800">
            <Package className="mt-0.5 size-5 shrink-0" aria-hidden />
            Nhân viên mang theo {boxCount} thùng nhựa, màng PE, xốp nổ, seal và tem QR.
          </p>
        )}

        {signHref && (
          <Link href={signHref} className={buttonVariants({ variant: status === "arrived" ? "cta" : "outline", size: "lg", className: "w-full" })}>
            Đến bước ký {kind === "pickup" ? "bàn giao" : "nhận hàng"} <ArrowRight data-icon="inline-end" />
          </Link>
        )}
        <p className="text-sm text-neutral-600">Prototype: vị trí xe được mô phỏng theo thời gian từ lúc nhân viên xuất phát.</p>
      </section>
    </div>
  );
}
