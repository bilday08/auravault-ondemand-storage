import Image from "next/image";
import { Lock, MapPin, PackageCheck, ShieldCheck } from "lucide-react";
import { BoxStatusBadge, Card, QrSvg } from "@/components/app/ui";
import { formatDateTime } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { BOX_STATUS_LABEL, type Box, type BoxPhoto, type BoxStatus, type Zone } from "@/lib/types";

export async function BoxDetail({
  box,
  photos,
  urls,
  events,
  zone,
  qrUrl,
}: {
  box: Box;
  photos: BoxPhoto[];
  urls: Record<string, string>;
  events: { status: BoxStatus; note: string | null; created_at: string }[];
  zone?: Zone;
  qrUrl: string;
}) {
  const groups = [
    { stage: "packing" as const, title: "Lúc đóng gói tại nhà" },
    { stage: "shelf" as const, title: "Lúc lên kệ trong kho" },
    { stage: "delivery" as const, title: "Lúc giao trả" },
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <Card className="flex flex-col items-center text-center">
          <QrSvg value={qrUrl} size={220} />
          <p className="mt-3 font-mono text-lg font-bold">{box.code}</p>
          <BoxStatusBadge status={box.status} className="mt-2" />
        </Card>
        <Card className="space-y-3 text-[15px]">
          <p className="flex items-center gap-2">
            <Lock className="size-5 text-primary" aria-hidden /> Seal: <strong>{box.seal_no ?? "Sẽ dán khi đóng gói"}</strong>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="size-5 text-primary" aria-hidden /> Vị trí: <strong>{box.shelf ? `${zone?.name ?? ""} · Kệ ${box.shelf}` : "—"}</strong>
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" aria-hidden /> Bảo hiểm:{" "}
            <strong>{box.insured_value ? `${formatVnd(box.insured_value)}/thùng` : "Theo mức bảo hiểm của gói"}</strong>
          </p>
          {box.fragile && <p className="font-semibold text-destructive">Đồ dễ vỡ — đã bọc chống sốc</p>}
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <h2 className="text-xl font-bold">Đồ bên trong</h2>
          {box.items.length ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {box.items.map((it) => (
                <li key={it} className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
                  {it}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-muted-foreground">Nhân viên sẽ ghi danh sách đồ khi đóng gói.</p>
          )}
        </Card>

        {groups.map((g) => {
          const list = photos.filter((p) => p.stage === g.stage);
          if (!list.length && g.stage === "delivery") return null;
          return (
            <Card key={g.stage}>
              <h2 className="text-xl font-bold">{g.title}</h2>
              {list.length ? (
                <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {list.map((p) =>
                    urls[p.storage_path] ? (
                      <a key={p.id} href={urls[p.storage_path]} target="_blank" rel="noreferrer" className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                        <Image src={urls[p.storage_path]} alt={`${g.title} — ${box.label ?? box.code}`} fill sizes="(max-width:768px) 50vw, 240px" className="object-cover" unoptimized />
                      </a>
                    ) : null,
                  )}
                </div>
              ) : (
                <p className="mt-2 text-muted-foreground">Chưa có ảnh.</p>
              )}
            </Card>
          );
        })}

        <Card>
          <h2 className="text-xl font-bold">Lịch sử</h2>
          <ol className="mt-3 space-y-0">
            {events.map((e, i) => (
              <li key={i} className="relative flex gap-3 pb-5 last:pb-0">
                {i < events.length - 1 && <span className="absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5 bg-border" aria-hidden />}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                  <PackageCheck className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold">{BOX_STATUS_LABEL[e.status]}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(e.created_at)}
                    {e.note ? ` · ${e.note}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
