"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FloorsPicker,
  GroupBookingToggle,
  OptionCard,
  PackingPicker,
  PlanPicker,
  QuantityAndDuration,
  SegmentPicker,
  TransportPicker,
} from "@/components/pricing/controls";
import { PriceSummary } from "@/components/pricing/price-summary";
import { computeQuote, type QuoteInput } from "@/lib/pricing/engine";
import { formatVnd } from "@/lib/pricing/format";
import { DISTRICTS, PICKUP_SLOTS } from "@/lib/site";
import { createOrder } from "@/app/actions/customer";
import { cn } from "@/lib/utils";

const STEPS = ["Chọn gói", "Dịch vụ gia tăng", "Lịch & vận chuyển", "Xác nhận"];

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
  const [step, setStep] = useState(0);
  const [q, setQ] = useState<QuoteInput>(initial);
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

  function validateStep(): string | null {
    if (step === 2) {
      if (form.address.trim().length < 6) return "Vui lòng nhập địa chỉ lấy đồ.";
      if (!form.district) return "Vui lòng chọn quận/huyện.";
      if (!form.pickupDate || form.pickupDate < minDate) return "Ngày lấy chưa hợp lệ.";
      if (form.contactName.trim().length < 2 || form.contactPhone.trim().length < 9) return "Nhập tên và số điện thoại liên hệ.";
    }
    return null;
  }

  function next() {
    const err = validateStep();
    if (err) return toast.error(err);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div>
        <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Tiến trình đặt dịch vụ">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-col gap-2">
              <span className={cn("h-2 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
              <span className={cn("hidden text-sm sm:block", i === step ? "font-semibold text-primary" : "text-muted-foreground")}>
                {i + 1}. {label}
              </span>
            </li>
          ))}
        </ol>
        <p className="mb-4 text-sm font-semibold text-primary sm:hidden">
          Bước {step + 1}/4 · {STEPS[step]}
        </p>

        <div className="space-y-6 rounded-3xl border bg-card p-5 md:p-7">
          {step === 0 && (
            <>
              <Field label="Bạn cần gửi đồ vì…">
                <SegmentPicker value={q} set={setQ} />
              </Field>
              <Field label="Chọn gói">
                <PlanPicker value={q} set={set} />
              </Field>
              <QuantityAndDuration value={q} set={set} />
            </>
          )}

          {step === 1 && (
            <>
              <Field label="Đóng gói">
                <PackingPicker value={q} set={set} />
              </Field>
              <FloorsPicker value={q} set={set} />
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Vận chuyển">
                <TransportPicker
                  value={q}
                  set={(p) => {
                    set(p);
                    const md = p.transport === "express" ? minExpressDate : minPooledDate;
                    if (form.pickupDate < md) setForm((f) => ({ ...f, pickupDate: md }));
                  }}
                />
              </Field>
              <GroupBookingToggle value={q} set={set} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Ngày lấy đồ" id="pickupDate" hint={q.transport === "pooled" ? "Gom chuyến: đặt trước ít nhất 1 ngày." : "Hỏa tốc: có thể trong ngày."}>
                  <Input
                    id="pickupDate"
                    type="date"
                    min={minDate}
                    value={form.pickupDate}
                    onChange={(e) => setForm({ ...form, pickupDate: e.target.value })}
                  />
                </Field>
                <Field label="Khung giờ">
                  <div className="grid grid-cols-2 gap-2">
                    {PICKUP_SLOTS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setForm({ ...form, pickupSlot: s })}
                        aria-pressed={form.pickupSlot === s}
                        className={cn(
                          "min-h-11 rounded-lg border-2 px-2 text-sm font-semibold",
                          form.pickupSlot === s ? "border-primary bg-secondary text-primary" : "border-border",
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
              <Field label="Địa chỉ lấy đồ" id="address">
                <Input
                  id="address"
                  placeholder="Số nhà, tên đường, tên chung cư / hẻm"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </Field>
              <Field label="Quận / huyện" id="district">
                <select
                  id="district"
                  className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                >
                  <option value="">— Chọn quận/huyện —</option>
                  {DISTRICTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Người liên hệ" id="contactName">
                  <Input id="contactName" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
                </Field>
                <Field label="Số điện thoại" id="contactPhone">
                  <Input id="contactPhone" type="tel" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
                </Field>
              </div>
              <Field label="Ghi chú cho nhân viên (không bắt buộc)" id="note">
                <Textarea
                  id="note"
                  placeholder="VD: có 2 thùng chén dĩa dễ vỡ, nhà trong hẻm xe tải nhỏ vào được…"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                />
              </Field>
            </>
          )}

          {step === 3 && (
            <>
              <div className="rounded-2xl bg-muted p-4 text-[15px]">
                <p>
                  <strong>Lấy đồ:</strong> {form.address}, {form.district} — ngày {form.pickupDate.split("-").reverse().join("/")} ({form.pickupSlot})
                </p>
                <p className="mt-1">
                  <strong>Liên hệ:</strong> {form.contactName} · {form.contactPhone}
                </p>
              </div>
              {q.segment === "renovation" && (
                <Field label="Hình thức thanh toán lần 1">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <OptionCard
                      selected={(q.renovationPayment ?? "first_period") === "first_period"}
                      onSelect={() => set({ renovationPayment: "first_period" })}
                      title="Trả trước tháng đầu"
                      description="Phí đóng gói + vận chuyển chiều đi + tháng lưu kho đầu tiên."
                      aside={formatVnd(computeQuote({ ...q, renovationPayment: "first_period" }).dueNow)}
                    />
                    <OptionCard
                      selected={q.renovationPayment === "deposit30"}
                      onSelect={() => set({ renovationPayment: "deposit30" })}
                      title="Đặt cọc 30%"
                      description="30% tổng giá trị gói; phần còn lại trả theo kỳ."
                      aside={formatVnd(computeQuote({ ...q, renovationPayment: "deposit30" }).dueNow)}
                    />
                  </div>
                </Field>
              )}
              {q.segment === "student" && !studentVerified && (
                <div className="rounded-2xl border border-warning/40 bg-warning-soft p-4 text-[15px]">
                  Xác thực thẻ sinh viên/CCCD để được <strong>miễn tiền cọc {formatVnd(quote.refundableDeposit)}</strong>.{" "}
                  <Link href="/app/tai-khoan" className="font-semibold text-primary underline">
                    Xác thực ngay
                  </Link>
                </div>
              )}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border p-4">
                <input
                  type="checkbox"
                  className="mt-1 size-5 accent-[var(--primary)]"
                  checked={form.agree}
                  onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                />
                <span className="text-[15px]">
                  Tôi đồng ý <Link href="/hoi-dap" className="text-primary underline">điều khoản dịch vụ</Link>, danh sách đồ cấm gửi và{" "}
                  <Link href="/an-toan" className="text-primary underline">chính sách bảo hiểm & bồi thường</Link>. Hợp đồng điện tử sẽ lưu trong mục Ví.
                </span>
              </label>
            </>
          )}

          <div className="flex items-center justify-between gap-3 border-t pt-5">
            <Button variant="ghost" size="lg" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || pending}>
              <ArrowLeft data-icon="inline-start" /> Quay lại
            </Button>
            {step < STEPS.length - 1 ? (
              <Button size="lg" onClick={next}>
                Tiếp tục <ArrowRight data-icon="inline-end" />
              </Button>
            ) : (
              <Button variant="cta" size="lg" onClick={submit} disabled={pending}>
                {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Check data-icon="inline-start" />}
                Xác nhận & thanh toán {formatVnd(quote.dueNow + quote.refundableDeposit)}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="lg:sticky lg:top-8 lg:self-start">
        <PriceSummary quote={quote} />
      </div>
    </div>
  );
}
