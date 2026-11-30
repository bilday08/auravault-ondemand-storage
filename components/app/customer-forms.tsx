"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createUploadTarget, submitClaim, submitReview, verifyStudent } from "@/app/actions/customer";
import { compressImage, uploadToSigned } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

async function uploadPhoto(kind: "student-card" | "claim", file: File) {
  const blob = await compressImage(file);
  const target = await createUploadTarget(kind, "jpg");
  if (!target.ok) throw new Error(target.error);
  await uploadToSigned(target.bucket, target.path, target.token, blob);
  return target.path;
}

export function StudentVerifyForm() {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <label className={cn("flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/40 p-5 font-semibold text-primary hover:bg-secondary/50", pending && "opacity-60")}>
      {pending ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" aria-hidden />}
      {pending ? "Đang xác thực…" : "Chụp / tải ảnh thẻ sinh viên hoặc CCCD"}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        disabled={pending}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          start(async () => {
            try {
              const path = await uploadPhoto("student-card", file);
              const res = await verifyStudent(path);
              if (!res.ok) throw new Error(res.error);
              toast.success(res.message ?? "Đã xác thực");
              router.refresh();
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Không tải được ảnh");
            }
          });
        }}
      />
    </label>
  );
}

export function ClaimForm({ orders }: { orders: { id: string; code: string; boxes: { id: string; label: string }[] }[] }) {
  const [orderId, setOrderId] = useState(orders[0]?.id ?? "");
  const [boxId, setBoxId] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const boxes = orders.find((o) => o.id === orderId)?.boxes ?? [];

  if (!orders.length) return <p className="text-muted-foreground">Bạn chưa có đơn nào để khiếu nại.</p>;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          try {
            const photoPath = file ? await uploadPhoto("claim", file) : undefined;
            const res = await submitClaim({ orderId, boxId: boxId || undefined, description, photoPath });
            if (!res.ok) throw new Error(res.error);
            toast.success(res.message ?? "Đã gửi yêu cầu");
            setDescription("");
            setFile(null);
            router.refresh();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Không gửi được");
          }
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="block font-semibold">Đơn hàng</span>
          <select className="h-11 w-full rounded-lg border border-input bg-card px-3" value={orderId} onChange={(e) => { setOrderId(e.target.value); setBoxId(""); }}>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>{o.code}</option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span className="block font-semibold">Thùng liên quan</span>
          <select className="h-11 w-full rounded-lg border border-input bg-card px-3" value={boxId} onChange={(e) => setBoxId(e.target.value)}>
            <option value="">— Không chọn / nhiều thùng —</option>
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>{b.label}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block space-y-2">
        <span className="block font-semibold">Mô tả sự việc</span>
        <Textarea required minLength={10} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="VD: Ly thủy tinh trong thùng Chén dĩa bị nứt khi nhận lại…" />
      </label>
      <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed p-4 text-[15px]">
        <Camera className="size-5 text-primary" aria-hidden />
        {file ? file.name : "Đính kèm ảnh hiện trạng (khuyến nghị)"}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      <Button type="submit" size="lg" variant="cta" disabled={pending}>
        {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
        Gửi khiếu nại / yêu cầu bồi thường
      </Button>
    </form>
  );
}

export function ReviewForm({ deliveryId }: { deliveryId: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  if (done) return <p className="rounded-2xl bg-success-soft p-4 font-semibold text-success">Cảm ơn bạn đã đánh giá Aura Vault!</p>;
  return (
    <div className="space-y-4">
      <div className="flex gap-1" role="radiogroup" aria-label="Số sao">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} sao`} onClick={() => setRating(n)} className="p-1">
            <Star className={cn("size-10", n <= rating ? "fill-cta text-cta" : "text-border")} />
          </button>
        ))}
      </div>
      <Textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Đồ có nguyên vẹn không? Nhân viên có đúng giờ, cẩn thận không?" />
      <Button
        size="lg"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await submitReview(deliveryId, rating, comment);
            if (!res.ok) return void toast.error(res.error);
            setDone(true);
          })
        }
      >
        {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
        Gửi đánh giá
      </Button>
    </div>
  );
}
