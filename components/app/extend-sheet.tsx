"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, CircleCheck, Info, Loader2, Lock, RotateCcw, Truck, X } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { extendOrder } from "@/app/actions/customer";
import { formatVnd } from "@/lib/pricing/format";
import { addDays, formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** Bottom sheet "Gia hạn hoặc dời lịch" (design App-GiaHan-Mobile). */
export function ExtendSheet({
  orderId,
  unit,
  perPeriod,
  endDate,
  returnScheduled,
  orderCode,
  boxCount,
  triggerClassName,
  openFromQuery = true,
}: {
  orderId: string;
  unit: "week" | "month";
  perPeriod: number;
  endDate: string | null;
  returnScheduled: boolean;
  orderCode: string;
  boxCount?: number;
  triggerClassName?: string;
  /** Mở sẵn khi URL có ?sheet=extend (chỉ bật cho 1 instance mỗi đơn). */
  openFromQuery?: boolean;
}) {
  const params = useSearchParams();
  const [open, setOpen] = useState(openFromQuery && params.get("sheet") === "extend");
  const [mode, setMode] = useState<"extend" | "postpone">("extend");
  const [periods, setPeriods] = useState(1);
  const [pending, start] = useTransition();
  const router = useRouter();
  const unitLabel = unit === "week" ? "tuần" : "tháng";
  const days = unit === "week" ? 7 : 30;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="cta" size="lg" className={cn("w-full", triggerClassName)} />}>
        <RotateCcw data-icon="inline-start" /> Gia hạn / Dời lịch
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-h-[92dvh] max-w-lg gap-3.5 overflow-y-auto rounded-t-[28px] border-0 bg-white px-4 pt-2.5 pb-5 text-base text-foreground shadow-xl"
      >
        <span aria-hidden className="h-[5px] w-10 self-center rounded-full bg-neutral-200" />
        <div className="flex items-center justify-between gap-3">
          <SheetTitle className="text-[21px] font-extrabold">Gia hạn hoặc dời lịch</SheetTitle>
          <SheetClose className="inline-flex min-h-11 items-center gap-1 rounded-[10px] bg-neutral-100 px-2.5 text-[15px] font-bold">
            <X className="size-4" aria-hidden /> Đóng
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">Gia hạn theo đơn giá cũ hoặc lùi ngày trả đồ.</SheetDescription>

        <div role="group" aria-label="Chọn thao tác" className="flex gap-1 rounded-[14px] border border-neutral-200 bg-neutral-100 p-1">
          {(
            [
              ["extend", "Gia hạn"],
              ["postpone", "Lùi ngày trả"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={cn(
                "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[10px] px-3.5 text-base font-bold",
                mode === value ? "bg-primary-700 text-white shadow-sm" : "text-foreground",
              )}
            >
              {label}
              {mode === value && <Check className="size-4" aria-hidden />}
            </button>
          ))}
        </div>

        <p className="text-base text-neutral-600">
          Hạn hiện tại: <b className="text-foreground">{formatDate(endDate)}</b>
          {boxCount ? ` · ${boxCount} thùng đang gửi` : ""}
        </p>

        {mode === "extend" ? (
          <>
            <div role="radiogroup" aria-label="Số kỳ gia hạn" className="flex flex-col gap-2.5">
              {[1, 2, 3].map((n) => {
                const selected = periods === n;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPeriods(n)}
                    className={cn(
                      "flex items-start gap-3.5 rounded-lg border-2 p-3.5 text-left transition-colors",
                      selected ? "border-primary-700 bg-primary-50 shadow-md" : "border-neutral-200 bg-white hover:border-primary-300",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 bg-white", selected ? "border-primary-700" : "border-neutral-400")}
                    >
                      {selected && <span className="size-3 rounded-full bg-primary-700" />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-lg font-extrabold">
                        Gia hạn +{n} {unitLabel}
                      </span>
                      <span className="text-[15px] leading-snug text-neutral-600">
                        Đơn giá cũ {formatVnd(perPeriod)}/{unitLabel}
                        {endDate ? ` · hạn mới ${formatDate(addDays(endDate, days * n))}` : ""}
                      </span>
                      <span className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-xl font-extrabold text-primary-700 tabular-nums">{formatVnd(perPeriod * n)}</span>
                        {selected && (
                          <span className="inline-flex items-center gap-1 text-sm font-bold text-primary-700">
                            <Check className="size-4" aria-hidden /> Đang chọn
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="flex items-start gap-2.5 rounded-[14px] bg-success-100 px-3.5 py-3 font-semibold text-success-800">
              <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden /> Tính tiếp theo đơn giá cũ – không phạt trễ hạn.
            </p>
            <p className="flex gap-2 text-[15px] leading-normal text-neutral-600">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> Muốn lùi ngày trả đồ? Dời lịch miễn phí nếu báo trước 24h.
            </p>
            <Button
              size="lg"
              variant="cta"
              className="w-full"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const res = await extendOrder(orderId, periods);
                  if (!res.ok) return void toast.error(res.error);
                  toast.success(res.message ?? "Đã gia hạn");
                  setOpen(false);
                  router.refresh();
                })
              }
            >
              {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Lock data-icon="inline-start" />}
              Gia hạn {periods} {unitLabel} – {formatVnd(perPeriod * periods)}
            </Button>
          </>
        ) : (
          <>
            <div className="rounded-lg border border-neutral-200 bg-white p-4 text-base leading-relaxed">
              {returnScheduled ? (
                <p>
                  Bạn đã đặt lịch giao trả. Đổi sang ngày khác <b>miễn phí nếu báo trước 24h</b>; nếu ngày mới quá hạn gửi, phí lưu kho tính tiếp theo đơn giá cũ.
                </p>
              ) : (
                <p>
                  Chưa đặt lịch giao trả — đồ sẽ ở lại kho và <b>tự tính tiếp theo đơn giá cũ</b>. Khi cần nhận lại, đặt lịch trước 24–48h.
                </p>
              )}
            </div>
            <p className="flex gap-2 text-[15px] leading-normal text-neutral-600">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> Dời lịch miễn phí nếu báo trước 24h – không phạt trễ hạn.
            </p>
            <Link
              href={returnScheduled ? `/app/don/${orderCode}` : `/app/rut-do?order=${orderCode}&full=1`}
              className={buttonVariants({ variant: "cta", size: "lg", className: "w-full" })}
            >
              {returnScheduled ? "Dời lịch giao trả" : "Đặt lịch giao trả"}
            </Link>
          </>
        )}

        <Link href={`/app/rut-do?order=${orderCode}&full=1`} className={buttonVariants({ variant: "ghost", className: "w-full" })}>
          <Truck data-icon="inline-start" /> Lấy hết đồ về
        </Link>
      </SheetContent>
    </Sheet>
  );
}
