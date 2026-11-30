"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Check, CircleCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { rescheduleDelivery } from "@/app/actions/customer";
import { PICKUP_SLOTS } from "@/lib/site";
import { cn } from "@/lib/utils";

export function RescheduleDialog({
  deliveryId,
  currentDate,
  minDate,
}: {
  deliveryId: string;
  currentDate: string;
  minDate: string;
}) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(
    currentDate > minDate ? currentDate : minDate,
  );
  const [slot, setSlot] = useState(PICKUP_SLOTS[0]);
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <CalendarClock data-icon="inline-start" /> Dời lịch
      </DialogTrigger>
      <DialogContent className="max-w-md rounded-[20px] bg-white p-5 shadow-xl">
        <DialogHeader className="flex-row items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-md bg-primary-50 text-primary-700">
            <CalendarClock className="size-6" aria-hidden strokeWidth={1.75} />
          </span>
          <DialogTitle className="text-h4 font-extrabold">
            Dời lịch giao trả
          </DialogTitle>
        </DialogHeader>
        <DialogDescription className="sr-only">
          Chọn ngày và khung giờ mới.
        </DialogDescription>
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-base font-bold">Ngày mới</span>
            <Input
              type="date"
              min={minDate}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PICKUP_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlot(s)}
                aria-pressed={slot === s}
                className={cn(
                  "inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-md border-2 text-base font-bold",
                  slot === s
                    ? "border-primary-700 bg-primary-700 text-white"
                    : "border-neutral-200 bg-white hover:border-primary-300",
                )}
              >
                {slot === s && (
                  <Check className="size-4" aria-hidden strokeWidth={3} />
                )}
                {s}
              </button>
            ))}
          </div>
          <p className="flex items-start gap-2 text-[15px] font-semibold text-success-800">
            <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> Miễn
            phí khi báo trước 24h. Nếu lùi quá hạn gửi, phí lưu kho tính tiếp
            theo đơn giá cũ – không phạt trễ hạn.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="outline"
              size="lg"
              className="w-full px-2"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Giữ lịch cũ
            </Button>
            <Button
              variant="cta"
              size="lg"
              className="w-full px-2"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const res = await rescheduleDelivery(deliveryId, date, slot);
                  if (!res.ok) return void toast.error(res.error);
                  toast.success(res.message ?? "Đã dời lịch");
                  setOpen(false);
                  router.refresh();
                })
              }
            >
              {pending && (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              )}
              Xác nhận dời lịch
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
