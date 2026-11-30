import type { ReactNode } from "react";
import { BadgeCheck, CircleCheck, Info } from "lucide-react";
import type { Quote, QuoteLine } from "@/lib/pricing/engine";
import { formatVnd } from "@/lib/pricing/format";
import { UNIT_LABEL } from "@/lib/pricing/config";
import { cn } from "@/lib/utils";

type Row = { key: string; label: string; detail?: string; amount: number; waived?: boolean };

/** Gộp dòng bốc xếp tầng vào chiều vận chuyển tương ứng (design: "Chiều đi: … + tầng 3"). */
function legRows(lines: QuoteLine[], prefix: string): Row[] {
  if (!lines.length) return [];
  const [base, ...extras] = lines;
  if (!extras.length) return [{ key: base.key, label: base.label, detail: base.detail, amount: base.amount, waived: base.waived }];
  const floorText = extras.map((e) => e.label.match(/tầng \d+/)?.[0]).filter(Boolean).join(", ");
  return [
    {
      key: base.key,
      label: `${prefix}${floorText ? ` + ${floorText}` : ""}`,
      detail: [base.waived ? "Miễn phí vận chuyển" : formatVnd(base.amount), ...extras.map((e) => `${formatVnd(e.amount)} (không thang máy)`)].join(" + "),
      amount: lines.reduce((s, l) => s + l.amount, 0),
    },
  ];
}

function groupsOf(quote: Quote): { title: string; rows: Row[] }[] {
  const by = (g: QuoteLine["group"]) => quote.lines.filter((l) => l.group === g);
  const simple = (ls: QuoteLine[]): Row[] => ls.map((l) => ({ key: l.key, label: l.label, detail: l.detail, amount: l.amount, waived: l.waived }));
  return [
    { title: "Phí lưu kho", rows: simple(by("storage")) },
    { title: "Ưu đãi", rows: simple(by("discount")) },
    { title: "Đóng gói", rows: simple(by("packing")) },
    {
      title: "Vận chuyển & bốc xếp",
      rows: [...legRows(by("transport_out"), "Chiều đi (lấy đồ)"), ...legRows(by("transport_back"), "Chiều về (giao trả)")],
    },
  ].filter((g) => g.rows.length);
}

export function PriceSummary({
  quote,
  className,
  compact = false,
  showSchedule = true,
  subtitle,
  footer,
  title = "Tóm tắt chi phí",
}: {
  quote: Quote;
  className?: string;
  compact?: boolean;
  showSchedule?: boolean;
  /** Dòng phụ dưới tiêu đề; mặc định "N thùng chuẩn · thời gian". */
  subtitle?: ReactNode;
  /** Nội dung cuối thẻ (vd. nút Đặt lịch). */
  footer?: ReactNode;
  title?: string;
}) {
  const unit = UNIT_LABEL[quote.input.durationUnit];
  return (
    <section className={cn("flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-lg md:p-6", className)} aria-label="Tóm tắt chi phí">
      <div className="flex flex-col gap-2">
        <h3 className="text-h4 font-extrabold">{title}</h3>
        <p className="text-[15px] text-neutral-600">
          {subtitle ?? `${quote.boxCount} thùng chuẩn · ${quote.input.durationQty} ${unit}`}
        </p>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-success-100 px-3.5 py-2 text-[15px] leading-tight font-semibold text-success-800">
          <BadgeCheck className="size-[18px]" aria-hidden strokeWidth={1.75} /> Không phí ẩn
        </span>
      </div>

      {!compact && (
        <dl className="flex flex-col gap-4">
          {groupsOf(quote).map((g) => (
            <div key={g.title} className="flex flex-col gap-1.5">
              <dt className="text-sm font-bold tracking-[0.04em] text-neutral-600 uppercase">{g.title}</dt>
              {g.rows.map((l) => (
                <dd key={l.key} className="flex items-start justify-between gap-3">
                  <span className="text-base leading-snug">
                    {l.label}
                    {l.detail && <span className="block text-sm text-neutral-600">{l.detail}</span>}
                  </span>
                  <span className={cn("shrink-0 text-[17px] font-bold tabular-nums", l.amount < 0 && "text-success-800")}>
                    {l.waived ? (
                      <span className="inline-flex items-center gap-1 text-success-800">
                        <CircleCheck className="size-4" aria-hidden /> Miễn phí
                      </span>
                    ) : l.amount < 0 ? (
                      `−${formatVnd(-l.amount)}`
                    ) : (
                      formatVnd(l.amount)
                    )}
                  </span>
                </dd>
              ))}
            </div>
          ))}
        </dl>
      )}

      <div className="flex items-end justify-between gap-3 border-t-2 border-dashed border-neutral-200 pt-4">
        <span className="text-base leading-snug font-bold">Tổng ước tính cả kỳ</span>
        <span className="text-[32px] leading-tight font-extrabold text-primary-700 tabular-nums md:text-price-xl">{formatVnd(quote.total)}</span>
      </div>

      {showSchedule && (
        <div className="flex flex-col gap-2 rounded-lg bg-neutral-100 p-4">
          <div className="flex justify-between gap-3 text-lg">
            <span className="font-bold">Cần trả hôm nay</span>
            <span className="font-extrabold tabular-nums">{formatVnd(quote.dueNow)}</span>
          </div>
          <ul className="flex flex-col gap-1 text-[15px] text-neutral-600">
            {quote.dueNowLines.map((l) => (
              <li key={l.label} className="flex justify-between gap-3">
                <span>{l.label}</span>
                <span className="tabular-nums">{formatVnd(l.amount)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex justify-between gap-3 border-t border-neutral-200 pt-2 text-base">
            <span>Trả sau (theo kỳ & khi nhận lại đồ)</span>
            <span className="font-bold tabular-nums">{formatVnd(quote.dueLater)}</span>
          </div>
          {quote.refundableDeposit > 0 ? (
            <div className="flex justify-between gap-3 font-bold text-warning-800">
              <span>Tiền cọc (hoàn lại khi kết thúc)</span>
              <span className="tabular-nums">{formatVnd(quote.refundableDeposit)}</span>
            </div>
          ) : quote.input.segment === "student" && quote.input.studentVerified ? (
            <div className="flex justify-between gap-3 font-bold text-success-800">
              <span className="inline-flex items-center gap-1.5">
                <CircleCheck className="size-4" aria-hidden /> Tiền cọc – đã xác thực thẻ SV
              </span>
              <span className="tabular-nums">{formatVnd(0)}</span>
            </div>
          ) : null}
        </div>
      )}

      {quote.notes.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {quote.notes.map((n) => (
            <li key={n} className="flex gap-2 text-[15px] leading-snug text-neutral-600">
              <Info className="mt-0.5 size-4 shrink-0 text-primary-700" aria-hidden /> {n}
            </li>
          ))}
        </ul>
      )}

      {footer}
    </section>
  );
}
