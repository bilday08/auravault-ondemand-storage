"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { addBoxPhoto, addEnvReading, assignDriver, createBoxPhotoTarget, setOrderZone, updateBox } from "@/app/actions/admin";
import { compressImage, uploadToSigned } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

function useAction() {
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ ok: boolean; error?: string; message?: string }>) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return void toast.error(res.error ?? "Có lỗi xảy ra");
      if (res.message) toast.success(res.message);
      router.refresh();
    });
  return { pending, run };
}

export function DriverSelect({ deliveryId, drivers, current }: { deliveryId: string; drivers: { id: string; name: string; vehicle_type: string; vehicle_plate: string }[]; current: string | null }) {
  const { pending, run } = useAction();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="font-medium">Tài xế</span>
      <select
        className="h-10 rounded-lg border border-input bg-card px-2"
        value={current ?? ""}
        disabled={pending}
        onChange={(e) => e.target.value && run(() => assignDriver(deliveryId, e.target.value) as never)}
      >
        <option value="">— Chọn —</option>
        {drivers.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name} · {d.vehicle_type} {d.vehicle_plate}
          </option>
        ))}
      </select>
      {pending && <Loader2 className="size-4 animate-spin" />}
    </label>
  );
}

export function ZoneSelect({ orderId, zones, current }: { orderId: string; zones: { id: string; name: string }[]; current: string | null }) {
  const { pending, run } = useAction();
  return (
    <select
      className="h-10 rounded-lg border border-input bg-card px-2 text-sm"
      value={current ?? ""}
      disabled={pending}
      aria-label="Khu kho của đơn"
      onChange={(e) => e.target.value && run(() => setOrderZone(orderId, e.target.value) as never)}
    >
      <option value="">— Gán khu kho —</option>
      {zones.map((z) => (
        <option key={z.id} value={z.id}>
          {z.name}
        </option>
      ))}
    </select>
  );
}

const STAGES = [
  { key: "packing", label: "Ảnh đóng gói" },
  { key: "shelf", label: "Ảnh trên kệ" },
  { key: "delivery", label: "Ảnh giao trả" },
] as const;

export function BoxEditor({
  box,
  zones,
  photos,
}: {
  box: { id: string; code: string; label: string | null; items: string[]; seal_no: string | null; shelf: string | null; zone_id: string | null; fragile: boolean; status: string; kind: string };
  zones: { id: string; name: string }[];
  photos: { id: string; stage: string; url?: string }[];
}) {
  const [v, setV] = useState({
    label: box.label ?? box.code,
    items: box.items.join(", "),
    seal_no: box.seal_no ?? "",
    shelf: box.shelf ?? "",
    zone_id: box.zone_id ?? "",
    fragile: box.fragile,
  });
  const { pending, run } = useAction();
  const [uploading, setUploading] = useState<string | null>(null);
  const router = useRouter();

  async function upload(stage: (typeof STAGES)[number]["key"], file: File) {
    setUploading(stage);
    try {
      const blob = await compressImage(file);
      const target = await createBoxPhotoTarget(box.id, stage);
      if (!target.ok) throw new Error(target.error);
      await uploadToSigned(target.bucket, target.path, target.token, blob);
      const res = await addBoxPhoto(box.id, stage, target.path);
      if (!res.ok) throw new Error(res.error);
      toast.success("Đã tải ảnh");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không tải được ảnh");
    } finally {
      setUploading(null);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-sm font-bold">{box.code}</p>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">{box.status}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Input aria-label="Nhãn" value={v.label} onChange={(e) => setV({ ...v, label: e.target.value })} placeholder="Nhãn thùng" />
        <Input aria-label="Số seal" value={v.seal_no} onChange={(e) => setV({ ...v, seal_no: e.target.value })} placeholder="Số seal" />
        <Input aria-label="Kệ" value={v.shelf} onChange={(e) => setV({ ...v, shelf: e.target.value })} placeholder="Kệ (VD A-03-2)" />
        <select aria-label="Khu" className="h-11 rounded-lg border border-input bg-card px-2" value={v.zone_id} onChange={(e) => setV({ ...v, zone_id: e.target.value })}>
          <option value="">Khu…</option>
          {zones.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name.split("–")[0]}
            </option>
          ))}
        </select>
      </div>
      <Textarea aria-label="Danh sách đồ" rows={2} value={v.items} onChange={(e) => setV({ ...v, items: e.target.value })} placeholder="Danh sách đồ, cách nhau bằng dấu phẩy" />
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" checked={v.fragile} onChange={(e) => setV({ ...v, fragile: e.target.checked })} /> Dễ vỡ
        </label>
        <Button size="sm" disabled={pending} onClick={() => run(() => updateBox(box.id, v) as never)}>
          {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Save data-icon="inline-start" />} Lưu
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {STAGES.map((s) => {
          const list = photos.filter((p) => p.stage === s.key);
          return (
            <div key={s.key} className="space-y-1">
              <label className={cn("flex h-9 cursor-pointer items-center justify-center gap-1 rounded-lg border border-dashed text-xs font-semibold text-primary hover:bg-secondary/50", uploading === s.key && "opacity-60")}>
                {uploading === s.key ? <Loader2 className="size-3.5 animate-spin" /> : <Camera className="size-3.5" aria-hidden />}
                {s.label}
                <input type="file" accept="image/*" capture="environment" className="sr-only" disabled={!!uploading} onChange={(e) => e.target.files?.[0] && upload(s.key, e.target.files[0])} />
              </label>
              <div className="flex flex-wrap gap-1">
                {list.map((p) =>
                  p.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={p.id} src={p.url} alt="" className="size-10 rounded object-cover" />
                  ) : null,
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EnvReadingForm({ zoneId }: { zoneId: string }) {
  const [t, setT] = useState("");
  const [h, setH] = useState("");
  const { pending, run } = useAction();
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const res = await addEnvReading(zoneId, Number(t), Number(h));
          if (res.ok) {
            setT("");
            setH("");
          }
          return res as never;
        });
      }}
    >
      <label className="space-y-1">
        <span className="block text-sm font-medium">Nhiệt độ (°C)</span>
        <Input className="w-28" type="number" step="0.1" required value={t} onChange={(e) => setT(e.target.value)} />
      </label>
      <label className="space-y-1">
        <span className="block text-sm font-medium">Độ ẩm (%)</span>
        <Input className="w-28" type="number" step="0.1" required value={h} onChange={(e) => setH(e.target.value)} />
      </label>
      <Button type="submit" disabled={pending}>
        {pending && <Loader2 className="animate-spin" data-icon="inline-start" />} Ghi số đo
      </Button>
    </form>
  );
}
