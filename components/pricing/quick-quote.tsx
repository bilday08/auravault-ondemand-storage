"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeCheck, Calendar, CircleCheck, GraduationCap, ReceiptText, ShieldCheck, Sofa } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { computeQuote, type Quote, type QuoteInput } from "@/lib/pricing/engine";
import { DEFAULT_QUOTE, quoteToParams } from "@/lib/pricing/params";
import { formatVnd } from "@/lib/pricing/format";
import { ADDONS, STORAGE_PLANS, TRANSPORT_LABEL, UNIT_LABEL } from "@/lib/pricing/config";
import { Field, SegmentPicker, Segmented, Stepper } from "./controls";

/** Mặc định theo design: hộ sửa nhà, 10 thùng M, 3 tháng, có đóng gói. */
const START: QuoteInput = { ...DEFAULT_QUOTE.renovation, quantity: 10, durationQty: 3 };

type Row = { label: string; detail: string; amount: number; free?: boolean };

function summaryRows(quote: Quote): Row[] {
  const { input } = quote;
  const unit = UNIT_LABEL[input.durationUnit];
  const discount = quote.lines.find((l) => l.group === "discount");
  const storage = quote.lines.filter((l) => l.group === "storage");
  const rows: Row[] = [
    {
      label: `Lưu kho ${quote.boxCount} thùng M × ${input.durationQty} ${unit}`,
      detail: discount ? discount.label.replace("Chiết khấu kỳ hạn", "Đã giảm") : storage.map((l) => l.label).join(" + "),
      amount: quote.storageNet,
    },
  ];
  if (input.packing === "full") {
    rows.push({
      label: "Đóng gói trọn gói tại nhà",
      detail: quote.packingFee === 0 ? "Miễn phí nhân công cho hợp đồng sửa nhà từ 3 tháng" : `${formatVnd(ADDONS.packingPerBox)}/thùng × ${quote.boxCount} thùng`,
      amount: quote.packingFee,
      free: quote.packingFee === 0,
    });
  } else {
    rows.push({ label: "Tự đóng gói", detail: "Giao thùng rỗng trước 1–2 ngày", amount: 0 });
  }
  const outFree = quote.lines.some((l) => l.group === "transport_out" && l.waived);
  rows.push({
    label: `Vận chuyển ${input.transport === "pooled" ? "gom chuyến" : "xe riêng"} 2 chiều`,
    detail: outFree
      ? `Chiều đi miễn phí (từ ${ADDONS.pooledFreeLegMinBoxes} thùng, trên 1 tháng)`
      : input.transport === "pooled"
        ? `${formatVnd(ADDONS.pooledPerBoxPerLeg)}/thùng/lượt`
        : TRANSPORT_LABEL.express,
    amount: quote.transportOut + quote.transportBack,
  });
  return rows;
}

/** Widget báo giá nhanh trên trang chủ: nhu cầu, số thùng, thời gian, đóng gói → tổng tiền ngay. */
export function QuickQuote() {
  const [q, setQ] = useState<QuoteInput>(START);
  const set = (patch: Partial<QuoteInput>) => setQ((prev) => ({ ...prev, ...patch }));
  const quote = useMemo(() => computeQuote(q), [q]);
  const unit = UNIT_LABEL[quote.input.durationUnit];

  return (
    <section
      id="bao-gia-nhanh"
      aria-labelledby="bgn-t"
      className="flex scroll-mt-28 flex-col gap-[18px] rounded-[24px] border border-neutral-200 bg-white p-5 shadow-lg md:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="bgn-t" className="text-2xl leading-snug font-extrabold">
            Báo giá nhanh
          </h2>
          <p className="mt-1 text-[15px] leading-snug text-neutral-600">Giá hiện ngay – không cần để lại số điện thoại.</p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-accent-100 text-accent-800" aria-hidden>
          <ReceiptText className="size-6" strokeWidth={1.75} />
        </span>
      </div>

      <Field label="Nhu cầu của bạn">
        <SegmentPicker value={q} set={(next) => setQ({ ...next, plan: "M", packing: next.segment === "renovation" ? "full" : "self" })} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Số thùng chuẩn" hint="Thùng nhựa 60×40×40 cm">
          <Stepper label="số thùng" value={q.quantity} min={1} max={60} onChange={(n) => set({ quantity: n })} suffix="thùng" />
        </Field>
        <Field label="Thời gian gửi" hint={`Tính theo ${unit}`}>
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
            {
                value: "full",
                label: (
                  <>
                    <span className="max-sm:hidden">Có, đóng gói giúp</span>
                    <span className="sm:hidden">Đóng gói giúp</span>
                  </>
                ),
              },
            { value: "self", label: "Tôi tự đóng" },
          ]}
        />
      </Field>

      <div className="flex flex-col gap-3 rounded-[18px] border border-primary-200 bg-primary-50 p-4 md:p-[18px]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[15px] font-semibold text-primary-800">
              Tổng ước tính {q.durationQty} {unit} · gồm vận chuyển 2 chiều
            </p>
            <p className="text-[34px] leading-[1.15] font-extrabold text-primary-700 tabular-nums md:text-[40px]" aria-live="polite">
              {formatVnd(quote.total)}
            </p>
          </div>
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-success-100 px-3.5 py-2 text-[15px] leading-tight font-semibold text-success-800">
            <BadgeCheck className="size-[18px]" aria-hidden strokeWidth={1.75} /> Không phí ẩn
          </span>
        </div>
        <ul className="flex flex-col gap-2.5 border-t border-dashed border-primary-200 pt-3">
          {summaryRows(quote).map((r) => (
            <li key={r.label} className="flex items-start justify-between gap-3">
              <span className="text-base leading-snug">
                {r.label}
                <span className="block text-sm text-neutral-600">{r.detail}</span>
              </span>
              <span className="shrink-0 text-[17px] font-bold tabular-nums">
                {r.free ? (
                  <span className="inline-flex items-center gap-1 text-success-800">
                    <CircleCheck className="size-4" aria-hidden /> Miễn phí
                  </span>
                ) : (
                  formatVnd(r.amount)
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="flex items-start gap-2 text-base font-bold text-success-800">
          <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden strokeWidth={1.75} />
          Cam kết không phí ẩn – giá trên là giá bạn trả.
        </p>
        <p className="text-base">
          Trả hôm nay chỉ <b className="tabular-nums">{formatVnd(quote.dueNow)}</b>, phần còn lại trả theo kỳ.
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Link href={`/app/dat-lich?${quoteToParams(q)}`} className={buttonVariants({ variant: "cta", size: "lg", className: "w-full" })}>
          <Calendar aria-hidden />
          Đặt lịch với giá này
        </Link>
        <Link href={`/bang-gia?${quoteToParams(q)}#uoc-tinh`} className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}>
          Xem chi tiết chi phí
        </Link>
      </div>

      {q.segment === "renovation" ? (
        <p className="flex gap-2.5 text-[15px] leading-normal text-neutral-600">
          <Sofa className="mt-0.5 size-5 shrink-0 text-primary-700" aria-hidden strokeWidth={1.75} />
          <span>
            Đồ nhiều, có tủ, giường, sofa? <b className="text-neutral-900">Gói Sửa nhà Căn hộ</b> {formatVnd(STORAGE_PLANS.RENO_APT.monthPrice)}/tháng chứa 20
            thùng M hoặc ~2 m³.
          </span>
        </p>
      ) : (
        <p className="flex gap-2.5 text-[15px] leading-normal text-neutral-600">
          <GraduationCap className="mt-0.5 size-5 shrink-0 text-primary-700" aria-hidden strokeWidth={1.75} />
          <span>
            Là sinh viên? <b className="text-neutral-900">Miễn cọc 0đ</b> khi xác thực thẻ SV/CCCD trên app.
          </span>
        </p>
      )}
    </section>
  );
}
