"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { extendOrder } from "@/app/actions/customer";
import { formatVnd } from "@/lib/pricing/format";
import { addDays, formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function ExtendSheet({
  orderId,
  unit,
  perPeriod,
  endDate,
  returnScheduled,
  orderCode,
}: {
  orderId: string;
  unit: "week" | "month";
  perPeriod: number;
  endDate: string | null;
  returnScheduled: boolean;
  orderCode: string;
}) {
  const params = useSearchParams();
  const [open, setOpen] = useState(params.get("sheet") === "extend");
  const [periods, setPeriods] = useState(1);
  const [pending, start] = useTransition();
  const router = useRouter();
  const unitLabel = unit === "week" ? "tuần" : "tháng";
  const days = unit === "week" ? 7 : 30;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button size="lg" className="w-full" />}>
        <CalendarPlus data-icon="inline-start" /> Gia hạn / Dời lịch
      </SheetTrigger>
      <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-3xl p-6">
        <SheetHeader className="p-0">
          <SheetTitle className="text-2xl">Gia hạn gửi đồ</SheetTitle>
          <SheetDescription className="text-base">Công trình trễ hay chưa có trọ mới? Tính tiếp theo đơn giá cũ — không phạt trễ hạn.</SheetDescription>
        </SheetHeader>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Số kỳ gia hạn">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={periods === n}
              onClick={() => setPeriods(n)}
              className={cn(
                "rounded-xl border-2 p-3 text-center",
                periods === n ? "border-primary bg-secondary" : "border-border",
              )}
            >
              <span className="block text-lg font-bold">+{n} {unitLabel}</span>
              <span className="block text-sm text-muted-foreground">{formatVnd(perPeriod * n)}</span>
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-muted p-4 text-[15px]">
          <p>
            Đơn giá: <strong>{formatVnd(perPeriod)}/{unitLabel}</strong> (giữ nguyên như lúc đặt)
          </p>
          {endDate && (
            <p>
              Hạn gửi mới: <strong>{formatDate(addDays(endDate, days * periods))}</strong>
            </p>
          )}
        </div>
        <Button
          size="lg"
          variant="cta"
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
          {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
          Gia hạn +{periods} {unitLabel} · {formatVnd(perPeriod * periods)}
        </Button>
        <p className="text-sm text-muted-foreground">
          {returnScheduled ? (
            <>
              Muốn đổi ngày giao trả đã đặt?{" "}
              <a href={`/app/don/${orderCode}`} className="font-semibold text-primary underline">
                Dời lịch giao trả
              </a>{" "}
              (miễn phí nếu báo trước 24h).
            </>
          ) : (
            "Lùi ngày trả đồ miễn phí nếu báo trước 24h — đặt lịch giao trả trước 24–48h."
          )}
        </p>
      </SheetContent>
    </Sheet>
  );
}
