"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Check, MessageCircle, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { districtCoord, pointAlong, simulatedRoute, SIMULATED_TRIP_MINUTES, WAREHOUSE } from "@/lib/geo";
import type { DeliveryStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const TrackingMapInner = dynamic(() => import("./tracking-map-inner"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center bg-muted text-muted-foreground">Đang tải bản đồ…</div>,
});

const STEPS: { key: DeliveryStatus; label: string }[] = [
  { key: "scheduled", label: "Đã nhận lịch" },
  { key: "en_route", label: "Đang đến" },
  { key: "arrived", label: "Đã đến" },
  { key: "done", label: "Hoàn tất" },
];

export function Tracking({
  status,
  startedAt,
  district,
  kind,
  driver,
  zaloUrl,
}: {
  status: DeliveryStatus;
  startedAt: string | null;
  district: string;
  kind: "pickup" | "return" | "partial_return";
  driver: { name: string; phone: string; plate: string; vehicle: string } | null;
  zaloUrl: string;
}) {
  const customer = districtCoord(district);
  // Lấy đồ: xe đi từ kho → nhà khách. Giao trả: cũng từ kho → nhà khách.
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
  const position = pointAlong(route, progress);
  const stepIndex = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="relative h-[380px] overflow-hidden rounded-3xl border md:h-[480px]">
        <TrackingMapInner route={route} position={position} origin={WAREHOUSE} destination={customer} />
        {status === "en_route" && (
          <div className="absolute top-3 left-3 z-[400] rounded-2xl bg-card px-4 py-2 shadow-lg">
            <p className="text-sm text-muted-foreground">Dự kiến đến sau</p>
            <p className="text-2xl font-extrabold text-primary">{etaMin} phút</p>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <ol className="rounded-2xl border bg-card p-5">
          {STEPS.map((s, i) => (
            <li key={s.key} className="relative flex items-center gap-3 pb-5 last:pb-0">
              {i < STEPS.length - 1 && <span className={cn("absolute top-8 left-[13px] h-[calc(100%-1.5rem)] w-0.5", i < stepIndex ? "bg-primary" : "bg-border")} aria-hidden />}
              <span className={cn("grid size-7 place-items-center rounded-full border-2", i <= stepIndex ? "border-primary bg-primary text-white" : "border-border bg-card")}>
                {i <= stepIndex && <Check className="size-4" />}
              </span>
              <span className={cn("text-base", i === stepIndex ? "font-bold text-primary" : i < stepIndex ? "font-medium" : "text-muted-foreground")}>
                {s.label}
                {s.key === "arrived" && kind === "pickup" && " — đóng gói & ký bàn giao"}
              </span>
            </li>
          ))}
        </ol>

        {driver ? (
          <div className="rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-secondary text-2xl font-bold text-primary" aria-hidden>
                {driver.name.split(" ").pop()?.[0]}
              </span>
              <div>
                <p className="text-lg font-bold">{driver.name}</p>
                <p className="text-muted-foreground">
                  {driver.vehicle} · <span className="font-mono font-semibold text-foreground">{driver.plate}</span>
                </p>
                <p className="text-sm text-muted-foreground">Nhân viên Aura Vault · đã xác minh</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={`tel:${driver.phone.replace(/\s/g, "")}`} className={buttonVariants({ variant: "outline" })}>
                <Phone data-icon="inline-start" /> Gọi
              </a>
              <a href={zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo" })}>
                <MessageCircle data-icon="inline-start" /> Zalo
              </a>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed bg-card p-5 text-muted-foreground">Điều phối viên sẽ gán tài xế và gửi thông tin trước giờ hẹn.</div>
        )}
      </div>
    </div>
  );
}
