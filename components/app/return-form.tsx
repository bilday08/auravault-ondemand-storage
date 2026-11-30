"use client";

import { useState, useTransition } from "react";
import { Check, CircleCheck, Loader2, MapPin, Wallet, Wine } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BoxThumb } from "@/components/app/ui";
import { requestReturn } from "@/app/actions/customer";
import { ADDONS } from "@/lib/pricing/config";
import { expressTripPrice, quotePartialReturn } from "@/lib/pricing/engine";
import { formatVnd } from "@/lib/pricing/format";
import { addDays } from "@/lib/dates";
import { DISTRICTS, PICKUP_SLOTS } from "@/lib/site";
import { cn } from "@/lib/utils";

interface BoxItem {
  id: string;
  code: string;
  label: string | null;
  seal: string | null;
  fragile: boolean;
  thumb?: string;
}

const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Rút đồ lẻ / Đặt giao lại (design App-RutDo-Mobile). */
export function ReturnForm({
  orderId,
  boxes,
  full,
  preselect,
  floors,
  transportBack,
  defaults,
  minFull,
  today,
}: {
  orderId: string;
  boxes: BoxItem[];
  full: boolean;
  preselect?: string;
  floors: number;
  transportBack: number;
  defaults: { address: string; district: string };
  minFull: string;
  today: string;
}) {
  const [selected, setSelected] = useState<string[]>(full ? boxes.map((b) => b.id) : preselect ? [preselect] : []);
  const [mode, setMode] = useState<"standard" | "express">("standard");
  const minDate = full ? minFull : today;
  const [date, setDate] = useState(minDate);
  const [slot, setSlot] = useState(PICKUP_SLOTS[2]);
  const [address, setAddress] = useState(defaults.address);
  const [district, setDistrict] = useState(defaults.district);
  const [editAddress, setEditAddress] = useState(!defaults.address);
  const [pending, start] = useTransition();

  const n = full ? boxes.length : selected.length;
  const standard = quotePartialReturn({ boxes: Math.max(1, n), mode: "standard", floors });
  const express = quotePartialReturn({ boxes: Math.max(1, n), mode: "express", floors });
  const fee = full ? transportBack : mode === "standard" ? standard.total : express.total;
  const trip = expressTripPrice(Math.max(1, n));
  const dayLabel = (d: string) => (d === today ? "Hôm nay" : d === addDays(today, 1) ? "Ngày mai" : ddmm(d));
  const days = [0, 1, 2].map((i) => addDays(minDate, i));

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const submit = () =>
    start(async () => {
      const res = await requestReturn({ orderId, boxIds: full ? boxes.map((b) => b.id) : selected, full, mode, date, slot, address, district });
      if (res && !res.ok) toast.error(res.error);
    });
  const cta = (
    <Button variant="cta" size="lg" className="w-full" disabled={pending || n === 0} onClick={submit}>
      {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
      {full ? "Đặt lịch giao trả" : "Xác nhận rút đồ"}
      {!pending && <Check data-icon="inline-end" />}
    </Button>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-[18px] pb-44 md:pb-0">
        <div className="flex flex-col gap-2">
          <p className="text-base leading-snug font-bold">
            {full ? `Giao trả toàn bộ ${boxes.length} thùng` : "Chọn 1–2 thùng cần lấy"}
            <span className="mt-0.5 block text-[15px] font-normal text-neutral-600">{full ? "Xe chở đồ về địa chỉ bạn chọn" : `Đã chọn ${n} thùng`}</span>
          </p>
          <ul className="flex flex-col gap-2 xl:grid xl:grid-cols-2">
            {boxes.map((b) => {
              const on = selected.includes(b.id);
              return (
                <li key={b.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    disabled={full}
                    onClick={() => toggle(b.id)}
                    className={cn(
                      "flex min-h-16 w-full items-center gap-2.5 rounded-[14px] border-2 px-3 py-2.5 text-left transition-colors",
                      on ? "border-primary-700 bg-primary-50" : "border-neutral-200 bg-white hover:border-primary-300",
                    )}
                  >
                    <span aria-hidden className={cn("grid size-[26px] shrink-0 place-items-center rounded-sm border-2", on ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-400 bg-white")}>
                      {on && <Check className="size-4" strokeWidth={3} />}
                    </span>
                    <BoxThumb url={b.thumb} alt="" className="size-11 [&_span]:text-[10px] [&_svg]:size-4" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-neutral-600">
                        {b.code}
                        {b.seal ? ` · SEAL ${b.seal.replace(/^SEAL\s*/i, "")}` : ""}
                      </span>
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[17px] font-extrabold">{b.label ?? "Thùng"}</span>
                        {b.fragile && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-danger-100 px-2 py-0.5 text-sm font-bold text-danger-800">
                            <Wine className="size-3.5" aria-hidden /> Dễ vỡ
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="addr" className="text-base font-bold">
            Địa chỉ nhận
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-neutral-600" aria-hidden />
            <Input id="addr" className="pl-11" value={address} readOnly={!editAddress} onChange={(e) => setAddress(e.target.value)} />
          </div>
          {editAddress ? (
            <select
              aria-label="Quận / huyện"
              className="h-13 w-full rounded-md border-2 border-input bg-white px-4 text-base outline-none focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          ) : (
            <button type="button" onClick={() => setEditAddress(true)} className="self-start text-[15px] font-bold text-primary-700 underline underline-offset-4">
              Giao đến địa chỉ khác
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-base font-bold">
            Ngày & khung giờ nhận
            {full && <span className="mt-0.5 block text-[15px] font-normal text-neutral-600">Giao trả toàn bộ: đặt trước 24–48h.</span>}
          </p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Ngày nhận">
            {days.map((d) => (
              <SlotChip key={d} selected={date === d} onSelect={() => setDate(d)}>
                <span className="text-base font-extrabold">{dayLabel(d)}</span>
                <span className="text-xs font-semibold">{ddmm(d)}</span>
              </SlotChip>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Khung giờ nhận">
            {PICKUP_SLOTS.map((s) => (
              <SlotChip key={s} selected={slot === s} onSelect={() => setSlot(s)}>
                <span className="inline-flex items-center gap-1 text-[15px] leading-tight font-extrabold">
                  {slot === s && <Check className="size-3.5 shrink-0" aria-hidden strokeWidth={3} />}
                  {s.replace(" – ", "–")}
                </span>
                <span className="text-xs font-semibold">{dayLabel(date)}</span>
              </SlotChip>
            ))}
          </div>
        </div>

        {!full && (
          <div className="flex flex-col gap-2">
            <p className="text-base font-bold">Cách giao</p>
            <div className="grid gap-2.5 xl:grid-cols-2">
              <ModeCard
                selected={mode === "standard"}
                onSelect={() => setMode("standard")}
                title="Rút lẻ tiêu chuẩn"
                chip={express.total > standard.total ? `Rẻ hơn ${formatVnd(express.total - standard.total)}` : undefined}
                description="Giao nội thành TP.HCM trong 24h, theo khung giờ bạn chọn"
                price={formatVnd(standard.total)}
                unit="/lượt giao"
              />
              <ModeCard
                selected={mode === "express"}
                onSelect={() => setMode("express")}
                title="Hỏa tốc"
                description={`Xe riêng đi thẳng, giao trong 2–4 giờ · ${trip.label.toLowerCase()}`}
                price={formatVnd(express.total)}
                unit="/chuyến"
              />
            </div>
            {floors > 1 && <p className="text-[15px] text-neutral-600">Đã gồm bốc xếp tầng {floors} ({formatVnd(ADDONS.perFloor)}/tầng từ tầng 2).</p>}
          </div>
        )}

        <p className="flex items-start gap-2.5 rounded-[14px] bg-primary-50 px-3.5 py-3 text-base leading-normal font-semibold text-primary-800">
          <Wallet className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>
            {full
              ? "Thanh toán phần còn lại sau khi nghiệm thu đồ nguyên vẹn. Quét QR trên từng thùng khi nhận để xác nhận đúng thùng."
              : "Thanh toán bằng ví điện tử hoặc QR chuyển khoản. Bạn quét QR trên thùng khi nhận để xác nhận đúng thùng."}
          </span>
        </p>
      </div>

      {/* Tóm tắt (desktop) */}
      <div className="hidden h-fit flex-col gap-3.5 rounded-[20px] border border-neutral-200 bg-white p-5 shadow-lg lg:sticky lg:top-8 lg:flex">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-h4 font-extrabold">Tóm tắt</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-success-100 px-3 py-1 text-sm font-bold text-success-800">
            <CircleCheck className="size-4" aria-hidden /> Không phí ẩn
          </span>
        </div>
        <dl className="flex flex-col gap-2 text-base">
          <div className="flex justify-between gap-3">
            <dt className="text-neutral-600">Số thùng</dt>
            <dd className="font-bold">{n}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-neutral-600">Thời gian</dt>
            <dd className="text-right font-bold">
              {slot} · {dayLabel(date)}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-neutral-600">{full ? "Phí chiều về (đã báo giá khi đặt)" : "Phí giao"}</dt>
            <dd className="font-bold tabular-nums">{fee ? formatVnd(fee) : "Miễn phí"}</dd>
          </div>
        </dl>
        <div className="flex items-end justify-between border-t border-dashed border-neutral-400 pt-3">
          <span className="font-bold">Tổng</span>
          <span className="text-price-xl font-extrabold text-primary-700 tabular-nums">{fee ? formatVnd(fee) : "0đ"}</span>
        </div>
        <p className="text-sm text-neutral-600">{full ? "Thanh toán phần còn lại sau khi nghiệm thu." : "Các thùng khác vẫn được giữ trong kho như cũ."}</p>
        {cta}
      </div>

      {/* Thanh hành động (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex flex-col gap-2.5 border-t border-neutral-200 bg-white px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(28,42,42,0.10)] lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold text-success-800">
              <CircleCheck className="size-4" aria-hidden /> Không phí ẩn
            </p>
            <p className="truncate text-sm text-neutral-600">
              {n} thùng · {slot.replace(" – ", "–")} {dayLabel(date).toLowerCase()}
            </p>
          </div>
          <p className="text-2xl leading-tight font-extrabold text-primary-700 tabular-nums">{fee ? formatVnd(fee) : "0đ"}</p>
        </div>
        {cta}
      </div>
    </div>
  );
}

function SlotChip({ selected, onSelect, children }: { selected: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-[52px] flex-col items-center justify-center rounded-md border-2 px-1.5 py-1.5 text-center leading-tight",
        selected ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-200 bg-white hover:border-primary-300",
      )}
    >
      {children}
    </button>
  );
}

function ModeCard({
  selected,
  onSelect,
  title,
  chip,
  description,
  price,
  unit,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  chip?: string;
  description: string;
  price: string;
  unit: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3.5 rounded-lg border-2 p-3.5 text-left transition-colors",
        selected ? "border-primary-700 bg-primary-50 shadow-md" : "border-neutral-200 bg-white hover:border-primary-300",
      )}
    >
      <span aria-hidden className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 bg-white", selected ? "border-primary-700" : "border-neutral-400")}>
        {selected && <span className="size-3 rounded-full bg-primary-700" />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-lg font-extrabold">{title}</span>
        {chip && <span className="self-start rounded-full bg-accent-100 px-2.5 py-0.5 text-sm font-bold text-accent-800">{chip}</span>}
        <span className="text-[15px] leading-snug text-neutral-600">{description}</span>
        <span className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xl font-extrabold text-primary-700 tabular-nums">
            {price}
            <span className="text-base font-semibold text-neutral-600">{unit}</span>
          </span>
          {selected && (
            <span className="inline-flex items-center gap-1 text-sm font-bold text-primary-700">
              <Check className="size-4" aria-hidden /> Đang chọn
            </span>
          )}
        </span>
      </span>
    </button>
  );
}
