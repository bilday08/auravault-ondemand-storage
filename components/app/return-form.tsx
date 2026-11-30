"use client";

import { useMemo, useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, OptionCard } from "@/components/pricing/controls";
import { requestReturn } from "@/app/actions/customer";
import { quotePartialReturn } from "@/lib/pricing/engine";
import { formatVnd } from "@/lib/pricing/format";
import { DISTRICTS, PICKUP_SLOTS } from "@/lib/site";
import { cn } from "@/lib/utils";

interface BoxItem {
  id: string;
  code: string;
  label: string | null;
  thumb?: string;
}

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
  const [date, setDate] = useState(full ? minFull : today);
  const [slot, setSlot] = useState(PICKUP_SLOTS[2]);
  const [address, setAddress] = useState(defaults.address);
  const [district, setDistrict] = useState(defaults.district);
  const [pending, start] = useTransition();

  const n = full ? boxes.length : selected.length;
  const standard = quotePartialReturn({ boxes: Math.max(1, n), mode: "standard", floors });
  const express = quotePartialReturn({ boxes: Math.max(1, n), mode: "express", floors });
  const fee = useMemo(() => (full ? transportBack : mode === "standard" ? standard.total : express.total), [full, transportBack, mode, standard.total, express.total]);

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6 rounded-3xl border bg-card p-5 md:p-7">
        <Field label={full ? `Giao trả toàn bộ ${boxes.length} thùng` : "Chọn thùng cần lấy (thường 1–2 thùng)"}>
          <ul className="grid gap-2 sm:grid-cols-2">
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
                      "flex w-full items-center gap-3 rounded-xl border-2 p-2 text-left",
                      on ? "border-primary bg-secondary/60" : "border-border",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {b.thumb ? <img src={b.thumb} alt="" className="size-14 rounded-lg object-cover" /> : <span className="size-14 rounded-lg bg-muted" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{b.label ?? b.code}</span>
                      <span className="block text-sm text-muted-foreground">{b.code}</span>
                    </span>
                    <span className={cn("grid size-6 place-items-center rounded-md border-2", on ? "border-primary bg-primary text-white" : "border-input")}>
                      {on && <Check className="size-4" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Field>

        {!full && (
          <Field label="Hình thức giao">
            <div className="grid gap-3 sm:grid-cols-2">
              <OptionCard
                selected={mode === "standard"}
                onSelect={() => setMode("standard")}
                title="Rút đồ lẻ — giao trong 24h"
                description="Giao nội thành TP.HCM trong vòng 24h."
                aside={formatVnd(standard.total)}
              />
              <OptionCard
                selected={mode === "express"}
                onSelect={() => setMode("express")}
                title="Hỏa tốc 2–4 giờ"
                description="Xe riêng đi thẳng theo giờ bạn chọn."
                aside={
                  <>
                    {formatVnd(express.total)}
                    <span className="block font-normal text-muted-foreground">+{formatVnd(express.total - standard.total)}</span>
                  </>
                }
              />
            </div>
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ngày giao" id="date" hint={full ? "Giao trả toàn bộ: đặt trước 24–48h." : undefined}>
            <Input id="date" type="date" min={full ? minFull : today} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Khung giờ">
            <select className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base" value={slot} onChange={(e) => setSlot(e.target.value)}>
              {PICKUP_SLOTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Địa chỉ nhận" id="addr" hint="Chuyển trọ/nhà mới? Nhập địa chỉ mới tại đây.">
          <Input id="addr" value={address} onChange={(e) => setAddress(e.target.value)} />
        </Field>
        <Field label="Quận / huyện" id="dist">
          <select id="dist" className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base" value={district} onChange={(e) => setDistrict(e.target.value)}>
            {DISTRICTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="h-fit space-y-4 rounded-3xl border bg-card p-5 lg:sticky lg:top-8">
        <h2 className="text-lg font-bold">Tóm tắt</h2>
        <p className="flex justify-between">
          <span>Số thùng</span>
          <strong>{n}</strong>
        </p>
        <p className="flex justify-between">
          <span>{full ? "Phí chiều về (đã báo giá khi đặt)" : "Phí giao"}</span>
          <strong className="tabular-nums">{fee ? formatVnd(fee) : "Miễn phí"}</strong>
        </p>
        {floors > 1 && <p className="text-sm text-muted-foreground">Đã gồm bốc xếp tầng {floors}.</p>}
        <p className="text-sm text-muted-foreground">{full ? "Thanh toán phần còn lại sau khi nghiệm thu đồ nguyên vẹn." : "Không cần rút toàn bộ kho — các thùng khác vẫn được giữ như cũ."}</p>
        <Button
          variant="cta"
          size="lg"
          className="w-full"
          disabled={pending || n === 0}
          onClick={() =>
            start(async () => {
              const res = await requestReturn({ orderId, boxIds: full ? boxes.map((b) => b.id) : selected, full, mode, date, slot, address, district });
              if (res && !res.ok) toast.error(res.error);
            })
          }
        >
          {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
          {full ? "Đặt lịch giao trả" : `Đặt giao ${n} thùng`}
        </Button>
      </div>
    </div>
  );
}
