import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Phone, ScanLine, Truck, UserRound } from "lucide-react";
import { BoxStatusBadge, BoxThumb, Card, QrSvg, TopBar } from "@/components/app/ui";
import { ReviewForm } from "@/components/app/customer-forms";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { getPhotos } from "@/lib/queries";
import { siteOrigin } from "@/lib/origin";
import { signUrls } from "@/lib/storage";
import { DELIVERY_KIND_LABEL, type Box, type Delivery, type Driver } from "@/lib/types";

export const metadata: Metadata = { title: "Đánh giá dịch vụ" };

const maskPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length >= 6 ? `${d.slice(0, 2)}•• ••• ${d.slice(-3)}` : p;
};

export default async function ReviewPage({ searchParams }: PageProps<"/app/danh-gia">) {
  const sp = await searchParams;
  if (typeof sp.d !== "string") notFound();
  const { supabase } = await requireUser();
  const { data: d } = await supabase.from("deliveries").select("*").eq("id", sp.d).maybeSingle<Delivery>();
  if (!d) notFound();
  const [{ data: existing }, { data: boxes }, { data: driver }] = await Promise.all([
    supabase.from("reviews").select("rating").eq("delivery_id", d.id).maybeSingle(),
    supabase.from("boxes").select("*").in("id", d.box_ids.length ? d.box_ids : ["00000000-0000-0000-0000-000000000000"]).order("code").returns<Box[]>(),
    d.driver_id ? supabase.from("drivers").select("*").eq("id", d.driver_id).single<Driver>() : Promise.resolve({ data: null as Driver | null }),
  ]);
  const list = boxes ?? [];
  const photos = await getPhotos(supabase, list.map((b) => b.id));
  const urls = await signUrls("box-photos", photos.map((p) => p.storage_path));
  const origin = await siteOrigin();

  return (
    <div className="mx-auto max-w-xl">
      <TopBar title="Đánh giá chuyến giao" subtitle={`${DELIVERY_KIND_LABEL[d.kind]} · ${formatDateTime(d.completed_at ?? d.scheduled_date)}`} back="/app/thong-bao" />
      <div className="flex flex-col gap-4">
        {list.length > 0 && (
          <Card className="flex flex-col gap-3 p-3.5">
            {list.map((b) => {
              const p = photos.find((x) => x.box_id === b.id && x.stage === "shelf") ?? photos.find((x) => x.box_id === b.id);
              return (
                <div key={b.id} className="flex items-center gap-3">
                  <BoxThumb url={p ? urls[p.storage_path] : undefined} alt="" className="size-16" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-neutral-600">
                      {b.code}
                      {b.seal_no ? ` · SEAL ${b.seal_no.replace(/^SEAL\s*/i, "")}` : ""}
                    </p>
                    <p className="text-lg leading-snug font-extrabold">{b.label ?? "Thùng"}</p>
                    <BoxStatusBadge status={b.status} className="mt-1 px-3 py-1 text-sm" />
                  </div>
                  <Link href={`/q/${b.code}`} aria-label={`Mở trang QR thùng ${b.code}`}>
                    <QrSvg value={`${origin}/q/${b.code}`} size={56} />
                  </Link>
                </div>
              );
            })}
            <p className="flex items-start gap-2.5 rounded-[14px] bg-success-100 px-3.5 py-3 text-base leading-normal font-semibold text-success-800">
              <ScanLine className="mt-0.5 size-5 shrink-0" aria-hidden />
              Quét QR trên thùng để đối chiếu ảnh và số seal trước khi đánh giá.
            </p>
          </Card>
        )}

        {existing ? (
          <p className="flex items-start gap-2.5 rounded-[14px] bg-success-100 px-3.5 py-3 text-base font-semibold text-success-800">
            <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden /> Bạn đã đánh giá {existing.rating as number} sao cho chuyến này. Cảm ơn bạn!
          </p>
        ) : (
          <ReviewForm deliveryId={d.id} />
        )}

        {driver && (
          <Card className="flex items-center gap-3 p-3.5">
            <span
              role="img"
              aria-label="Ảnh nhân viên"
              className="grid size-16 shrink-0 place-items-center rounded-full bg-neutral-150 text-[#5c5142] [background-image:repeating-linear-gradient(135deg,rgba(107,94,75,0.09)_0_2px,transparent_2px_14px)]"
            >
              <UserRound className="size-6" aria-hidden strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-extrabold">{driver.name}</p>
              <p className="text-sm text-neutral-600">Nhân viên giao nhận Aura Vault</p>
              <div className="mt-1 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-sm font-bold">
                  <Truck className="size-3.5" aria-hidden /> {driver.vehicle_plate}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-sm font-bold">
                  <Phone className="size-3.5" aria-hidden /> SĐT {maskPhone(driver.phone)}
                </span>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
