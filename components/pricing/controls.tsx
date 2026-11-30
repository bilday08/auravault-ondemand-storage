"use client";

import { Calendar, Check, GraduationCap, House, Minus, Plus, Users, Wallet, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
  ADDONS,
  DISCOUNTS,
  PACKING_LABEL,
  PLAN_ORDER,
  SEGMENT_LABEL,
  STORAGE_PLANS,
  UNIT_LABEL,
  type PlanCode,
  type Segment,
} from "@/lib/pricing/config";
import type { QuoteInput } from "@/lib/pricing/engine";
import { boxCountOf, expressTripPrice } from "@/lib/pricing/engine";
import { DEFAULT_QUOTE } from "@/lib/pricing/params";
import { formatVnd } from "@/lib/pricing/format";
import { cn } from "@/lib/utils";
import { COMBO_SAVING_PCT, PLAN_DISPLAY } from "./plan-display";

export { COMBO_SAVING_PCT, PLAN_DISPLAY };

type SetQuote = (patch: Partial<QuoteInput>) => void;

export function Badge({ children, tone = "amber" }: { children: ReactNode; tone?: "amber" | "teal" }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-sm font-bold",
        tone === "amber" ? "bg-accent-100 text-accent-800" : "bg-primary-100 text-primary-800",
      )}
    >
      {children}
    </span>
  );
}

export function Field({
  label,
  hint,
  children,
  id,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="block text-base leading-snug font-bold text-neutral-900">
        {label}
        {hint && <span className="block text-[15px] font-normal text-neutral-600">{hint}</span>}
      </label>
      {children}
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
  className,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  label: string;
  className?: string;
}) {
  const btn =
    "grid size-12 shrink-0 place-items-center rounded-[10px] border-2 border-primary-700 transition-colors disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400";
  return (
    <div className={cn("flex w-full items-center gap-2 rounded-[14px] border-2 border-neutral-200 bg-white p-1.5", className)} role="group" aria-label={label}>
      <button
        type="button"
        className={cn(btn, "bg-white text-primary-700 hover:bg-primary-50")}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Giảm ${label}`}
      >
        <Minus className="size-5" strokeWidth={2.25} />
      </button>
      <output className="flex-1 text-center text-xl font-extrabold text-neutral-900 tabular-nums" aria-live="polite">
        {value}
        {suffix && <span className="ml-1 text-base font-semibold text-neutral-600">{suffix}</span>}
      </output>
      <button
        type="button"
        className={cn(btn, "bg-primary-700 text-white hover:bg-primary-800")}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Tăng ${label}`}
      >
        <Plus className="size-5" strokeWidth={2.25} />
      </button>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode; icon?: LucideIcon }[];
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex w-full gap-1 rounded-[14px] border border-neutral-200 bg-neutral-100 p-1", className)}>
      {options.map((o) => {
        const on = value === o.value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[10px] px-3 text-base leading-tight font-bold transition-colors",
              on ? "bg-primary-700 text-white shadow-sm" : "text-neutral-900 hover:bg-white/70",
            )}
          >
            {Icon && <Icon aria-hidden className="size-[18px] shrink-0 max-sm:hidden" strokeWidth={1.75} />}
            <span>{o.label}</span>
            {on && <Check aria-hidden className="size-[18px] shrink-0" strokeWidth={2.25} />}
          </button>
        );
      })}
    </div>
  );
}

/** Radio card / checkbox card theo design system. */
export function OptionCard({
  selected,
  onSelect,
  title,
  description,
  aside,
  price,
  badge,
  icon: Icon,
  role = "radio",
  className,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
  price?: ReactNode;
  badge?: ReactNode;
  icon?: LucideIcon;
  role?: "radio" | "checkbox";
  className?: string;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border-2 bg-white p-4 text-left transition-colors md:p-[18px]",
        selected ? "border-primary-700 bg-primary-50 shadow-md" : "border-neutral-200 hover:border-primary-300",
        className,
      )}
    >
      {role === "radio" ? (
        <span
          className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 bg-white", selected ? "border-primary-700" : "border-neutral-400")}
          aria-hidden
        >
          {selected && <span className="size-3 rounded-full bg-primary-700" />}
        </span>
      ) : (
        <span
          className={cn(
            "mt-0.5 grid size-[26px] shrink-0 place-items-center rounded-sm border-2",
            selected ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-400 bg-white",
          )}
          aria-hidden
        >
          {selected && <Check className="size-4" strokeWidth={3} />}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-start gap-2 text-lg leading-snug font-bold text-neutral-900">
          {Icon && <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-700" strokeWidth={1.75} />}
          <span>{title}</span>
        </span>
        {badge && <span>{badge}</span>}
        {description && <span className="block text-[15px] leading-snug text-neutral-600">{description}</span>}
        {(price || selected) && (
          <span className="mt-1 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
            {price && <span className="text-xl leading-tight font-extrabold text-primary-700 tabular-nums">{price}</span>}
            {selected && (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-primary-700">
                <Check aria-hidden className="size-4" /> Đang chọn
              </span>
            )}
          </span>
        )}
      </span>
      {aside && <span className="shrink-0 text-right text-[15px] font-bold text-primary-700">{aside}</span>}
    </button>
  );
}

/** Giá kèm đơn vị nhỏ: "110.000đ/tháng". */
export function UnitPrice({ amount, unit }: { amount: ReactNode; unit: string }) {
  return (
    <>
      {amount}
      <span className="text-base font-semibold text-neutral-600">{unit}</span>
    </>
  );
}

/** Tiêu đề bước con trong công cụ ước tính: số tròn + tiêu đề. */
export function SubStep({ n, title, children, className }: { n: number; title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <h3 className="flex items-center gap-2.5 text-lg font-extrabold">
        <span className="grid size-7 place-items-center rounded-full bg-primary-100 text-[15px] font-bold text-primary-800">{n}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

export function SegmentPicker({ value, set }: { value: QuoteInput; set: (q: QuoteInput) => void }) {
  return (
    <Segmented<Segment>
      label="Nhu cầu"
      value={value.segment}
      onChange={(seg) => seg !== value.segment && set({ ...DEFAULT_QUOTE[seg] })}
      options={[
        { value: "renovation", label: "Sửa/xây nhà", icon: House },
        { value: "student", label: "Chuyển trọ", icon: GraduationCap },
      ]}
    />
  );
}

function planUnit(code: PlanCode, segment: Segment) {
  const p = STORAGE_PLANS[code];
  if (segment === "student" && p.weekPrice) return { amount: p.weekPrice, unit: "/tuần" };
  return { amount: p.monthPrice, unit: "/tháng" };
}

export function PlanPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  const plans = PLAN_ORDER.filter((c) => STORAGE_PLANS[c].segments.includes(value.segment));
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {plans.map((code) => {
        const p = STORAGE_PLANS[code];
        const d = PLAN_DISPLAY[code];
        const price = planUnit(code, value.segment);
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
            title={d.name}
            badge={
              code === "COMBO_SV" ? <Badge>Tiết kiệm {COMBO_SAVING_PCT}%</Badge> : code === "RENO_HOUSE" ? <Badge>Bảo hiểm 50 triệu</Badge> : undefined
            }
            description={d.short}
            price={<UnitPrice amount={formatVnd(price.amount)} unit={price.unit} />}
          />
        );
      })}
    </div>
  );
}

export function QuantityAndDuration({ value, set, className }: { value: QuoteInput; set: SetQuote; className?: string }) {
  const plan = STORAGE_PLANS[value.plan];
  const weekAllowed = value.segment === "student" && plan.weekPrice !== null;
  const unit = weekAllowed ? value.durationUnit : "month";
  return (
    <div className={cn("grid gap-5 sm:grid-cols-2", className)}>
      {!plan.isPackage && (
        <Field
          label={value.plan === "COMBO_SV" ? "Số combo (5 thùng/combo)" : "Số thùng"}
          hint={value.segment === "student" && value.plan === "M" ? "Từ 5 thùng M tự áp dụng giá Combo" : undefined}
        >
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
      <Field
        label="Thời gian gửi"
        hint={unit === "week" ? "Tự gia hạn theo tuần nếu chưa báo ngày nhận" : "Từ 3 tháng giảm 10% · từ 6 tháng giảm 15%"}
      >
        <Stepper
          label="thời gian gửi"
          value={value.durationQty}
          min={1}
          max={unit === "week" ? 52 : 24}
          suffix={UNIT_LABEL[unit]}
          onChange={(n) => set({ durationQty: n })}
        />
      </Field>
      {weekAllowed && (
        <Field label="Tính theo">
          <Segmented
            label="Đơn vị thời gian"
            value={unit}
            onChange={(u) => set({ durationUnit: u })}
            options={[
              { value: "week", label: "Tuần" },
              { value: "month", label: "Tháng" },
            ]}
          />
        </Field>
      )}
    </div>
  );
}

export function PackingPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  const plan = STORAGE_PLANS[value.plan];
  const freeLabour = value.segment === "renovation" && value.durationUnit === "month" && value.durationQty >= DISCOUNTS.renovationFreePackingMinMonths && value.packing === "full";
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <OptionCard
          selected={value.packing === "full"}
          onSelect={() => set({ packing: "full" })}
          title={PACKING_LABEL.full}
          description="Nhân viên mang thùng, màng PE, xốp nổ đến làm"
          price={<UnitPrice amount={formatVnd(ADDONS.packingPerBox)} unit="/thùng" />}
        />
        <OptionCard
          selected={value.packing === "self"}
          onSelect={() => set({ packing: "self" })}
          title={PACKING_LABEL.self}
          description="Giao thùng rỗng trước 1–2 ngày"
          price={<UnitPrice amount={formatVnd(0)} unit=" phí đóng gói" />}
        />
      </div>
      {plan.isPackage && value.packing === "full" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Món vừa cần bọc lót" hint={`${formatVnd(ADDONS.furnitureMedium)}/món`}>
            <Stepper label="món vừa cần bọc lót" value={value.mediumFurniture ?? 0} max={30} suffix="món" onChange={(n) => set({ mediumFurniture: n })} />
          </Field>
          <Field label="Món lớn cần bọc lót" hint={`${formatVnd(ADDONS.furnitureLarge)}/món`}>
            <Stepper label="món lớn cần bọc lót" value={value.largeFurniture ?? 0} max={30} suffix="món" onChange={(n) => set({ largeFurniture: n })} />
          </Field>
        </div>
      )}
      {freeLabour && (
        <p className="flex items-center gap-2 text-[15px] font-bold text-success-800">
          <Check aria-hidden className="size-4 shrink-0 rounded-full border border-success-800 p-px" strokeWidth={3} />
          Hợp đồng sửa nhà từ 3 tháng: miễn phí nhân công đóng gói.
        </p>
      )}
    </div>
  );
}

export function TransportPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  const boxes = boxCountOf(value.plan, value.quantity);
  const pooled = boxes * ADDONS.pooledPerBoxPerLeg;
  const express = expressTripPrice(boxes);
  const diff = express.price - pooled;
  const minTrip = Math.min(...ADDONS.expressTiers.map((t) => t.price));
  const maxTrip = Math.max(...ADDONS.expressTiers.map((t) => t.price));
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <OptionCard
        selected={value.transport === "pooled"}
        onSelect={() => set({ transport: "pooled" })}
        title="Gom chuyến giá rẻ"
        badge={value.segment === "student" ? <Badge>Khuyên dùng</Badge> : undefined}
        description={
          <>
            Chờ tối đa 24–48h, theo khung giờ cố định
            <span className="mt-1 block text-sm">
              Đơn của bạn: {boxes} thùng × {formatVnd(ADDONS.pooledPerBoxPerLeg)} = <strong className="text-neutral-900">{formatVnd(pooled)}/lượt</strong>
            </span>
          </>
        }
        price={<UnitPrice amount={formatVnd(ADDONS.pooledPerBoxPerLeg)} unit="/thùng/lượt" />}
      />
      <OptionCard
        selected={value.transport === "express"}
        onSelect={() => set({ transport: "express" })}
        title="Xe riêng / Hỏa tốc"
        description={
          <>
            Giao nhận trong 2–4 giờ theo giờ bạn chọn · tải 500 kg – 1,5 tấn
            <span className="mt-1 block text-sm">
              Đơn của bạn: {express.label} = <strong className="text-neutral-900">{formatVnd(express.price)}/chuyến</strong> (
              {diff >= 0 ? `+${formatVnd(diff)}` : `−${formatVnd(-diff)}`} so với gom chuyến)
            </span>
          </>
        }
        price={<UnitPrice amount={`${formatVnd(minTrip)} – ${formatVnd(maxTrip)}`} unit="/chuyến" />}
      />
    </div>
  );
}

export function FloorsPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  return (
    <Field label="Tầng, không thang máy" hint={`${formatVnd(ADDONS.perFloor)}/tầng từ tầng 2`}>
      <Stepper label="tầng không thang máy" value={value.floors ?? 1} min={1} max={30} onChange={(n) => set({ floors: n })} />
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
      icon={Users}
      title="Nhóm nhà trọ/KTX đặt chung"
      description="Từ 15 thùng: giảm 30% phí vận chuyển"
      price="−30% vận chuyển"
    />
  );
}

export function StudentVerifiedToggle({ value, set }: { value: QuoteInput; set: SetQuote }) {
  if (value.segment !== "student") return null;
  return (
    <OptionCard
      role="checkbox"
      selected={Boolean(value.studentVerified)}
      onSelect={() => set({ studentVerified: !value.studentVerified })}
      icon={GraduationCap}
      title="Đã xác thực thẻ SV/CCCD"
      description="Miễn cọc – chỉ trả tuần đầu + ship chiều đi"
      price="Cọc 0đ"
    />
  );
}

/** Hình thức thanh toán lần đầu cho hộ sửa nhà. */
export function RenovationPaymentPicker({ value, set }: { value: QuoteInput; set: SetQuote }) {
  if (value.segment !== "renovation") return null;
  return (
    <div className="flex flex-col gap-3">
      <Segmented
        label="Thanh toán lần đầu"
        value={value.renovationPayment ?? "first_period"}
        onChange={(v) => set({ renovationPayment: v })}
        options={[
          { value: "first_period", label: "Trả trước tháng đầu", icon: Calendar },
          { value: "deposit30", label: "Đặt cọc 30% giá trị gói", icon: Wallet },
        ]}
      />
      <p className="text-[15px] text-neutral-600">Phí chiều về chỉ trả sau khi đồ được giao lại và bạn nghiệm thu nguyên vẹn.</p>
    </div>
  );
}

export { SEGMENT_LABEL };
