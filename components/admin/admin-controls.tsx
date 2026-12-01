"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, ChevronDown, Droplets, Home, Loader2, Save, Tag, Thermometer, Upload, Warehouse, Wine } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addBoxPhoto, addEnvReading, assignDriver, createBoxPhotoTarget, setOrderZone, updateBox } from "@/app/actions/admin";
import { compressImage, uploadToSigned } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

type Result = { ok: boolean; error?: string; message?: string };

function useAction() {
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<Result>, opts?: { silent?: boolean }) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return void toast.error(res.error ?? "Có lỗi xảy ra");
      if (res.message && !opts?.silent) toast.success(res.message);
      router.refresh();
    });
  return { pending, run };
}

/** Select chuẩn design: h-13, viền 2px neutral-400, bo 12px, chevron phải. */
const SELECT =
  "h-13 w-full appearance-none rounded-md border-2 border-neutral-400 bg-white pr-12 pl-4 text-[17px] text-neutral-900 outline-none focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200 disabled:opacity-60";

function SelectShell({ children, pending, className }: { children: React.ReactNode; pending?: boolean; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {children}
      {pending ? (
        <Loader2 aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 animate-spin text-primary-700" />
      ) : (
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 size-[22px] -translate-y-1/2 text-neutral-600" strokeWidth={2} />
      )}
    </div>
  );
}

export function DriverSelect({
  deliveryId,
  drivers,
  current,
  id = `driver-${deliveryId}`,
}: {
  deliveryId: string;
  drivers: { id: string; name: string; phone?: string; vehicle_type: string; vehicle_plate: string }[];
  current: string | null;
  id?: string;
}) {
  const { pending, run } = useAction();
  return (
    <SelectShell pending={pending}>
      <select
        id={id}
        className={SELECT}
        value={current ?? ""}
        disabled={pending}
        onChange={(e) => e.target.value && run(() => assignDriver(deliveryId, e.target.value) as Promise<Result>)}
      >
        <option value="">— Chọn tài xế —</option>
        {drivers.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
            {d.phone ? ` · ${d.phone}` : ""}
          </option>
        ))}
      </select>
    </SelectShell>
  );
}

export function ZoneSelect({ orderId, zones, current, id = `zone-${orderId}` }: { orderId: string; zones: { id: string; name: string }[]; current: string | null; id?: string }) {
  const { pending, run } = useAction();
  return (
    <SelectShell pending={pending}>
      <select
        id={id}
        className={SELECT}
        value={current ?? ""}
        disabled={pending}
        aria-label={id === `zone-${orderId}` ? "Khu kho của đơn" : undefined}
        onChange={(e) => e.target.value && run(() => setOrderZone(orderId, e.target.value) as Promise<Result>)}
      >
        <option value="">— Gán khu kho —</option>
        {zones.map((z) => (
          <option key={z.id} value={z.id}>
            {z.name}
          </option>
        ))}
      </select>
    </SelectShell>
  );
}

type Stage = "packing" | "shelf" | "delivery";
const STAGE_LABEL: Record<Stage, string> = { packing: "ảnh lúc đóng gói tại nhà", shelf: "ảnh trên kệ", delivery: "ảnh lúc giao trả" };

/** Ô ảnh 48px: có ảnh thì hiện ảnh, chưa có thì placeholder sọc + nhãn; bấm để tải ảnh cho công đoạn đó. */
function PhotoTile({
  stage,
  url,
  count,
  label,
  boxCode,
  uploading,
  onPick,
}: {
  stage: Stage;
  url?: string;
  count: number;
  label: string;
  boxCode: string;
  uploading: boolean;
  onPick: (stage: Stage, file: File) => void;
}) {
  const Icon = stage === "packing" ? Home : Warehouse;
  return (
    <label
      className={cn(
        "relative grid size-12 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-sm focus-within:ring-3 focus-within:ring-primary-700",
        stage === "packing"
          ? "bg-neutral-150 text-[#5c5142] [background-image:repeating-linear-gradient(135deg,rgba(107,94,75,0.09)_0_2px,transparent_2px_14px)]"
          : "bg-primary-100 text-primary-800 [background-image:repeating-linear-gradient(135deg,rgba(15,94,91,0.08)_0_2px,transparent_2px_14px)]",
      )}
      title={count ? `${count} ${STAGE_LABEL[stage]} — bấm để thêm` : `Chưa có ${STAGE_LABEL[stage]} — bấm để tải`}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={`${label} — ${boxCode}`} className="absolute inset-0 size-full object-cover" />
      ) : (
        <span className="flex flex-col items-center gap-0.5">
          <Icon aria-hidden className="size-[18px]" strokeWidth={1.75} />
          <span className="text-[11px] leading-none font-semibold">{label}</span>
        </span>
      )}
      {uploading && (
        <span className="absolute inset-0 grid place-items-center bg-white/70">
          <Loader2 aria-hidden className="size-5 animate-spin text-primary-700" />
        </span>
      )}
      {count > 1 && <span className="absolute right-0.5 bottom-0.5 rounded-full bg-primary-900/80 px-1 text-[10px] leading-4 font-bold text-white">{count}</span>}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-label={`Tải ${STAGE_LABEL[stage]} cho ${boxCode}`}
        disabled={uploading}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onPick(stage, f);
        }}
      />
    </label>
  );
}

const CELL = "border-t border-neutral-200 p-3 align-top text-[15px]";
const FIELD =
  "h-12 w-full rounded-[10px] border-2 border-neutral-400 bg-white px-3 text-[15px] text-neutral-900 outline-none focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200";

/**
 * Một hàng trong bảng "N thùng của đơn": nhãn + dễ vỡ, ảnh (nhà · kệ · tải thêm), danh sách đồ, số seal,
 * khu + kệ, cột kiểm tra. Tự lưu khi rời ô (blur) / đổi lựa chọn — không cần nút Lưu.
 */
export function BoxRow({
  box,
  zones,
  photos,
}: {
  box: { id: string; code: string; label: string | null; items: string[]; seal_no: string | null; shelf: string | null; zone_id: string | null; fragile: boolean; status: string; kind: string };
  zones: { id: string; code: string; name: string }[];
  photos: { id: string; stage: string; url?: string }[];
}) {
  const initial = {
    label: box.label ?? box.code,
    items: box.items.join(", "),
    seal_no: box.seal_no ?? "",
    shelf: box.shelf ?? "",
    zone_id: box.zone_id ?? "",
    fragile: box.fragile,
  };
  const [v, setV] = useState(initial);
  const saved = useRef(initial);
  const { pending, run } = useAction();
  const [uploading, setUploading] = useState<Stage | null>(null);
  const router = useRouter();

  // Chỉ gửi các ô đã đổi so với lần lưu trước để không ghi đè dữ liệu server mới hơn.
  function save(next = v) {
    const changed = Object.fromEntries(
      (Object.keys(next) as (keyof typeof next)[]).filter((k) => next[k] !== saved.current[k]).map((k) => [k, next[k]]),
    ) as Partial<typeof next>;
    if (!Object.keys(changed).length) return;
    saved.current = next;
    run(() => updateBox(box.id, changed) as Promise<Result>, { silent: true });
  }

  async function upload(stage: Stage, file: File) {
    setUploading(stage);
    try {
      const blob = await compressImage(file);
      const target = await createBoxPhotoTarget(box.id, stage);
      if (!target.ok) throw new Error(target.error);
      await uploadToSigned(target.bucket, target.path, target.token, blob);
      const res = await addBoxPhoto(box.id, stage, target.path);
      if (!res.ok) throw new Error(res.error);
      toast.success(`Đã tải ${STAGE_LABEL[stage]} · ${box.code}`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không tải được ảnh");
    } finally {
      setUploading(null);
    }
  }

  const byStage = (s: Stage) => photos.filter((p) => p.stage === s);
  const packing = byStage("packing");
  const shelf = byStage("shelf");
  const delivery = byStage("delivery");
  const isBox = box.kind !== "furniture";
  const nextStage: Stage = !packing.length ? "packing" : !shelf.length ? "shelf" : box.status === "out_for_delivery" || box.status === "returned" ? "delivery" : "shelf";

  const missing = [
    !packing.length && "ảnh nhà",
    !shelf.length && "ảnh kệ",
    isBox && !v.seal_no.trim() && "seal",
    (!v.zone_id || !v.shelf.trim()) && "vị trí kệ",
  ].filter(Boolean) as string[];

  return (
    <tr className={cn(pending && "opacity-80")}>
      <th scope="row" className={cn(CELL, "min-w-[210px] text-left")}>
        <div className="font-extrabold">{box.code}</div>
        <div className="mt-1 flex flex-wrap gap-1">
          <label className="relative inline-flex max-w-[190px] items-center">
            <span className="sr-only">Nhãn thùng {box.code}</span>
            <Tag aria-hidden className="pointer-events-none absolute left-2.5 size-3.5 text-primary-800" strokeWidth={2} />
            <input
              value={v.label}
              onChange={(e) => setV({ ...v, label: e.target.value })}
              onBlur={() => save()}
              className="h-8 w-full rounded-full border border-transparent bg-primary-100 pr-2.5 pl-7 text-sm font-bold text-primary-800 outline-none hover:border-primary-300 focus-visible:border-primary-700 focus-visible:bg-white"
            />
          </label>
          <button
            type="button"
            aria-pressed={v.fragile}
            onClick={() => {
              const next = { ...v, fragile: !v.fragile };
              setV(next);
              save(next);
            }}
            className={cn(
              "inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-sm font-bold whitespace-nowrap",
              v.fragile ? "bg-danger-100 text-danger-800" : "border border-dashed border-neutral-400 text-neutral-600 hover:border-danger-700 hover:text-danger-800",
            )}
          >
            <Wine aria-hidden className="size-3.5" strokeWidth={2} /> Dễ vỡ{v.fragile ? "" : "?"}
          </button>
        </div>
        {box.kind === "furniture" && <div className="mt-1 text-sm text-neutral-600">Nội thất</div>}
      </th>
      <td className={CELL}>
        <div className="flex gap-1.5">
          <PhotoTile stage="packing" url={packing.at(-1)?.url} count={packing.length} label="Nhà" boxCode={box.code} uploading={uploading === "packing"} onPick={upload} />
          <PhotoTile stage="shelf" url={shelf.at(-1)?.url} count={shelf.length} label="Kệ" boxCode={box.code} uploading={uploading === "shelf"} onPick={upload} />
          <label
            className="relative grid size-12 shrink-0 cursor-pointer place-items-center rounded-sm border-2 border-dashed border-primary-300 bg-primary-50 text-primary-700 focus-within:ring-3 focus-within:ring-primary-700 hover:bg-primary-100"
            title={`Tải thêm ${STAGE_LABEL[nextStage]}${delivery.length ? ` (đã có ${delivery.length} ảnh giao trả)` : ""}`}
          >
            {uploading === "delivery" ? <Loader2 aria-hidden className="size-5 animate-spin" /> : <Upload aria-hidden className="size-5" strokeWidth={1.75} />}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              aria-label={`Tải thêm ${STAGE_LABEL[nextStage]} cho ${box.code}`}
              disabled={!!uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) upload(nextStage, f);
              }}
            />
          </label>
        </div>
      </td>
      <td className={cn(CELL, "min-w-[200px]")}>
        <input
          aria-label={`Danh sách đồ trong ${box.code}`}
          value={v.items}
          onChange={(e) => setV({ ...v, items: e.target.value })}
          onBlur={() => save()}
          placeholder="Đồ bên trong, cách nhau dấu phẩy"
          className={FIELD}
        />
      </td>
      <td className={cn(CELL, "w-[130px]")}>
        <input aria-label={`Số seal ${box.code}`} value={v.seal_no} onChange={(e) => setV({ ...v, seal_no: e.target.value })} onBlur={() => save()} placeholder={isBox ? "Số seal" : "—"} className={FIELD} />
      </td>
      <td className={cn(CELL, "w-[200px]")}>
        <div className="flex gap-1.5">
          <div className="relative w-[68px] shrink-0">
            <select
              aria-label={`Khu kho ${box.code}`}
              value={v.zone_id}
              onChange={(e) => {
                const next = { ...v, zone_id: e.target.value };
                setV(next);
                save(next);
              }}
              className={cn(FIELD, "appearance-none pr-6")}
            >
              <option value="">Khu</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.code}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-1.5 size-4 -translate-y-1/2 text-neutral-600" />
          </div>
          <input aria-label={`Kệ ${box.code}`} value={v.shelf} onChange={(e) => setV({ ...v, shelf: e.target.value })} onBlur={() => save()} placeholder="Kệ 2-03" className={cn(FIELD, "min-w-0")} />
        </div>
      </td>
      <td className={cn(CELL, "whitespace-nowrap")}>
        {pending ? (
          <span className="inline-flex items-center gap-1 font-bold text-primary-700">
            <Loader2 aria-hidden className="size-4 animate-spin" /> Đang lưu
          </span>
        ) : missing.length === 0 ? (
          <span className="inline-flex items-center gap-1 font-extrabold text-success-800">
            <CheckCircle2 aria-hidden className="size-[18px]" strokeWidth={2} /> Đủ
          </span>
        ) : (
          <span className="inline-flex flex-col gap-0.5 font-extrabold text-warning-800">
            <span className="inline-flex items-center gap-1">
              <AlertTriangle aria-hidden className="size-[18px]" strokeWidth={2} /> Thiếu
            </span>
            <span className="text-[13px] font-semibold whitespace-normal">{missing.join(", ")}</span>
          </span>
        )}
      </td>
    </tr>
  );
}

/** Form "Nhập số đo mới" (design Admin-Kho): chọn khu, thời điểm (bây giờ), nhiệt độ, độ ẩm → Lưu số đo. */
export function EnvReadingForm({ zones, defaultZoneId }: { zones: { id: string; name: string }[]; defaultZoneId?: string }) {
  const [zoneId, setZoneId] = useState(defaultZoneId ?? zones[0]?.id ?? "");
  const [t, setT] = useState("");
  const [h, setH] = useState("");
  const { pending, run } = useAction();
  const now = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date());
  const iconInput =
    "h-13 w-full rounded-md border-2 border-neutral-400 bg-white pr-3 pl-12 text-[17px] text-neutral-900 outline-none focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200";
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const res = (await addEnvReading(zoneId, Number(t), Number(h))) as Result;
          if (res.ok) {
            setT("");
            setH("");
          }
          return res;
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor="env-zone" className="text-base font-bold">
            Khu kho
          </label>
          <SelectShell>
            <select id="env-zone" className={SELECT} value={zoneId} onChange={(e) => setZoneId(e.target.value)} required>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </SelectShell>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-base font-bold">Thời điểm đo</span>
          <p className="flex h-13 items-center rounded-md border-2 border-neutral-200 bg-neutral-100 px-4 text-[17px] text-neutral-600" suppressHydrationWarning>
            Bây giờ · {now}
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor="env-t" className="text-base font-bold">
            Nhiệt độ (°C)
          </label>
          <div className="relative">
            <Thermometer aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[22px] -translate-y-1/2 text-neutral-600" strokeWidth={1.75} />
            <input id="env-t" className={iconInput} type="number" inputMode="decimal" step="0.1" min="1" max="49" required value={t} onChange={(e) => setT(e.target.value)} placeholder="27" />
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor="env-h" className="text-base font-bold">
            Độ ẩm (%)
          </label>
          <div className="relative">
            <Droplets aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[22px] -translate-y-1/2 text-neutral-600" strokeWidth={1.75} />
            <input id="env-h" className={iconInput} type="number" inputMode="decimal" step="0.1" min="1" max="100" required value={h} onChange={(e) => setH(e.target.value)} placeholder="56" />
          </div>
        </div>
      </div>
      <Button type="submit" variant="cta" size="lg" className="w-full" disabled={pending || !zoneId}>
        {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Save data-icon="inline-start" strokeWidth={1.75} />} Lưu số đo
      </Button>
      <p className="text-[15px] text-neutral-600">Số đo mới hiển thị ngay trên thẻ “Môi trường kho” trong app của khách có đồ ở khu này.</p>
    </form>
  );
}
