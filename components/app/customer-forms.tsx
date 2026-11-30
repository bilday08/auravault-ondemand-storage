"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleCheck, FileText, Loader2, Star, Upload } from "lucide-react";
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

/** Ô tải ảnh viền gạch teal (design system "Tải ảnh"). */
function UploadTile({ title, hint, busy, children }: { title: string; hint?: string; busy?: boolean; children: React.ReactNode }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-primary-300 bg-primary-50 px-4 py-5 text-center text-primary-800 hover:bg-primary-100 focus-within:ring-3 focus-within:ring-primary-700",
        busy && "pointer-events-none opacity-60",
      )}
    >
      {busy ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <Upload className="size-6" aria-hidden />}
      <span className="text-base font-extrabold">{title}</span>
      {hint && <span className="text-sm text-neutral-600">{hint}</span>}
      {children}
    </label>
  );
}

export function StudentVerifyForm({ again = false }: { again?: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const input = (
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
  );
  if (again)
    return (
      <label className={cn("inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md text-button font-bold text-primary-700 hover:bg-primary-50", pending && "opacity-60")}>
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Upload className="size-5" aria-hidden />}
        {pending ? "Đang tải ảnh…" : "Tải lại ảnh"}
        {input}
      </label>
    );
  return (
    <UploadTile title={pending ? "Đang xác thực…" : "Chụp / tải ảnh thẻ sinh viên hoặc CCCD"} hint="Ảnh rõ 4 góc, không lóa" busy={pending}>
      {input}
    </UploadTile>
  );
}

const CLAIM_TYPES = ["Hư hỏng", "Mất mát", "Khác"] as const;

export function ClaimForm({ orders }: { orders: { id: string; code: string; boxes: { id: string; label: string }[] }[] }) {
  const [target, setTarget] = useState(orders[0] ? `${orders[0].id}|` : "");
  const [type, setType] = useState<(typeof CLAIM_TYPES)[number]>("Hư hỏng");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  if (!orders.length) return <p className="text-neutral-600">Bạn chưa có đơn nào để gửi yêu cầu.</p>;
  const [orderId, boxId] = target.split("|");

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          try {
            const photoPath = file ? await uploadPhoto("claim", file) : undefined;
            const res = await submitClaim({ orderId, boxId: boxId || undefined, description: `[${type}] ${description}`, photoPath });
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
      <label className="flex flex-col gap-2">
        <span className="text-base font-bold">Thùng gặp sự cố</span>
        <select
          className="h-13 w-full rounded-md border-2 border-input bg-white px-4 text-base outline-none focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        >
          {orders.map((o) => (
            <optgroup key={o.id} label={`Đơn ${o.code}`}>
              <option value={`${o.id}|`}>Nhiều thùng / chưa rõ thùng nào</option>
              {o.boxes.map((b) => (
                <option key={b.id} value={`${o.id}|${b.id}`}>
                  {b.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-base font-bold">Loại sự cố</span>
        <div role="radiogroup" aria-label="Loại sự cố" className="flex gap-1 rounded-[14px] border border-neutral-200 bg-neutral-100 p-1">
          {CLAIM_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={type === t}
              onClick={() => setType(t)}
              className={cn("inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-[10px] px-2 text-base font-bold", type === t ? "bg-primary-700 text-white shadow-sm" : "text-foreground")}
            >
              {t}
              {type === t && <Check className="size-4" aria-hidden />}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-base font-bold">Mô tả</span>
        <Textarea required minLength={10} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Món nào bị ảnh hưởng, tình trạng ra sao, phát hiện lúc nào…" />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-base font-bold">Ảnh hiện trạng</span>
        <UploadTile title={file ? file.name : "Thêm ảnh"} hint="Chụp rõ seal, tem QR và món bị ảnh hưởng">
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </UploadTile>
      </div>

      <p className="flex items-start gap-2.5 rounded-[14px] bg-primary-50 px-3.5 py-3 text-base leading-normal font-semibold text-primary-800">
        <FileText className="mt-0.5 size-5 shrink-0" aria-hidden />
        Aura Vault đối chiếu ảnh lúc đóng gói, ảnh lúc lên kệ, số seal và biên bản bàn giao để xử lý theo quy tắc bồi thường công khai.
      </p>

      <Button type="submit" size="lg" variant="cta" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Check data-icon="inline-start" />}
        Gửi yêu cầu
      </Button>
    </form>
  );
}

const RATING_LABEL = ["", "Rất tệ", "Chưa tốt", "Bình thường", "Tốt", "Rất tốt"];
const LIKES = ["Đúng giờ", "Thùng nguyên seal", "Nhân viên thân thiện", "Giao tận cửa"];

export function ReviewForm({ deliveryId }: { deliveryId: string }) {
  const [rating, setRating] = useState(5);
  const [likes, setLikes] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  if (done)
    return (
      <p className="flex items-start gap-2.5 rounded-[14px] bg-success-100 px-3.5 py-3 text-base font-semibold text-success-800">
        <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden /> Cảm ơn bạn đã đánh giá Aura Vault!
      </p>
    );

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col items-center gap-3 rounded-[20px] border border-neutral-200 bg-white px-4 py-5 text-center">
        <h2 className="text-[22px] leading-snug font-extrabold">Bạn hài lòng với chuyến giao này?</h2>
        <div className="flex gap-1.5" role="radiogroup" aria-label="Số sao">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} sao`} onClick={() => setRating(n)} className="grid size-12 place-items-center">
              <Star className={cn("size-11", n <= rating ? "fill-accent-500 text-accent-600" : "text-neutral-400")} strokeWidth={1.5} />
            </button>
          ))}
        </div>
        <p className="text-lg font-extrabold text-accent-800">
          {rating}/5 sao – {RATING_LABEL[rating]}
        </p>
      </section>

      <div className="flex flex-col gap-2">
        <p className="text-base font-bold">
          Điều bạn thích<span className="mt-0.5 block text-[15px] font-normal text-neutral-600">Chọn nhiều mục</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {LIKES.map((l) => {
            const on = likes.includes(l);
            return (
              <button
                key={l}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setLikes((s) => (on ? s.filter((x) => x !== l) : [...s, l]))}
                className={cn(
                  "inline-flex min-h-12 items-center gap-1.5 rounded-md border-2 px-3 text-base font-bold",
                  on ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-200 bg-white text-foreground",
                )}
              >
                {on && <Check className="size-4" aria-hidden strokeWidth={3} />}
                {l}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-base font-bold">Góp ý thêm</span>
        <Textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Không bắt buộc" />
      </label>

      <Button
        size="lg"
        variant="cta"
        className="w-full"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const text = [likes.join(", "), comment.trim()].filter(Boolean).join(". ");
            const res = await submitReview(deliveryId, rating, text);
            if (!res.ok) return void toast.error(res.error);
            setDone(true);
          })
        }
      >
        {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Check data-icon="inline-start" />}
        Gửi đánh giá
      </Button>
    </div>
  );
}
