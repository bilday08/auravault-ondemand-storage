"use client";

import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import {
  PACKING_LABEL,
  PLAN_ORDER,
  SEGMENT_LABEL,
  STORAGE_PLANS,
  UNIT_LABEL,
  type PlanCode,
  type Segment,
} from "@/lib/pricing/config";
import type { QuoteInput } from "@/lib/pricing/engine";
import { expressTripPrice, boxCountOf } from "@/lib/pricing/engine";
import { DEFAULT_QUOTE } from "@/lib/pricing/params";
import { formatVnd } from "@/lib/pricing/format";
import { ADDONS } from "@/lib/pricing/config";
import { cn } from "@/lib/utils";

type SetQuote = (patch: Partial<QuoteInput>) => void;

export function Field({ label, hint, children, id }: { label: string; hint?: string; children: ReactNode; id?: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-base font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  suffix,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  label: string;
}) {
  return (
    <div className="inline-flex items-center rounded-xl border border-input bg-card" role="group" aria-label={label}>
      <button
        type="button"
        className="grid size-12 place-items-center rounded-l-xl text-primary hover:bg-muted disabled:opacity-40"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Giảm ${label}`}
      >
        <Minus className="size-5" />
      </button>
      <output className="min-w-20 px-2 text-center text-lg font-semibold tabular-nums" aria-live="polite">
        {value}
        {suffix ? ` ${suffix}` : ""}
      </output>
      <button
        type="button"
        className="grid size-12 place-items-center rounded-r-xl text-primary hover:bg-muted disabled:opacity-40"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Tăng ${label}`}
      >
        <Plus className="size-5" />
      </button>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-h-12 rounded-lg px-3 text-base font-semibold transition",
            value === o.value ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function OptionCard({
  selected,
  onSelect,
  title,
  description,
  aside,
  role = "radio",
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
  role?: "radio" | "checkbox";
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border-2 bg-card p-4 text-left transition",
        selected ? "border-primary bg-secondary/60" : "border-border hover:border-primary/40",
      )}
    >
      <span
        className={cn(
          "mt-0.5 grid size-6 shrink-0 place-items-center border-2",
          role === "radio" ? "rounded-full" : "rounded-md",
          selected ? "border-primary bg-primary" : "border-input",
        )}
        aria-hidden
      >
        {selected && <span className={cn("bg-white", role === "radio" ? "size-2.5 rounded-full" : "size-2.5 rounded-sm")} />}
      </span>
      <span className="flex-1">
        <span className="block text-base font-semibold">{title}</span>
        {description && <span className="mt-1 block text-sm text-muted-foreground">{description}</span>}
      </span>
      {aside && <span className="shrink-0 text-right text-sm font-semibold text-primary">{aside}</span>}
    </button>
  );
}

export function SegmentPicker({ value, set }: { value: QuoteInput; set: (q: QuoteInput) => void }) {
  return (
    <Segmented<Segment>
      label="Nhu cầu"
      value={value.segment}
      onChange={(seg) => seg !== value.segment && set({ ...DEFAULT_QUOTE[seg] })}
      options={[
        { value: "renovation", label: "Sửa / xây nhà" },
        { value: "student", label: "Chuyển trọ" },
      ]}
    />
  );
}

function planPrice(code: PlanCode, segment: Segment) {
  const p = STORAGE_PLANS[code];
  if (segment === "student" && p.weekPrice) return `${formatVnd(p.weekPrice)}/tuần`;
  return `${formatVnd(p.monthPrice)}/tháng`;
}

export function PlanPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  const plans = PLAN_ORDER.filter((c) => STORAGE_PLANS[c].segments.includes(value.segment));
  return (
    <div className="grid gap-3">
      {plans.map((code) => {
        const p = STORAGE_PLANS[code];
        return (
          <OptionCard
            key={code}
            selected={value.plan === code}
            onSelect={() =>
              set({
                plan: code,
                quantity: p.isPackage ? 1 : code === "COMBO_SV" ? 1 : Math.max(1, value.quantity),
                durationUnit: p.weekPrice === null ? "month" : value.durationUnit,
              })
            }
            title={p.name}
            description={p.capacity}
            aside={planPrice(code, value.segment)}
          />
        );
      })}
    </div>
  );
}

export function QuantityAndDuration({ value, set }: { value: QuoteInput; set: SetQuote }) {
  const plan = STORAGE_PLANS[value.plan];
  const weekAllowed = value.segment === "student" && plan.weekPrice !== null;
  const unit = weekAllowed ? value.durationUnit : "month";
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {!plan.isPackage && (
        <Field label={value.plan === "COMBO_SV" ? "Số combo (5 thùng/combo)" : "Số thùng"}>
          <Stepper
            label="số lượng"
            value={value.quantity}
            min={1}
            max={100}
            suffix={value.plan === "COMBO_SV" ? "combo" : "thùng"}
            onChange={(n) => set({ quantity: n })}
          />
        </Field>
      )}
      <Field label="Thời gian gửi">
        <div className="flex flex-wrap items-center gap-3">
          <Stepper
            label="thời gian gửi"
            value={value.durationQty}
            min={1}
            max={unit === "week" ? 52 : 24}
            suffix={UNIT_LABEL[unit]}
            onChange={(n) => set({ durationQty: n })}
          />
          {weekAllowed && (
            <div className="w-44">
              <Segmented
                label="Đơn vị thời gian"
                value={unit}
                onChange={(u) => set({ durationUnit: u })}
                options={[
                  { value: "week", label: "Tuần" },
                  { value: "month", label: "Tháng" },
                ]}
              />
            </div>
          )}
        </div>
      </Field>
    </div>
  );
}

export function PackingPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  const plan = STORAGE_PLANS[value.plan];
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <OptionCard
          selected={value.packing === "full"}
          onSelect={() => set({ packing: "full" })}
          title={PACKING_LABEL.full}
          description="Nhân viên mang thùng, màng PE, xốp nổ, băng keo đến tận nhà phân loại & bọc lót."
          aside={`${formatVnd(ADDONS.packingPerBox)}/thùng`}
        />
        <OptionCard
          selected={value.packing === "self"}
          onSelect={() => set({ packing: "self" })}
          title={PACKING_LABEL.self}
          description="Giao thùng rỗng trước 1–3 ngày, bạn tự gói đồ nhẹ."
          aside="Miễn phí"
        />
      </div>
      {plan.isPackage && value.packing === "full" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nội thất vừa (kệ, bàn, ghế)" hint={`${formatVnd(ADDONS.furnitureMedium)}/món`}>
            <Stepper label="nội thất vừa" value={value.mediumFurniture ?? 0} max={30} suffix="món" onChange={(n) => set({ mediumFurniture: n })} />
          </Field>
          <Field label="Nội thất lớn (tủ, giường, sofa, tủ lạnh)" hint={`${formatVnd(ADDONS.furnitureLarge)}/món`}>
            <Stepper label="nội thất lớn" value={value.largeFurniture ?? 0} max={30} suffix="món" onChange={(n) => set({ largeFurniture: n })} />
          </Field>
        </div>
      )}
    </div>
  );
}

export function TransportPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  const boxes = boxCountOf(value.plan, value.quantity);
  const pooled = boxes * ADDONS.pooledPerBoxPerLeg;
  const express = expressTripPrice(boxes);
  const diff = express.price - pooled;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <OptionCard
        selected={value.transport === "pooled"}
        onSelect={() => set({ transport: "pooled" })}
        title="Gom chuyến giá rẻ"
        description={`Xe gom đơn cùng khu, chờ tối đa 24–48h · ${formatVnd(ADDONS.pooledPerBoxPerLeg)}/thùng/lượt`}
        aside={`${formatVnd(pooled)}/lượt`}
      />
      <OptionCard
        selected={value.transport === "express"}
        onSelect={() => set({ transport: "express" })}
        title="Xe riêng / Hỏa tốc"
        description={`Đi thẳng, giao nhận trong 2–4 giờ · ${express.label}`}
        aside={
          <>
            {formatVnd(express.price)}/chuyến
            <span className="block font-normal text-muted-foreground">
              {diff >= 0 ? `+${formatVnd(diff)}` : `−${formatVnd(-diff)}`} so với gom chuyến
            </span>
          </>
        }
      />
    </div>
  );
}

export function FloorsPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  return (
    <Field label="Tầng (nếu không có thang máy / hẻm sâu)" hint={`${formatVnd(ADDONS.perFloor)}/tầng từ tầng 2, tính mỗi chiều. Chọn 1 nếu nhà mặt đất hoặc có thang máy.`}>
      <Stepper label="tầng" value={value.floors ?? 1} min={1} max={30} suffix="tầng" onChange={(n) => set({ floors: n })} />
    </Field>
  );
}

export function GroupBookingToggle({ value, set }: { value: QuoteInput; set: SetQuote }) {
  if (value.segment !== "student") return null;
  return (
    <OptionCard
      role="checkbox"
      selected={Boolean(value.groupBooking)}
      onSelect={() => set({ groupBooking: !value.groupBooking })}
      title="Đặt chung nhóm nhà trọ / KTX"
      description="Nhóm cùng dãy trọ đặt từ 15 thùng trở lên được giảm 30% phí vận chuyển."
    />
  );
}

export { SEGMENT_LABEL };
