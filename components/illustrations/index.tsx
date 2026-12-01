import type { ComponentType } from "react";
import { cn } from "@/lib/utils";
import * as core from "./scenes-core";
import * as proc from "./scenes-process";
import * as safety from "./scenes-safety";

/** Danh mục hình minh hoạ website (khóa dùng trong lib/content.ts). */
export const ART = {
  "home-packing": core.HomePacking,
  "home-shelves": proc.HomeShelves,
  "seg-renovation": proc.SegRenovation,
  "seg-student": proc.SegStudent,
  "step-booking": proc.StepBooking,
  "step-packing": proc.StepPacking,
  "step-app": proc.StepApp,
  "step-delivery": proc.StepDelivery,
  "safe-shelves": core.SafeShelves,
  "safe-humidity": safety.SafeHumidity,
  "safe-camera": safety.SafeCamera,
  "safe-fire": safety.SafeFire,
  "seal-lock": safety.SealLock,
  "seal-qr": safety.SealQr,
  "seal-photo": safety.SealPhoto,
  "seal-sensor": safety.SealSensor,
  "doc-box": safety.DocBox,
  "t-lan": safety.TLan,
  "t-hung": proc.THung,
  "t-linh": core.TLinh,
  "t-tu": safety.TTu,
  "t-minh": proc.TMinh,
  "t-thao": proc.TThao,
  "thumb-books": core.ThumbBooks,
  "thumb-fridge": core.ThumbFridge,
} satisfies Record<string, ComponentType>;

export type ArtKey = keyof typeof ART;

/** Hình minh hoạ vẽ bằng SVG (thay khung ảnh placeholder). `alt` mô tả nội dung cho trình đọc màn hình. */
export function Illustration({ art, alt, className }: { art: ArtKey; alt: string; className?: string }) {
  const Art = ART[art];
  return (
    <div role="img" aria-label={`Minh hoạ – ${alt.replace(/^(Ảnh|Minh họa:)\s*/, "")}`} className={cn("relative overflow-hidden rounded-[18px] bg-neutral-100", className)}>
      <Art />
    </div>
  );
}
