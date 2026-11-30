import type { ReactNode } from "react";
import { Check, House, Shirt, Tag, Truck, Warehouse, type LucideIcon } from "lucide-react";
import { BoxStatusBadge, Card, CardTitle, Chip, FragileChip, InfoRow, PLACEHOLDER_STRIPES, QrSvg } from "@/components/app/ui";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import type { Box, BoxPhoto, BoxStatus, Zone } from "@/lib/types";
import { cn } from "@/lib/utils";

const STAGES: { stage: BoxPhoto["stage"]; title: string; icon: LucideIcon }[] = [
  { stage: "packing", title: "Lúc đóng gói tại nhà", icon: House },
  { stage: "shelf", title: "Lúc lên kệ trong kho", icon: Warehouse },
  { stage: "delivery", title: "Lúc giao trả", icon: Truck },
];

/** Chi tiết thùng (design App-ChiTietThung-Mobile): QR lớn, seal, vị trí, ảnh 2 nhóm, đồ bên trong, lịch sử. */
export async function BoxDetail({
  box,
  photos,
  urls,
  events,
  zone,
  qrUrl,
  orderCode,
  actions,
}: {
  box: Box;
  photos: BoxPhoto[];
  urls: Record<string, string>;
  events: { status: BoxStatus; note: string | null; created_at: string }[];
  zone?: Zone;
  qrUrl: string;
  orderCode?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr] lg:items-start lg:gap-6">
      <Card className="flex flex-col gap-3.5 p-[18px] lg:sticky lg:top-8">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <div className="rounded-[18px] border-2 border-neutral-200 bg-white p-3.5">
            <QrSvg value={qrUrl} size={180} />
          </div>
          <p className="text-2xl font-extrabold tracking-[0.02em]">{box.code}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Chip icon={box.kind === "furniture" ? Tag : Shirt}>{box.label ?? (box.kind === "furniture" ? "Nội thất" : `Thùng ${box.size}`)}</Chip>
            {box.fragile && <FragileChip />}
            <BoxStatusBadge status={box.status} className="px-3 py-1 text-sm" />
          </div>
        </div>
        <dl className="flex flex-col gap-2.5">
          <InfoRow label="Số seal">{box.seal_no ? `SEAL ${box.seal_no.replace(/^SEAL\s*/i, "")}` : "Dán khi đóng gói"}</InfoRow>
          <InfoRow label="Vị trí">{box.shelf ? `${zone?.name ?? ""} · Kệ ${box.shelf}` : "—"}</InfoRow>
          <InfoRow label="Mức bảo hiểm">{box.insured_value ? `${formatVnd(box.insured_value)}/thùng` : "Theo gói"}</InfoRow>
          {orderCode && <InfoRow label="Thuộc đơn">{orderCode}</InfoRow>}
        </dl>
      </Card>

      <div className="flex min-w-0 flex-col gap-4">
        <Card className="flex flex-col gap-3.5">
          <CardTitle className="mb-0" aside={<span className="text-[15px] text-neutral-600">{photos.length} ảnh</span>}>
            Ảnh của thùng
          </CardTitle>
          {STAGES.map(({ stage, title, icon: Icon }) => {
            const list = photos.filter((p) => p.stage === stage);
            if (!list.length && stage === "delivery") return null;
            return (
              <div key={stage} className="flex flex-col gap-2.5">
                <h3 className="flex items-center gap-2 text-base font-extrabold">
                  <Icon className="size-5 text-primary-700" aria-hidden strokeWidth={1.75} />
                  {title}
                  {list[0] ? ` · ${formatDate(list[0].created_at)}` : ""}
                </h3>
                {list.length ? (
                  <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
                    {list.map((p) =>
                      urls[p.storage_path] ? (
                        <a
                          key={p.id}
                          href={urls[p.storage_path]}
                          target="_blank"
                          rel="noreferrer"
                          className="relative block h-[104px] overflow-hidden rounded-md bg-neutral-100 md:h-32"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={urls[p.storage_path]} alt={`${title} — ${box.label ?? box.code}`} className="size-full object-cover" />
                        </a>
                      ) : null,
                    )}
                  </div>
                ) : (
                  <div className={cn("grid h-[104px] place-items-center rounded-md px-3 text-center text-[13px] font-semibold text-[#5c5142]", PLACEHOLDER_STRIPES)}>
                    Ảnh sẽ hiện khi nhân viên chụp {stage === "packing" ? "lúc đóng gói" : "lúc lên kệ"}
                  </div>
                )}
              </div>
            );
          })}
        </Card>

        <Card>
          <CardTitle>Đồ bên trong</CardTitle>
          {box.items.length ? (
            <ul className="divide-y divide-neutral-200">
              {box.items.map((it) => (
                <li key={it} className="flex items-start gap-2.5 py-2.5 text-base first:pt-0 last:pb-0">
                  <Check className="mt-0.5 size-5 shrink-0 text-primary-700" aria-hidden /> {it}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-neutral-600">Nhân viên sẽ ghi danh sách đồ khi đóng gói.</p>
          )}
        </Card>

        <Card>
          <CardTitle>Lịch sử trạng thái</CardTitle>
          <ol>
            {events.map((e, i) => {
              const last = i === events.length - 1;
              return (
                <li key={i} className={cn("relative flex gap-3", !last && "pb-[18px]")}>
                  {!last && <span aria-hidden className="absolute top-[34px] -bottom-1.5 left-[15px] border-l-2 border-primary-300" />}
                  <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-primary-700 text-white">
                    <Check className="size-4" aria-hidden strokeWidth={3} />
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="self-start">
                      <BoxStatusBadge status={e.status} className="px-3 py-1 text-sm" />
                    </span>
                    <span className="text-sm font-bold text-neutral-600">{formatDateTime(e.created_at)}</span>
                    {e.note && <span className="text-base">{e.note}</span>}
                    {last && <span className="text-sm font-bold text-primary-700">Trạng thái hiện tại</span>}
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>

        {actions && <div className="grid grid-cols-2 gap-2.5">{actions}</div>}
      </div>
    </div>
  );
}
