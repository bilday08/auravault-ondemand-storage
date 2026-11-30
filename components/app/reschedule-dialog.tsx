"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { rescheduleDelivery } from "@/app/actions/customer";
import { PICKUP_SLOTS } from "@/lib/site";
import { cn } from "@/lib/utils";

export function RescheduleDialog({ deliveryId, currentDate, minDate }: { deliveryId: string; currentDate: string; minDate: string }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(currentDate > minDate ? currentDate : minDate);
  const [slot, setSlot] = useState(PICKUP_SLOTS[0]);
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <CalendarClock data-icon="inline-start" /> Dời lịch
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Dời lịch — không phạt</DialogTitle>
          <DialogDescription className="text-base">
            Miễn phí khi báo trước 24h. Nếu lùi quá hạn gửi, phí lưu kho tính tiếp theo đơn giá cũ.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <label className="block space-y-2">
            <span className="font-semibold">Ngày mới</span>
            <Input type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PICKUP_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlot(s)}
                aria-pressed={slot === s}
                className={cn("min-h-11 rounded-lg border-2 text-sm font-semibold", slot === s ? "border-primary bg-secondary text-primary" : "border-border")}
              >
                {s}
              </button>
            ))}
          </div>
          <Button
            size="lg"
            className="w-full"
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
            {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
            Xác nhận dời lịch
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
