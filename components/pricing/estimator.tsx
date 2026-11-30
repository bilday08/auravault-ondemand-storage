"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { BadgeCheck, Calendar, ChevronDown, ChevronUp, GraduationCap, House, Lock, MessageCircleMore } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { computeQuote, type QuoteInput } from "@/lib/pricing/engine";
import { DEFAULT_QUOTE, quoteToParams } from "@/lib/pricing/params";
import { formatVnd } from "@/lib/pricing/format";
import { ADDONS, DISCOUNTS, PACKING_LABEL, STORAGE_PLANS, UNIT_LABEL, type Segment } from "@/lib/pricing/config";
import { DISTRICTS, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import {
  Field,
  GroupBookingToggle,
  OptionCard,
  PlanPicker,
  RenovationPaymentPicker,
  Stepper,
  StudentVerifiedToggle,
  SubStep,
  TransportPicker,
  UnitPrice,
} from "./controls";
import { PLAN_DISPLAY } from "./plan-display";
import { AddonPriceTable, PolicyCards, StoragePriceTable } from "./price-tables";
import { PriceSummary } from "./price-summary";

function SectionTitle({ n, title, id, children }: { n: number; title: string; id?: string; children?: ReactNode }) {
  return (
    <div id={id} className="flex scroll-mt-40 flex-col gap-2">
      <div className="flex items-center gap-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary-700 text-lg font-extrabold text-white">{n}</span>
        <h2 className="text-2xl leading-tight font-extrabold tracking-[-0.01em] md:text-[28px] md:leading-9">{title}</h2>
      </div>
      {children}
    </div>
  );
}

const TABS: { value: Segment; label: string; icon: typeof House }[] = [
  { value: "student", label: "Sinh viên chuyển trọ", icon: GraduationCap },
  { value: "renovation", label: "Hộ xây – sửa nhà", icon: House },
];

/** Trang Bảng giá: tab nhóm khách, bảng giá, chính sách, công cụ ước tính + tóm tắt chi phí dính. */
export function PricingExplorer({ initial }: { initial?: QuoteInput | null }) {
  const [q, setQ] = useState<QuoteInput>(initial ?? DEFAULT_QUOTE.renovation);
  const [district, setDistrict] = useState("Gò Vấp");
  const set = (patch: Partial<QuoteInput>) => setQ((prev) => ({ ...prev, ...patch }));
  const quote = useMemo(() => computeQuote(q), [q]);
  const plan = STORAGE_PLANS[q.plan];
  const unit = UNIT_LABEL[quote.input.durationUnit];
  const bookHref = `/app/dat-lich?${quoteToParams(q)}`;
  const freeLabour =
    q.segment === "renovation" && q.packing === "full" && quote.input.durationQty >= DISCOUNTS.renovationFreePackingMinMonths;
  const what = plan.isPackage ? PLAN_DISPLAY[q.plan].name : `${quote.boxCount} thùng chuẩn`;
  const subtitle = `${what} · ${quote.input.durationQty} ${unit} · ${q.segment === "student" ? "Chuyển trọ" : district}`;

  return (
    <>
      {/* Tab nhóm khách */}
      <div role="tablist" aria-label="Chọn nhóm khách" className="mt-6 flex gap-2 border-b border-neutral-200 md:mt-8">
        {TABS.map((t) => {
          const on = q.segment === t.value;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => !on && setQ({ ...DEFAULT_QUOTE[t.value] })}
              className={cn(
                "-mb-px inline-flex min-h-14 flex-1 items-center justify-center gap-2.5 rounded-t-md border-b-[3px] px-3 text-base leading-tight md:flex-none md:px-6 md:text-lg",
                on ? "border-primary-700 bg-primary-50 font-extrabold text-primary-800" : "border-transparent font-semibold text-neutral-600 hover:text-neutral-900",
              )}
            >
              <t.icon aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-10 md:mt-10 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-12 md:gap-14">
          <section className="flex flex-col gap-5">
            <SectionTitle n={1} title="Bảng giá lưu kho" />
            <StoragePriceTable highlight={q.segment} />
          </section>

          <section className="flex flex-col gap-5">
            <SectionTitle n={2} title="Dịch vụ gia tăng" />
            <AddonPriceTable />
          </section>

          <section className="flex flex-col gap-5">
            <SectionTitle n={3} title="Chính sách cọc & ưu đãi" />
            <PolicyCards />
          </section>

          <section className="flex flex-col gap-5">
            <SectionTitle n={4} title="Ước tính chi phí của bạn" id="uoc-tinh">
              <p className="text-[17px] leading-relaxed text-neutral-600">
                Chọn từng mục – tóm tắt chi phí <span className="hidden lg:inline">bên phải</span>
                <span className="lg:hidden">ở thanh dưới cùng</span> cập nhật ngay. Không cần đăng nhập.
              </p>
            </SectionTitle>

            <div className="flex flex-col gap-7 rounded-[24px] border border-neutral-200 bg-white p-4 md:p-6">
              <SubStep n={1} title="Chọn gói lưu kho">
                <PlanPicker value={q} set={set} />
                <div className="grid items-end gap-4 sm:grid-cols-2">
                  {!plan.isPackage && (
                    <Field
                      label={q.plan === "COMBO_SV" ? "Số combo" : "Số thùng"}
                      hint={q.segment === "student" && q.plan === "M" ? "Từ 5 thùng M tự áp dụng giá Combo" : "Thùng nhựa 60×40×40 cm"}
                    >
                      <Stepper
                        label="số lượng"
                        value={q.quantity}
                        min={1}
                        max={100}
                        suffix={q.plan === "COMBO_SV" ? "combo" : "thùng"}
                        onChange={(n) => set({ quantity: n })}
                      />
                    </Field>
                  )}
                  <Field
                    label="Thời gian gửi"
                    hint={quote.input.durationUnit === "week" ? "Tự gia hạn theo tuần nếu chưa báo ngày nhận" : "Từ 3 tháng giảm 10% · từ 6 tháng giảm 15%"}
                  >
                    <Stepper
                      label="thời gian gửi"
                      value={q.durationQty}
                      min={1}
                      max={quote.input.durationUnit === "week" ? 52 : 24}
                      suffix={unit}
                      onChange={(n) => set({ durationQty: n })}
                    />
                  </Field>
                  <Field label="Địa chỉ lấy đồ" hint="Nội thành TP.HCM" id="est-district">
                    <span className="relative block">
                      <select
                        id="est-district"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="h-[60px] w-full appearance-none rounded-md border-2 border-neutral-400 bg-white pr-11 pl-4 text-[17px] text-neutral-900 outline-none focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200"
                      >
                        {DISTRICTS.map((d) => (
                          <option key={d}>{d}</option>
                        ))}
                      </select>
                      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-neutral-600" />
                    </span>
                  </Field>
                </div>
              </SubStep>

              <hr className="border-neutral-200" />

              <SubStep n={2} title="Đóng gói & bốc xếp">
                <div className="grid gap-3 sm:grid-cols-2">
                  <OptionCard
                    selected={q.packing === "full"}
                    onSelect={() => set({ packing: "full" })}
                    title={PACKING_LABEL.full}
                    description="Nhân viên mang thùng, màng PE, xốp nổ đến làm"
                    price={<UnitPrice amount={formatVnd(ADDONS.packingPerBox)} unit="/thùng" />}
                  />
                  <OptionCard
                    selected={q.packing === "self"}
                    onSelect={() => set({ packing: "self" })}
                    title={PACKING_LABEL.self}
                    description="Giao thùng rỗng trước 1–2 ngày"
                    price={<UnitPrice amount={formatVnd(0)} unit=" phí đóng gói" />}
                  />
                </div>
                <div className={cn("grid items-end gap-4", plan.isPackage && q.packing === "full" ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
                  {plan.isPackage && q.packing === "full" && (
                    <>
                      <Field label="Món vừa cần bọc lót" hint={`${formatVnd(ADDONS.furnitureMedium)}/món`}>
                        <Stepper label="món vừa" value={q.mediumFurniture ?? 0} max={30} suffix="món" onChange={(n) => set({ mediumFurniture: n })} />
                      </Field>
                      <Field label="Món lớn cần bọc lót" hint={`${formatVnd(ADDONS.furnitureLarge)}/món`}>
                        <Stepper label="món lớn" value={q.largeFurniture ?? 0} max={30} suffix="món" onChange={(n) => set({ largeFurniture: n })} />
                      </Field>
                    </>
                  )}
                  <Field label="Tầng, không thang máy" hint={`${formatVnd(ADDONS.perFloor)}/tầng từ tầng 2`}>
                    <Stepper label="tầng không thang máy" value={q.floors ?? 1} min={1} max={30} onChange={(n) => set({ floors: n })} />
                  </Field>
                </div>
                {freeLabour && (
                  <p className="flex items-center gap-2 text-[15px] font-bold text-success-800">
                    <BadgeCheck aria-hidden className="size-4 shrink-0" strokeWidth={2} />
                    Hợp đồng sửa nhà từ {DISCOUNTS.renovationFreePackingMinMonths} tháng: miễn phí nhân công đóng gói.
                  </p>
                )}
              </SubStep>

              <hr className="border-neutral-200" />

              <SubStep n={3} title="Vận chuyển">
                <TransportPicker value={q} set={set} />
              </SubStep>

              <hr className="border-neutral-200" />

              {q.segment === "renovation" ? (
                <SubStep n={4} title="Thanh toán lần đầu">
                  <RenovationPaymentPicker value={q} set={set} />
                </SubStep>
              ) : (
                <SubStep n={4} title="Ưu đãi & cọc">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <StudentVerifiedToggle value={q} set={set} />
                    <GroupBookingToggle value={q} set={set} />
                  </div>
                </SubStep>
              )}
            </div>
          </section>
        </div>

        {/* Tóm tắt chi phí: cột phải dính (desktop), cuối trang (mobile) */}
        <aside id="tom-tat" className="flex scroll-mt-40 flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
          <PriceSummary
            quote={quote}
            subtitle={subtitle}
            footer={
              <div className="flex flex-col gap-2.5">
                <Link href={bookHref} className={buttonVariants({ variant: "cta", size: "lg", className: "w-full" })}>
                  <Calendar aria-hidden />
                  Đặt lịch với giá này
                </Link>
                <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo", size: "lg", className: "w-full" })}>
                  <MessageCircleMore aria-hidden />
                  Gửi báo giá qua Zalo
                </a>
              </div>
            }
          />
          <p className="flex items-center gap-2 px-1 text-[15px] text-neutral-600">
            <Lock aria-hidden className="size-4 shrink-0" />
            Giá chốt khi đặt lịch – không thay đổi khi bốc xếp.
          </p>
        </aside>
      </div>

      {/* Thanh tổng tiền dính đáy trên mobile */}
      <div id="sticky-total" className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(28,42,42,0.08)] lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold text-success-800">
              <BadgeCheck aria-hidden className="size-4" /> Không phí ẩn · {quote.input.durationQty} {unit}
            </p>
            <p className="text-[26px] leading-tight font-extrabold text-primary-700 tabular-nums">{formatVnd(quote.total)}</p>
            <a href="#tom-tat" className="inline-flex items-center gap-1 text-sm font-bold text-primary-700 underline underline-offset-2">
              Xem chi tiết <ChevronUp aria-hidden className="size-4" />
            </a>
          </div>
          <Link href={bookHref} className={buttonVariants({ variant: "cta", className: "shrink-0" })}>
            <Calendar aria-hidden />
            Đặt lịch
          </Link>
        </div>
      </div>
    </>
  );
}

/** Tương thích ngược: tên cũ của công cụ ước tính. */
export const Estimator = PricingExplorer;
