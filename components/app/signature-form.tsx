"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import SignaturePad from "signature_pad";
import { Check, Loader2, PenLine, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signHandover } from "@/app/actions/customer";
import { cn } from "@/lib/utils";

/** Ô ký điện tử + xác nhận (design App-BanGiao-Mobile). */
export function SignatureForm({
  deliveryId,
  defaultName,
  confirmLabel,
  confirmText,
  staffLine,
}: {
  deliveryId: string;
  defaultName: string;
  confirmLabel: string;
  confirmText: string;
  staffLine?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<SignaturePad | null>(null);
  const [name, setName] = useState(defaultName);
  const [agree, setAgree] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const stamp = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

  useEffect(() => {
    const canvas = canvasRef.current!;
    const pad = new SignaturePad(canvas, { penColor: "#1c2a2a", backgroundColor: "rgba(255,255,255,0)" });
    padRef.current = pad;
    const resize = () => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const data = pad.toData();
      canvas.width = canvas.offsetWidth * ratio;
      canvas.height = canvas.offsetHeight * ratio;
      canvas.getContext("2d")!.scale(ratio, ratio);
      pad.clear();
      pad.fromData(data);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      pad.off();
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3.5 rounded-[20px] border border-neutral-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[19px] leading-snug font-extrabold">Chữ ký của bạn</h2>
          <Button variant="ghost" size="sm" onClick={() => padRef.current?.clear()} className="min-h-11 px-2.5">
            <RotateCcw data-icon="inline-start" /> Ký lại
          </Button>
        </div>
        <div className="relative h-[170px] rounded-lg border-2 border-dashed border-primary-700 bg-white">
          <span aria-hidden className="pointer-events-none absolute right-5 bottom-9 left-5 border-b border-neutral-200" />
          <span className="pointer-events-none absolute bottom-2.5 left-5 text-sm text-neutral-600">
            {name || "Người ký"} · {stamp}
          </span>
          <canvas ref={canvasRef} className="relative size-full touch-none rounded-lg" aria-label="Ô ký tên — ký bằng ngón tay" />
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-base font-bold">Họ tên người ký</span>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
      </div>

      <label className={cn("flex cursor-pointer items-start gap-3.5 rounded-lg border-2 p-4", agree ? "border-primary-700 bg-primary-50" : "border-neutral-200 bg-white")}>
        <input type="checkbox" className="peer sr-only" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span
          aria-hidden
          className={cn(
            "mt-0.5 grid size-[26px] shrink-0 place-items-center rounded-sm border-2 peer-focus-visible:ring-3 peer-focus-visible:ring-primary-700",
            agree ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-400 bg-white",
          )}
        >
          {agree && <Check className="size-4" strokeWidth={3} />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-start gap-2 text-[17px] font-bold">
            <PenLine className="mt-1 size-4 shrink-0 text-primary-700" aria-hidden /> {confirmText}
          </span>
          {staffLine && <span className="text-[15px] leading-snug text-neutral-600">{staffLine}</span>}
        </span>
      </label>

      <Button
        variant="cta"
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={() => {
          const pad = padRef.current;
          if (!pad || pad.isEmpty()) return void toast.error("Vui lòng ký vào ô trước khi xác nhận.");
          if (!agree) return void toast.error("Vui lòng đánh dấu xác nhận trước khi ký.");
          start(async () => {
            const res = await signHandover(deliveryId, name, pad.toDataURL("image/png"));
            if (!res.ok) return void toast.error(res.error);
            toast.success("Đã lưu biên bản bàn giao điện tử");
            router.refresh();
          });
        }}
      >
        {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Check data-icon="inline-start" />}
        {confirmLabel}
      </Button>
    </div>
  );
}
