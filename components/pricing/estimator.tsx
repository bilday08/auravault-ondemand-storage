"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { computeQuote, type QuoteInput } from "@/lib/pricing/engine";
import { DEFAULT_QUOTE, quoteToParams } from "@/lib/pricing/params";
import { formatVnd } from "@/lib/pricing/format";
import {
  Field,
  FloorsPicker,
  GroupBookingToggle,
  PackingPicker,
  PlanPicker,
  QuantityAndDuration,
  SegmentPicker,
  TransportPicker,
} from "./controls";
import { PriceSummary } from "./price-summary";

export function Estimator({ initial }: { initial?: QuoteInput | null }) {
  const [q, setQ] = useState<QuoteInput>(initial ?? DEFAULT_QUOTE.renovation);
  const set = (patch: Partial<QuoteInput>) => setQ((prev) => ({ ...prev, ...patch }));
  const quote = useMemo(() => computeQuote(q), [q]);
  const bookHref = `/app/dat-lich?${quoteToParams(q)}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="space-y-7 rounded-3xl border bg-card p-5 md:p-7">
        <Field label="1. Nhu cầu của bạn">
          <SegmentPicker value={q} set={setQ} />
        </Field>
        <Field label="2. Chọn gói lưu kho">
          <PlanPicker value={q} set={set} />
        </Field>
        <QuantityAndDuration value={q} set={set} />
        <Field label="3. Đóng gói">
          <PackingPicker value={q} set={set} />
        </Field>
        <Field label="4. Vận chuyển">
          <TransportPicker value={q} set={set} />
        </Field>
        <FloorsPicker value={q} set={set} />
        <GroupBookingToggle value={q} set={set} />
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <PriceSummary quote={quote} />
        <Link href={bookHref} className={buttonVariants({ variant: "cta", size: "lg", className: "mt-4 hidden w-full lg:inline-flex" })}>
          Đặt lịch với cấu hình này <ArrowRight data-icon="inline-end" />
        </Link>
      </div>

      {/* Thanh tổng tiền dính đáy trên mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 p-3 pr-36 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Tổng ước tính</p>
            <p className="text-xl font-extrabold text-primary tabular-nums">{formatVnd(quote.total)}</p>
          </div>
          <Link href={bookHref} className={buttonVariants({ variant: "cta" })}>
            Đặt lịch
          </Link>
        </div>
      </div>
    </div>
  );
}
