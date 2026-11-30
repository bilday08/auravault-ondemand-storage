import { BadgeCheck, Info } from "lucide-react";
import type { Quote } from "@/lib/pricing/engine";
import { formatVnd } from "@/lib/pricing/format";
import { UNIT_LABEL } from "@/lib/pricing/config";
import { cn } from "@/lib/utils";

const GROUP_TITLE: Record<string, string> = {
  storage: "Phí lưu kho",
  discount: "Ưu đãi",
  packing: "Đóng gói",
  transport_out: "Vận chuyển chiều đi",
  transport_back: "Vận chuyển chiều về",
};

export function PriceSummary({
  quote,
  className,
  compact = false,
  showSchedule = true,
}: {
  quote: Quote;
  className?: string;
  compact?: boolean;
  showSchedule?: boolean;
}) {
  const groups = ["storage", "discount", "packing", "transport_out", "transport_back"] as const;
  const unit = UNIT_LABEL[quote.input.durationUnit];
  return (
    <section className={cn("rounded-2xl border bg-card p-5 shadow-sm", className)} aria-label="Tóm tắt chi phí">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-bold">Tóm tắt chi phí</h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success">
          <BadgeCheck className="size-4" aria-hidden /> Không phí ẩn
        </span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {quote.boxCount} thùng chuẩn tương đương · {quote.input.durationQty} {unit}
      </p>

      {!compact && (
        <dl className="mt-4 space-y-4">
          {groups.map((g) => {
            const lines = quote.lines.filter((l) => l.group === g);
            if (!lines.length) return null;
            return (
              <div key={g}>
                <dt className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{GROUP_TITLE[g]}</dt>
                {lines.map((l) => (
                  <dd key={l.key} className="flex items-start justify-between gap-3 py-1">
                    <span className="text-[15px]">
                      {l.label}
                      {l.detail && <span className="block text-sm text-muted-foreground">{l.detail}</span>}
                    </span>
                    <span className={cn("shrink-0 font-semibold tabular-nums", l.amount < 0 && "text-success")}>
                      {l.waived ? <span className="text-success">Miễn phí</span> : formatVnd(l.amount)}
                    </span>
                  </dd>
                ))}
              </div>
            );
          })}
        </dl>
      )}

      <div className="mt-4 flex items-end justify-between border-t pt-4">
        <span className="text-base font-semibold">Tổng ước tính cả kỳ</span>
        <span className="text-2xl font-extrabold text-primary tabular-nums md:text-3xl">{formatVnd(quote.total)}</span>
      </div>

      {showSchedule && (
        <div className="mt-4 grid gap-2 rounded-xl bg-muted p-4">
          <div className="flex justify-between gap-3">
            <span className="font-semibold">Cần trả hôm nay</span>
            <span className="font-bold tabular-nums">{formatVnd(quote.dueNow)}</span>
          </div>
          <ul className="space-y-0.5 text-sm text-muted-foreground">
            {quote.dueNowLines.map((l) => (
              <li key={l.label} className="flex justify-between gap-3">
                <span>{l.label}</span>
                <span className="tabular-nums">{formatVnd(l.amount)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between gap-3 border-t border-border pt-2">
            <span>Trả sau (theo kỳ & khi nhận lại đồ)</span>
            <span className="font-semibold tabular-nums">{formatVnd(quote.dueLater)}</span>
          </div>
          {quote.refundableDeposit > 0 && (
            <div className="flex justify-between gap-3 text-warning">
              <span>Tiền cọc (hoàn lại khi kết thúc)</span>
              <span className="font-semibold tabular-nums">{formatVnd(quote.refundableDeposit)}</span>
            </div>
          )}
        </div>
      )}

      {quote.notes.length > 0 && (
        <ul className="mt-3 space-y-1">
          {quote.notes.map((n) => (
            <li key={n} className="flex gap-2 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> {n}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
