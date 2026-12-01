"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const SRC = "/videos/kho-tham-quan.mp4";
const POSTER = "/videos/kho-tham-quan-poster.jpg";

/**
 * Video tham quan kho: chỉ hiện ảnh bìa + nút phát; video chỉ được tải khi người dùng bấm xem
 * (không làm nặng trang khi mở trên điện thoại).
 */
export function WarehouseVideo({ address, className }: { address: string; className?: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-[24px] bg-primary-900 shadow-lg", className)}>
      {playing ? (
        <video
          src={SRC}
          poster={POSTER}
          controls
          autoPlay
          playsInline
          preload="auto"
          className="size-full bg-black object-contain"
        >
          Trình duyệt của bạn không hỗ trợ phát video.
        </video>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label="Phát video tham quan kho Aura Vault (4 phút 11 giây)"
          className="group absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-300 focus-visible:ring-inset"
        >
          <Image src={POSTER} alt="" fill priority sizes="(min-width: 1024px) 590px, 100vw" className="object-cover" />
          <span aria-hidden className="absolute inset-0 bg-primary-900/55 transition-colors group-hover:bg-primary-900/45" />
          <span className="relative inline-flex min-h-14 items-center gap-3 rounded-full bg-white py-2 pr-6 pl-2 text-lg font-extrabold text-primary-800 shadow-xl transition-transform group-hover:scale-[1.03] md:min-h-16 md:pr-[26px] md:pl-3">
            <span className="grid size-10 place-items-center rounded-full bg-accent-500 text-on-accent">
              <Play aria-hidden className="size-5 fill-current" />
            </span>
            Xem video tham quan kho
          </span>
          <span className="relative max-w-[420px] text-[15px] font-semibold text-white">Kho kệ cao, xe nâng và lấy hàng tự động · 4:11</span>
        </button>
      )}
      {!playing && (
        <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-sm font-bold text-white md:bottom-4 md:left-4">
          <MapPin aria-hidden className="size-4 text-accent-300" />
          {address}
        </span>
      )}
    </div>
  );
}
