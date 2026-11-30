"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeCheck, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { computeQuote, type QuoteInput } from "@/lib/pricing/engine";
import { DEFAULT_QUOTE, quoteToParams } from "@/lib/pricing/params";
import { formatVnd } from "@/lib/pricing/format";
import { UNIT_LABEL } from "@/lib/pricing/config";
import { Field, SegmentPicker, Segmented, Stepper } from "./controls";

/** Widget báo giá nhanh trên trang chủ: nhu cầu, số thùng, thời gian, đóng gói → tổng tiền ngay. */
export function QuickQuote() {
  const [q, setQ] = useState<QuoteInput>({ ...DEFAULT_QUOTE.student, plan: "M" });
  const set = (patch: Partial<QuoteInput>) => setQ((prev) => ({ ...prev, ...patch }));
  const quote = useMemo(() => computeQuote(q), [q]);
  const unit = UNIT_LABEL[quote.input.durationUnit];

  return (
    <div id="bao-gia-nhanh" className="rounded-3xl border bg-card p-5 shadow-xl shadow-primary/5 md:p-6">
      <h2 className="text-xl font-bold">Báo giá nhanh</h2>
      <p className="mb-4 text-sm text-muted-foreground">Chọn nhu cầu — giá hiện ngay, không cần để lại số điện thoại.</p>
      <div className="space-y-4">
        <SegmentPicker value={q} set={(next) => setQ({ ...next, plan: "M" })} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Số thùng chuẩn">
            <Stepper label="số thùng" value={q.quantity} min={1} max={60} onChange={(n) => set({ quantity: n })} suffix="thùng" />
          </Field>
          <Field label={`Thời gian gửi`}>
            <Stepper
              label="thời gian gửi"
              value={q.durationQty}
              min={1}
              max={q.durationUnit === "week" ? 52 : 24}
              onChange={(n) => set({ durationQty: n })}
              suffix={unit}
            />
          </Field>
        </div>
        <Field label="Cần nhân viên đóng gói?">
          <Segmented
            label="Đóng gói"
            value={q.packing}
            onChange={(v) => set({ packing: v })}
            options={[
              { value: "full", label: "Có, đóng gói giúp" },
              { value: "self", label: "Tôi tự đóng" },
            ]}
          />
        </Field>
      </div>
      <div className="mt-5 rounded-2xl bg-secondary p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-secondary-foreground">Tổng ước tính ({q.durationQty} {unit}, gồm vận chuyển 2 chiều)</p>
            <p className="text-3xl font-extrabold text-primary tabular-nums">{formatVnd(quote.total)}</p>
          </div>
          <span className="hidden items-center gap-1 rounded-full bg-card px-3 py-1 text-sm font-semibold text-success sm:inline-flex">
            <BadgeCheck className="size-4" aria-hidden /> Không phí ẩn
          </span>
        </div>
        <p className="mt-1 text-sm text-secondary-foreground">
          Trả hôm nay chỉ <strong>{formatVnd(quote.dueNow)}</strong>
          {quote.notes[0] ? ` · ${quote.notes[0]}` : ""}
        </p>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Link href={`/app/dat-lich?${quoteToParams(q)}`} className={buttonVariants({ variant: "cta", size: "lg" })}>
          Đặt lịch với giá này <ArrowRight data-icon="inline-end" />
        </Link>
        <Link href={`/bang-gia?${quoteToParams(q)}#uoc-tinh`} className={buttonVariants({ variant: "outline", size: "lg" })}>
          Xem chi tiết chi phí
        </Link>
      </div>
    </div>
  );
}
