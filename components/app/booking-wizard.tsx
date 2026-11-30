"use client";

import { useMemo, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronLeft, ChevronUp, CircleCheck, Clock, Info, Loader2, Lock, MapPin, Minus, Plus, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PriceSummary } from "@/components/pricing/price-summary";
import { ADDONS, PLAN_ORDER, STORAGE_PLANS, UNIT_LABEL, type PlanCode } from "@/lib/pricing/config";
import { boxCountOf, computeQuote, expressTripPrice, type QuoteInput } from "@/lib/pricing/engine";
import { DEFAULT_QUOTE } from "@/lib/pricing/params";
import { formatVnd } from "@/lib/pricing/format";
import { addDays } from "@/lib/dates";
import { DISTRICTS, PICKUP_SLOTS } from "@/lib/site";
import { createOrder } from "@/app/actions/customer";
import { cn } from "@/lib/utils";

const STEPS = ["Chọn gói", "Dịch vụ", "Lịch & xe", "Thanh toán"];
const HEADINGS = [
  ["1. Chọn gói lưu kho", "Bạn gửi đồ vì lý do gì? Giá tính theo tháng cho sửa nhà, theo tuần cho chuyển trọ."],
  ["2. Dịch vụ gia tăng", "Chọn cách đóng gói và cho chúng tôi biết điều kiện bốc xếp tại nhà."],
  ["3. Lịch & vận chuyển", "So sánh 2 cách vận chuyển – chênh lệch giá hiện ngay bên dưới."],
  ["4. Xác nhận & thanh toán", "Kiểm tra lại từng khoản. Giá chốt tại đây – không phát sinh khi bốc xếp."],
] as const;

/** Tên/mô tả ngắn hiển thị trong thẻ chọn gói (giá luôn đọc từ STORAGE_PLANS). */
const PLAN_COPY: Record<PlanCode, { name: string; capacity: string }> = {
  S: { name: "Túi/Nhỏ (S)", capacity: "1–2 túi hoặc thùng 40×30×30 cm" },
  M: { name: "Thùng chuẩn (M)", capacity: "Thùng nhựa 60×40×40 cm, ~20–25 kg" },
  COMBO_SV: { name: "Combo Sinh viên (5 thùng M)", capacity: "Đủ đồ 1 phòng trọ, miễn cọc khi xác thực thẻ SV" },
  RENO_APT: { name: "Sửa nhà Căn hộ", capacity: "20 thùng M hoặc ~2 m³" },
  RENO_HOUSE: { name: "Sửa nhà Phố (trọn gói)", capacity: "50 thùng M hoặc ~5 m³" },
};

const weekdayOf = (iso: string) =>
  new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(`${iso}T00:00:00+07:00`));
const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export function BookingWizard({
  initial,
  contact,
  studentVerified,
  minPooledDate,
  minExpressDate,
}: {
  initial: QuoteInput;
  contact: { name: string; phone: string };
  studentVerified: boolean;
  minPooledDate: string;
  minExpressDate: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [q, setQ] = useState<QuoteInput>(initial);
  const [noLift, setNoLift] = useState((initial.floors ?? 1) > 1);
  const [otherDate, setOtherDate] = useState(false);
  const [payMethod, setPayMethod] = useState<"qr" | "wallet">("qr");
  const [showSummary, setShowSummary] = useState(false);
  const [form, setForm] = useState({
    contactName: contact.name,
    contactPhone: contact.phone,
    address: "",
    district: "",
    pickupDate: initial.transport === "express" ? minExpressDate : minPooledDate,
    pickupSlot: PICKUP_SLOTS[0],
    note: "",
    agree: false,
  });
  const [pending, start] = useTransition();
  const set = (patch: Partial<QuoteInput>) => setQ((prev) => ({ ...prev, ...patch }));
  const quote = useMemo(() => computeQuote({ ...q, studentVerified }), [q, studentVerified]);
  const minDate = q.transport === "express" ? minExpressDate : minPooledDate;
  const plan = STORAGE_PLANS[q.plan];
  const unit = q.segment === "student" && plan.weekPrice !== null ? q.durationUnit : "month";
  const dayChips = Array.from({ length: 4 }, (_, i) => addDays(minDate, i));

  function validateStep(): string | null {
    if (step === 2) {
      if (form.address.trim().length < 6) return "Vui lòng nhập địa chỉ lấy đồ.";
      if (!form.district) return "Vui lòng chọn quận/huyện.";
      if (!form.pickupDate || form.pickupDate < minDate) return "Ngày lấy chưa hợp lệ.";
      if (form.contactName.trim().length < 2 || form.contactPhone.trim().length < 9) return "Nhập tên và số điện thoại liên hệ.";
    }
    return null;
  }

  function go(to: number) {
    setStep(to);
    setShowSummary(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function next() {
    const err = validateStep();
    if (err) return toast.error(err);
    go(Math.min(STEPS.length - 1, step + 1));
  }

  function back() {
    if (step === 0) router.push("/app/kho");
    else go(step - 1);
  }

  function setTransport(transport: QuoteInput["transport"]) {
    set({ transport });
    const md = transport === "express" ? minExpressDate : minPooledDate;
    if (form.pickupDate < md) setForm((f) => ({ ...f, pickupDate: md }));
  }

  function submit() {
    if (!form.agree) return toast.error("Vui lòng đồng ý điều khoản & chính sách bảo hiểm.");
    start(async () => {
      const res = await createOrder({
        quote: {
          segment: q.segment,
          plan: q.plan,
          quantity: q.quantity,
          durationUnit: q.durationUnit,
          durationQty: q.durationQty,
          packing: q.packing,
          mediumFurniture: q.mediumFurniture ?? 0,
          largeFurniture: q.largeFurniture ?? 0,
          floors: q.floors ?? 1,
          transport: q.transport,
          groupBooking: Boolean(q.groupBooking),
          renovationPayment: q.renovationPayment ?? "first_period",
        },
        contactName: form.contactName,
        contactPhone: form.contactPhone,
        address: form.address,
        district: form.district,
        pickupDate: form.pickupDate,
        pickupSlot: form.pickupSlot,
        note: form.note,
        agree: true,
      });
      if (res && !res.ok) toast.error(res.error);
    });
  }

  const payNow = quote.dueNow + quote.refundableDeposit;
  const primaryAction =
    step < STEPS.length - 1 ? (
      <Button variant="cta" size="lg" className="w-full" onClick={next}>
        Tiếp tục <ArrowRight data-icon="inline-end" />
      </Button>
    ) : (
      <Button variant="cta" size="lg" className="w-full" onClick={submit} disabled={pending}>
        {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
        Thanh toán {formatVnd(payNow)}
        {!pending && <Lock data-icon="inline-end" />}
      </Button>
    );

  /* ---------------- Bước 3: so sánh vận chuyển ---------------- */
  const pooledQ = computeQuote({ ...q, transport: "pooled", studentVerified });
  const expressQ = computeQuote({ ...q, transport: "express", studentVerified });
  const pooledFee = pooledQ.transportOut + pooledQ.transportBack;
  const expressFee = expressQ.transportOut + expressQ.transportBack;
  const boxes = boxCountOf(q.plan, q.quantity);
  const trip = expressTripPrice(boxes);
  const tiers = ADDONS.expressTiers;

  return (
    <div>
      {/* Header mobile: Quay lại về bước trước */}
      <header className="sticky top-0 z-20 -mx-4 -mt-5 mb-4 flex h-16 items-center gap-2 border-b border-neutral-200 bg-[rgba(251,248,243,0.97)] pr-3 pl-1 md:hidden">
        <button type="button" onClick={back} className="inline-flex min-h-12 min-w-12 items-center gap-0.5 pr-2 text-base font-bold text-primary-700">
          <ChevronLeft className="size-5" aria-hidden /> Quay lại
        </button>
        <h1 className="truncate text-lg font-extrabold">Đặt dịch vụ</h1>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5 pb-48 md:pb-0">
          <Progress step={step} />

          <div className="flex flex-col gap-5 md:rounded-[20px] md:border md:border-neutral-200 md:bg-white md:p-6">
            <div>
              <h2 className="text-[22px] leading-[30px] font-extrabold">{HEADINGS[step][0]}</h2>
              <p className="mt-1 text-base text-neutral-600">{HEADINGS[step][1]}</p>
            </div>

            {step === 0 && (
              <>
                <Section label="Nhu cầu">
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {(["renovation", "student"] as const).map((seg) => (
                      <RadioCard
                        key={seg}
                        selected={q.segment === seg}
                        onSelect={() => seg !== q.segment && setQ({ ...DEFAULT_QUOTE[seg] })}
                        title={seg === "renovation" ? "Gửi đồ sửa nhà" : "Gửi đồ chuyển trọ"}
                        description={seg === "renovation" ? "Tính theo tháng · hộ xây/sửa nhà" : "Tính theo tuần · sinh viên, người trẻ"}
                        footer={<span className="text-[17px] font-bold text-primary-700">{seg === "renovation" ? "Theo tháng" : "Theo tuần"}</span>}
                      />
                    ))}
                  </div>
                </Section>

                <Section label="Gói lưu kho">
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {PLAN_ORDER.map((code) => {
                      const p = STORAGE_PLANS[code];
                      const available = p.segments.includes(q.segment);
                      const price = q.segment === "student" && p.weekPrice ? p.weekPrice : p.monthPrice;
                      const per = q.segment === "student" && p.weekPrice ? "/tuần" : "/tháng";
                      if (!available)
                        return (
                          <div key={code} aria-disabled="true" className="flex items-start gap-3.5 rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-100 p-3.5">
                            <span aria-hidden className="mt-0.5 size-6 shrink-0 rounded-full border-2 border-neutral-200 bg-white" />
                            <span className="flex flex-col gap-1">
                              <span className="text-lg font-extrabold text-neutral-600">{PLAN_COPY[code].name}</span>
                              <span className="inline-flex items-start gap-1.5 text-[15px] text-neutral-600">
                                <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
                                Chỉ áp dụng cho “{p.segments.includes("student") ? "Gửi đồ chuyển trọ" : "Gửi đồ sửa nhà"}”
                              </span>
                            </span>
                          </div>
                        );
                      return (
                        <RadioCard
                          key={code}
                          selected={q.plan === code}
                          onSelect={() =>
                            set({
                              plan: code,
                              quantity: p.isPackage ? 1 : code === "COMBO_SV" ? 1 : Math.max(1, q.quantity),
                              durationUnit: p.weekPrice === null ? "month" : q.durationUnit,
                            })
                          }
                          title={PLAN_COPY[code].name}
                          chip={code === "M" ? `Bảo hiểm ${formatVnd(p.insuredValue).replace(".000.000đ", " triệu")}/thùng` : undefined}
                          description={PLAN_COPY[code].capacity}
                          price={formatVnd(price)}
                          unit={per}
                        />
                      );
                    })}
                  </div>
                </Section>

                <div className="grid gap-5 md:grid-cols-2">
                  {!plan.isPackage && (
                    <Section label={q.plan === "COMBO_SV" ? "Số combo" : "Số thùng"} hint={q.plan === "COMBO_SV" ? "5 thùng M mỗi combo" : "Quần áo, sách vở, đồ dễ vỡ…"}>
                      <StepperBox label="số lượng" value={q.quantity} min={1} max={100} unit={q.plan === "COMBO_SV" ? "combo" : "thùng"} onChange={(n) => set({ quantity: n })} />
                    </Section>
                  )}
                  <Section label="Thời gian gửi" hint={q.segment === "renovation" ? "Từ 3 tháng giảm 10%, từ 6 tháng giảm 15%" : "Tối thiểu 1 tuần, gia hạn từng tuần"}>
                    <StepperBox label="thời gian gửi" value={q.durationQty} min={1} max={unit === "week" ? 52 : 24} unit={UNIT_LABEL[unit]} onChange={(n) => set({ durationQty: n })} />
                    {q.segment === "student" && plan.weekPrice !== null && (
                      <Seg
                        label="Đơn vị thời gian"
                        value={unit}
                        onChange={(u) => set({ durationUnit: u })}
                        options={[
                          { value: "week", label: "Theo tuần" },
                          { value: "month", label: "Theo tháng" },
                        ]}
                      />
                    )}
                  </Section>
                </div>

                {q.segment === "renovation" && !plan.isPackage && (
                  <Tip>
                    Từ {Math.ceil(STORAGE_PLANS.RENO_APT.monthPrice / STORAGE_PLANS.M.monthPrice)} thùng trở lên, gói Sửa nhà Căn hộ ({STORAGE_PLANS.RENO_APT.boxEquivalent} thùng M,{" "}
                    {formatVnd(STORAGE_PLANS.RENO_APT.monthPrice)}/tháng) rẻ hơn thuê từng thùng.
                  </Tip>
                )}
                {q.segment === "student" && q.plan === "M" && <Tip>Chọn từ 5 thùng M theo tuần, hệ thống tự áp dụng giá Combo Sinh viên.</Tip>}
              </>
            )}

            {step === 1 && (
              <>
                <Section label="Đóng gói">
                  <div className="grid gap-2.5 md:grid-cols-2">
                    <RadioCard
                      selected={q.packing === "full"}
                      onSelect={() => set({ packing: "full" })}
                      title="Đóng gói trọn gói"
                      description="Nhân viên mang thùng, màng PE, xốp nổ, băng keo đến làm"
                      price={formatVnd(ADDONS.packingPerBox)}
                      unit="/thùng"
                    />
                    <RadioCard
                      selected={q.packing === "self"}
                      onSelect={() => set({ packing: "self" })}
                      title="Chỉ thuê thùng tự đóng"
                      description="Giao thùng rỗng trước 1–3 ngày, bạn tự gói"
                      price={formatVnd(0)}
                      unit=" phí đóng gói"
                    />
                  </div>
                </Section>

                {plan.isPackage && q.packing === "full" && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <Section label="Nội thất vừa cần bọc lót" hint={`${formatVnd(ADDONS.furnitureMedium)}/món (kệ, bàn, ghế)`}>
                      <StepperBox label="nội thất vừa" value={q.mediumFurniture ?? 0} max={30} unit="món" onChange={(n) => set({ mediumFurniture: n })} />
                    </Section>
                    <Section label="Nội thất lớn cần bọc lót" hint={`${formatVnd(ADDONS.furnitureLarge)}/món (tủ, giường, sofa, tủ lạnh)`}>
                      <StepperBox label="nội thất lớn" value={q.largeFurniture ?? 0} max={30} unit="món" onChange={(n) => set({ largeFurniture: n })} />
                    </Section>
                  </div>
                )}

                <Section label="Nhà bạn có thang máy không?">
                  <Seg
                    label="Thang máy"
                    value={noLift ? "no" : "yes"}
                    onChange={(v) => {
                      setNoLift(v === "no");
                      if (v === "yes") set({ floors: 1 });
                    }}
                    options={[
                      { value: "yes", label: "Có thang máy" },
                      { value: "no", label: "Không thang máy / hẻm sâu" },
                    ]}
                  />
                  <p className="text-[15px] text-neutral-600">
                    Không thang máy hoặc hẻm sâu: bốc xếp {formatVnd(ADDONS.perFloor)}/tầng từ tầng 2, báo giá trọn gói 1 lần.
                  </p>
                  {noLift && (
                    <div className="max-w-sm">
                      <StepperBox label="tầng" value={q.floors ?? 1} min={1} max={30} unit="tầng" onChange={(n) => set({ floors: n })} />
                    </div>
                  )}
                </Section>

                <Section label="Ghi chú cho nhân viên đóng gói" hint="Không bắt buộc" htmlFor="note">
                  <Textarea
                    id="note"
                    rows={3}
                    placeholder="VD: có 3 thùng đồ dễ vỡ (chén bát sứ, ly thủy tinh), nhờ bọc xốp nổ từng món."
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                  />
                </Section>
              </>
            )}

            {step === 2 && (
              <>
                <Section label="Cách vận chuyển">
                  <div className="grid gap-2.5 md:grid-cols-2">
                    <RadioCard
                      selected={q.transport === "pooled"}
                      onSelect={() => setTransport("pooled")}
                      title="Gom chuyến giá rẻ"
                      chip={expressFee > pooledFee ? `Rẻ hơn ${formatVnd(expressFee - pooledFee)}` : undefined}
                      description={
                        <>
                          Chờ tối đa 24–48h, khung giờ cố định · {formatVnd(ADDONS.pooledPerBoxPerLeg)}/thùng/lượt.
                          {pooledQ.lines.some((l) => l.group === "transport_out" && l.waived) && " Chiều đi được miễn phí."}
                        </>
                      }
                      price={formatVnd(pooledFee)}
                      unit=" cả 2 chiều"
                    />
                    <RadioCard
                      selected={q.transport === "express"}
                      onSelect={() => setTransport("express")}
                      title="Xe riêng / Hỏa tốc"
                      chip={pooledFee > expressFee ? `Rẻ hơn ${formatVnd(pooledFee - expressFee)}` : undefined}
                      description={
                        <>
                          {boxes} thùng → {trip.label.toLowerCase()}: {formatVnd(trip.price)} × 2 chiều. Giao nhận trong 2–4 giờ theo giờ bạn chọn · {formatVnd(tiers[0].price)} –{" "}
                          {formatVnd(tiers[tiers.length - 1].price)}/chuyến
                        </>
                      }
                      price={formatVnd(expressFee)}
                      unit=" cả 2 chiều"
                    />
                  </div>
                </Section>

                {q.segment === "student" && (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={Boolean(q.groupBooking)}
                    onClick={() => set({ groupBooking: !q.groupBooking })}
                    className={cn(
                      "flex items-start gap-3 rounded-lg border-2 p-3.5 text-left",
                      q.groupBooking ? "border-primary-700 bg-primary-50" : "border-neutral-200 bg-white",
                    )}
                  >
                    <span aria-hidden className={cn("mt-0.5 grid size-[26px] shrink-0 place-items-center rounded-sm border-2", q.groupBooking ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-400 bg-white")}>
                      {q.groupBooking && <Check className="size-4" strokeWidth={3} />}
                    </span>
                    <span>
                      <span className="block text-[17px] font-extrabold">Đặt chung nhóm nhà trọ / KTX</span>
                      <span className="block text-[15px] text-neutral-600">Nhóm cùng dãy trọ đặt từ 15 thùng được giảm 30% phí vận chuyển.</span>
                    </span>
                  </button>
                )}

                <Section label="Địa chỉ lấy đồ" htmlFor="address">
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-neutral-600" aria-hidden />
                    <Input
                      id="address"
                      className="pl-11"
                      placeholder="Số nhà, tên đường, tên chung cư / hẻm"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                    />
                  </div>
                </Section>
                <Section label="Quận" htmlFor="district">
                  <select
                    id="district"
                    className="h-13 w-full rounded-md border-2 border-input bg-white px-4 text-base outline-none focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                  >
                    <option value="">— Chọn quận/huyện —</option>
                    {DISTRICTS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </Section>

                <Section label="Ngày lấy đồ" hint={q.transport === "pooled" ? "Gom chuyến: đặt trước ít nhất 1 ngày." : "Hỏa tốc: có thể trong ngày."}>
                  <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Ngày lấy đồ">
                    {dayChips.map((d) => (
                      <Chip key={d} selected={form.pickupDate === d} onSelect={() => setForm({ ...form, pickupDate: d })}>
                        <span className="text-base font-extrabold">{ddmm(d)}</span>
                        <span className="text-xs font-semibold">{weekdayOf(d)}</span>
                      </Chip>
                    ))}
                  </div>
                  {otherDate || !dayChips.includes(form.pickupDate) ? (
                    <Input type="date" aria-label="Chọn ngày khác" min={minDate} value={form.pickupDate} onChange={(e) => setForm({ ...form, pickupDate: e.target.value })} />
                  ) : (
                    <button type="button" onClick={() => setOtherDate(true)} className="self-start text-[15px] font-bold text-primary-700 underline underline-offset-4">
                      Chọn ngày khác
                    </button>
                  )}
                </Section>

                <Section label="Khung giờ lấy đồ">
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Khung giờ lấy đồ">
                    {PICKUP_SLOTS.map((s) => (
                      <Chip key={s} selected={form.pickupSlot === s} onSelect={() => setForm({ ...form, pickupSlot: s })}>
                        <span className="inline-flex items-center gap-1.5 text-base font-bold">
                          {form.pickupSlot === s && <Check className="size-4" aria-hidden strokeWidth={3} />}
                          {s}
                        </span>
                      </Chip>
                    ))}
                  </div>
                </Section>

                <Tip tone="info" icon={Clock}>
                  {q.transport === "pooled"
                    ? `Gom chuyến theo khung giờ cố định${form.district ? ` của khu ${form.district}` : ""}. Bạn sẽ được nhắc lịch trước giờ hẹn.`
                    : "Xe riêng đến đúng khung giờ bạn chọn, giao nhận trong 2–4 giờ. Bạn sẽ được nhắc trước khi xe xuất phát."}
                </Tip>

                <div className="grid gap-4 md:grid-cols-2">
                  <Section label="Người liên hệ" htmlFor="contactName">
                    <Input id="contactName" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
                  </Section>
                  <Section label="Số điện thoại (Zalo)" htmlFor="contactPhone">
                    <Input id="contactPhone" type="tel" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
                  </Section>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="rounded-[20px] border border-neutral-200 bg-white p-4 md:p-5">
                  <h3 className="mb-1 text-[17px] font-extrabold">Bảng chi phí chi tiết</h3>
                  <dl className="divide-y divide-neutral-200">
                    {quote.lines.map((l) => (
                      <div key={l.key} className="flex items-start justify-between gap-3 py-3">
                        <dt className="min-w-0">
                          <span className="block text-base font-bold">{l.label}</span>
                          {l.detail && <span className="block text-sm text-neutral-600">{l.detail}</span>}
                        </dt>
                        <dd className={cn("shrink-0 text-base font-bold tabular-nums", (l.waived || l.amount < 0) && "text-success-800")}>
                          {l.waived ? "Miễn phí" : formatVnd(l.amount)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex items-end justify-between gap-3 border-t border-dashed border-neutral-400 pt-3">
                    <span className="text-[17px] font-bold">Tổng cả kỳ</span>
                    <span className="text-[28px] leading-tight font-extrabold text-primary-700 tabular-nums md:text-price-xl">{formatVnd(quote.total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border-2 border-accent-300 bg-accent-50 p-3.5">
                    <p className="text-[15px] font-bold text-accent-800">Cần trả hôm nay</p>
                    <p className="text-2xl font-extrabold tabular-nums">{formatVnd(payNow)}</p>
                    <p className="text-sm text-neutral-600">{quote.dueNowLines.map((l) => `${l.label} ${formatVnd(l.amount)}`).join(" + ")}</p>
                  </div>
                  <div className="rounded-lg bg-neutral-100 p-3.5">
                    <p className="text-[15px] font-bold text-neutral-600">Trả sau</p>
                    <p className="text-2xl font-extrabold tabular-nums">{formatVnd(quote.dueLater)}</p>
                    <p className="text-sm text-neutral-600">Theo kỳ & phí chiều về, sau khi nghiệm thu</p>
                  </div>
                </div>
                {quote.refundableDeposit > 0 && (
                  <Tip tone="warning">
                    Gồm tiền cọc {formatVnd(quote.refundableDeposit)} (hoàn lại khi kết thúc).{" "}
                    <Link href="/app/tai-khoan" className="underline">
                      Xác thực thẻ sinh viên/CCCD
                    </Link>{" "}
                    để được miễn cọc.
                  </Tip>
                )}

                {q.segment === "renovation" && (
                  <Section
                    label="Thanh toán lần đầu"
                    hint={`Trả tháng đầu: ${formatVnd(computeQuote({ ...q, renovationPayment: "first_period" }).dueNow)} hôm nay · Đặt cọc 30%: ${formatVnd(computeQuote({ ...q, renovationPayment: "deposit30" }).dueNow)} hôm nay`}
                  >
                    <Seg
                      label="Hình thức thanh toán lần 1"
                      value={q.renovationPayment ?? "first_period"}
                      onChange={(v) => set({ renovationPayment: v })}
                      options={[
                        { value: "first_period", label: "Trả tháng đầu" },
                        { value: "deposit30", label: "Đặt cọc 30%" },
                      ]}
                    />
                  </Section>
                )}

                <Section label="Phương thức thanh toán">
                  <div className="grid gap-2.5 md:grid-cols-2">
                    <RadioCard selected={payMethod === "qr"} onSelect={() => setPayMethod("qr")} title="QR chuyển khoản ngân hàng" description="Quét mã bằng app ngân hàng bất kỳ" />
                    <RadioCard selected={payMethod === "wallet"} onSelect={() => setPayMethod("wallet")} title="Ví điện tử" description="Thanh toán qua ví điện tử đã liên kết" />
                  </div>
                </Section>

                <label
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4",
                    form.agree ? "border-primary-700 bg-primary-50" : "border-neutral-200 bg-white",
                  )}
                >
                  <input type="checkbox" className="peer sr-only" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} />
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 grid size-[26px] shrink-0 place-items-center rounded-sm border-2 peer-focus-visible:ring-3 peer-focus-visible:ring-primary-700",
                      form.agree ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-400 bg-white",
                    )}
                  >
                    {form.agree && <Check className="size-4" strokeWidth={3} />}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="flex items-start gap-2 text-[17px] font-bold">
                      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary-700" aria-hidden />
                      <span>
                        Tôi đồng ý{" "}
                        <Link href="/hoi-dap" className="text-primary-700 underline">
                          Điều khoản dịch vụ
                        </Link>{" "}
                        và{" "}
                        <Link href="/an-toan" className="text-primary-700 underline">
                          Chính sách bảo hiểm & bồi thường
                        </Link>
                      </span>
                    </span>
                    <span className="text-[15px] text-neutral-600">
                      Bảo hiểm {formatVnd(plan.insuredValue)}/{plan.isPackage ? "gói" : "thùng"} · bồi thường theo quy tắc công khai. Hợp đồng điện tử lưu trong Ví.
                    </span>
                  </span>
                </label>
              </>
            )}

            {/* Footer điều hướng (desktop) */}
            <div className="hidden items-center justify-between gap-3 border-t border-neutral-200 pt-5 md:flex">
              {step > 0 ? (
                <Button variant="outline" size="lg" onClick={back} disabled={pending}>
                  <ChevronLeft data-icon="inline-start" /> Quay lại
                </Button>
              ) : (
                <span />
              )}
              <div className="w-auto">{primaryAction}</div>
            </div>
          </div>

          {step === 3 && (
            <div className="lg:hidden" id="chi-tiet">
              <PriceSummary quote={quote} />
            </div>
          )}
        </div>

        <div className="hidden lg:sticky lg:top-8 lg:block lg:self-start">
          <PriceSummary quote={quote} />
        </div>
      </div>

      {/* Thanh tóm tắt chi phí (mobile) */}
      {showSummary && (
        <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={() => setShowSummary(false)} aria-hidden />
      )}
      <div role="region" aria-label="Tóm tắt chi phí" className="fixed inset-x-0 bottom-0 z-40 md:hidden">
        {showSummary && (
          <div className="max-h-[60dvh] overflow-y-auto rounded-t-[28px] bg-white px-4 pt-3 pb-2 shadow-xl">
            <div className="mb-2 flex justify-end">
              <button type="button" onClick={() => setShowSummary(false)} className="inline-flex min-h-11 items-center gap-1 rounded-[10px] bg-neutral-100 px-2.5 text-[15px] font-bold">
                <X className="size-4" aria-hidden /> Đóng
              </button>
            </div>
            <PriceSummary quote={quote} className="border-0 p-0 shadow-none" />
          </div>
        )}
        <div className="flex flex-col gap-2.5 border-t border-neutral-200 bg-white px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(28,42,42,0.10)]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold text-success-800">
                <CircleCheck className="size-4" aria-hidden /> Không phí ẩn
              </p>
              <p className="text-sm text-neutral-600">{step === 2 ? "Tạm tính · gồm vận chuyển" : "Tạm tính"}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl leading-tight font-extrabold text-primary-700 tabular-nums">{formatVnd(quote.total)}</p>
              <button
                type="button"
                onClick={() => setShowSummary((v) => !v)}
                aria-expanded={showSummary}
                className="inline-flex min-h-7 items-center gap-0.5 text-[15px] font-bold text-primary-700 underline underline-offset-4"
              >
                Xem chi tiết <ChevronUp className={cn("size-4 transition-transform", showSummary && "rotate-180")} aria-hidden />
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            {step > 0 && (
              <Button variant="outline" size="lg" onClick={back} disabled={pending} className="px-4">
                Quay lại
              </Button>
            )}
            <div className="flex-1">{primaryAction}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ====================== Thành phần cục bộ theo design system ====================== */

function Progress({ step }: { step: number }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[15px] font-bold text-primary-700">Bước {step + 1}/4</span>
      <ol aria-label="Tiến trình đặt dịch vụ" className="flex gap-1.5">
        {STEPS.map((label, i) => {
          const done = i < step;
          const current = i === step;
          return (
            <li key={label} aria-current={current ? "step" : undefined} className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className={cn("h-1.5 rounded-full", i <= step ? "bg-primary-700" : "bg-neutral-200")} />
              <span
                className={cn(
                  "flex flex-col items-start gap-1 text-sm leading-tight whitespace-nowrap md:flex-row md:items-center md:gap-1.5",
                  done || current ? "font-extrabold text-foreground" : "font-semibold text-neutral-600",
                )}
              >
                <span
                  className={cn(
                    "grid size-[22px] shrink-0 place-items-center rounded-full text-xs font-extrabold",
                    done || current ? "bg-primary-700 text-white" : "border border-neutral-200 bg-neutral-100 text-neutral-600",
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3} aria-label="Đã xong" /> : i + 1}
                </span>
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Section({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={htmlFor} className="block text-base leading-snug font-bold">
        {label}
        {hint && <span className="mt-0.5 block text-[15px] font-normal text-neutral-600">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function RadioCard({
  selected,
  onSelect,
  title,
  chip,
  description,
  price,
  unit,
  footer,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  chip?: string;
  description?: ReactNode;
  price?: string;
  unit?: string;
  footer?: ReactNode;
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
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-extrabold">{title}</span>
          {chip && <span className="inline-flex items-center rounded-full bg-accent-100 px-2.5 py-0.5 text-sm font-bold text-accent-800">{chip}</span>}
        </span>
        {description && <span className="text-[15px] leading-snug text-neutral-600">{description}</span>}
        {(price || footer || selected) && (
          <span className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
            {price ? (
              <span className="text-xl font-extrabold text-primary-700 tabular-nums">
                {price}
                {unit && <span className="text-base font-semibold text-neutral-600">{unit}</span>}
              </span>
            ) : (
              (footer ?? <span />)
            )}
            {selected && (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-primary-700">
                <Check className="size-4" aria-hidden /> Đang chọn
              </span>
            )}
          </span>
        )}
      </span>
    </button>
  );
}

function StepperBox({
  value,
  onChange,
  min = 0,
  max = 99,
  unit,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  unit: string;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-2 rounded-lg border-2 border-neutral-200 bg-white p-1">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Giảm ${label}`}
        className="grid size-12 place-items-center rounded-[10px] border-2 border-primary-700 bg-white text-primary-700 disabled:opacity-40"
      >
        <Minus className="size-5" strokeWidth={2.25} />
      </button>
      <output aria-live="polite" className="min-w-16 text-center text-xl font-extrabold tabular-nums">
        {value} <span className="text-base font-semibold text-neutral-600">{unit}</span>
      </output>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Tăng ${label}`}
        className="grid size-12 place-items-center rounded-[10px] border-2 border-primary-700 bg-primary-700 text-white disabled:opacity-40"
      >
        <Plus className="size-5" strokeWidth={2.25} />
      </button>
    </div>
  );
}

function Seg<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-[14px] border border-neutral-200 bg-neutral-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[10px] px-3 text-base font-bold",
            value === o.value ? "bg-primary-700 text-white shadow-sm" : "text-foreground hover:bg-white/60",
          )}
        >
          {o.label}
          {value === o.value && <Check className="size-4 shrink-0" aria-hidden />}
        </button>
      ))}
    </div>
  );
}

function Chip({ selected, onSelect, children }: { selected: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-[52px] flex-col items-center justify-center rounded-md border-2 px-1.5 py-1 leading-tight",
        selected ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-200 bg-white text-foreground hover:border-primary-300",
      )}
    >
      {children}
    </button>
  );
}

function Tip({ children, tone = "primary", icon: Icon = Info }: { children: ReactNode; tone?: "primary" | "info" | "warning"; icon?: typeof Info }) {
  const tones = { primary: "bg-primary-50 text-primary-800", info: "bg-info-100 text-info-800", warning: "bg-warning-100 text-warning-800" };
  return (
    <p className={cn("flex items-start gap-2.5 rounded-[14px] px-3.5 py-3 text-base leading-normal font-semibold", tones[tone])}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
