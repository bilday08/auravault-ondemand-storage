"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import SignaturePad from "signature_pad";
import { Eraser, Loader2, PenLine } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signHandover } from "@/app/actions/customer";

export function SignatureForm({ deliveryId, defaultName, confirmLabel }: { deliveryId: string; defaultName: string; confirmLabel: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<SignaturePad | null>(null);
  const [name, setName] = useState(defaultName);
  const [pending, start] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const pad = new SignaturePad(canvas, { penColor: "#1c2a2a", backgroundColor: "#ffffff" });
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
    <div className="space-y-4">
      <label className="block space-y-2">
        <span className="font-semibold">Họ tên người ký</span>
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold">Ký bằng ngón tay vào ô dưới</span>
          <Button variant="ghost" size="sm" onClick={() => padRef.current?.clear()}>
            <Eraser data-icon="inline-start" /> Ký lại
          </Button>
        </div>
        <canvas ref={canvasRef} className="h-48 w-full touch-none rounded-2xl border-2 border-dashed border-primary/40 bg-white" aria-label="Ô ký tên" />
      </div>
      <Button
        variant="cta"
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={() => {
          const pad = padRef.current;
          if (!pad || pad.isEmpty()) return void toast.error("Vui lòng ký vào ô trước khi xác nhận.");
          start(async () => {
            const res = await signHandover(deliveryId, name, pad.toDataURL("image/png"));
            if (!res.ok) return void toast.error(res.error);
            toast.success("Đã lưu biên bản bàn giao điện tử");
            router.refresh();
          });
        }}
      >
        {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <PenLine data-icon="inline-start" />}
        {confirmLabel}
      </Button>
    </div>
  );
}
