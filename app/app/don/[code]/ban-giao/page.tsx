import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Info, Wine } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BoxThumb, Callout, Card, CardTitle, InfoRow, QrSvg, TopBar } from "@/components/app/ui";
import { SignatureForm } from "@/components/app/signature-form";
import { requireUser } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { getBoxes, getDeliveries, getOrderByCode, getPayments, getPhotos } from "@/lib/queries";
import { siteOrigin } from "@/lib/origin";
import { signUrl, signUrls } from "@/lib/storage";
import type { Driver } from "@/lib/types";

const sealNo = (s: string | null) => (s ? s.replace(/^SEAL\s*/i, "") : null);

export default async function HandoverPage({ params, searchParams }: PageProps<"/app/don/[code]/ban-giao">) {
  const { code } = await params;
  const sp = await searchParams;
  const { supabase, profile } = await requireUser();
  const order = await getOrderByCode(supabase, code);
  if (!order) notFound();
  const deliveries = await getDeliveries(supabase, order.id);
  const d = deliveries.find((x) => x.id === sp.d) ?? deliveries.find((x) => x.status === "en_route" || x.status === "arrived") ?? deliveries.findLast((x) => x.status === "done");
  if (!d) notFound();

  const boxes = (await getBoxes(supabase, [order.id])).filter((b) => d.box_ids.includes(b.id));
  const [photos, payments, { data: sig }, { data: driver }] = await Promise.all([
    getPhotos(supabase, boxes.map((b) => b.id)),
    getPayments(supabase, [order.id]),
    supabase.from("handover_signatures").select("*").eq("delivery_id", d.id).maybeSingle(),
    d.driver_id ? supabase.from("drivers").select("*").eq("id", d.driver_id).single<Driver>() : Promise.resolve({ data: null as Driver | null }),
  ]);
  const urls = await signUrls("box-photos", photos.map((p) => p.storage_path));
  const sigUrl = sig ? await signUrl("signatures", sig.signature_path as string) : null;
  const origin = await siteOrigin();
  const isPickup = d.kind === "pickup";
  const seals = boxes.map((b) => sealNo(b.seal_no)).filter(Boolean).sort() as string[];
  const sealRange = seals.length ? (seals.length > 1 ? `${seals[0]} – ${seals.at(-1)}` : seals[0]) : null;
  const staffLine = driver ? `Nhân viên: ${driver.name} · ${driver.vehicle_plate}` : undefined;
  const paid = payments.filter((p) => p.status === "paid");
  const paidSum = paid.reduce((s, p) => s + p.amount, 0);
  const pendingSum = payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);

  /* ---------- Biên nhận sau khi ký (design App-BienNhan-Mobile) ---------- */
  if (sig) {
    return (
      <div className="mx-auto max-w-2xl">
        <TopBar title={isPickup ? "Biên nhận bàn giao" : "Biên nhận giao trả"} subtitle={`Đơn ${order.code} · ${formatDate(sig.signed_at as string)}`} back={`/app/don/${order.code}`} />
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2.5 pt-2 text-center">
            <span className="grid size-[88px] place-items-center rounded-full bg-success-100 text-success-800">
              <CircleCheck className="size-11" aria-hidden />
            </span>
            <h2 className="text-[26px] leading-tight font-extrabold">
              {isPickup ? "Đã bàn giao" : "Đã nhận"} {boxes.length} thùng
            </h2>
            <p className="text-base text-neutral-600">
              Biên nhận {d.code} · {formatDateTime(sig.signed_at as string)}
            </p>
          </div>
          <Card>
            <dl className="flex flex-col gap-2.5">
              <InfoRow label="Khách hàng">{sig.signer_name as string}</InfoRow>
              {driver && <InfoRow label="Nhân viên">{driver.name}</InfoRow>}
              <InfoRow label="Số thùng">{boxes.length} thùng</InfoRow>
              {sealRange && <InfoRow label="Số seal">{sealRange}</InfoRow>}
              {paidSum > 0 && (
                <InfoRow label="Đã thanh toán">
                  {formatVnd(paidSum)}
                  {paid[0]?.paid_at ? ` · ${formatDate(paid[0].paid_at)}` : ""}
                </InfoRow>
              )}
              {pendingSum > 0 && <InfoRow label="Còn lại">{formatVnd(pendingSum)} · trả sau</InfoRow>}
            </dl>
          </Card>
          <Card className="flex flex-col gap-3.5 p-3.5">
            <CardTitle className="mb-0">Chữ ký</CardTitle>
            <div className="relative grid h-[140px] place-items-center rounded-lg border-2 border-dashed border-primary-700 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {sigUrl && <img src={sigUrl} alt={`Chữ ký của ${sig.signer_name}`} className="max-h-24 object-contain" />}
              <span aria-hidden className="absolute right-5 bottom-9 left-5 border-b border-neutral-200" />
              <span className="absolute bottom-2.5 left-5 text-sm text-neutral-600">
                {sig.signer_name as string} · {formatDateTime(sig.signed_at as string)}
              </span>
            </div>
          </Card>
          <Callout tone="primary" icon={Info}>
            {isPickup ? "Khi đồ lên kệ, bạn nhận thông báo “Đã nhập kho” kèm ảnh từng thùng." : "Quét QR trên thùng để kiểm tra seal. Cảm ơn bạn đã dùng Aura Vault!"}
          </Callout>
          {isPickup ? (
            <Link href="/app/kho" className={buttonVariants({ variant: "cta", size: "lg", className: "w-full" })}>
              Về Kho của tôi
            </Link>
          ) : (
            <Link href={`/app/danh-gia?d=${d.id}`} className={buttonVariants({ variant: "cta", size: "lg", className: "w-full" })}>
              Đánh giá dịch vụ
            </Link>
          )}
          <Link href="/app/vi" className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}>
            Xem biên bản trong Ví
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- Ký bàn giao (design App-BanGiao-Mobile) ---------- */
  return (
    <div>
      <TopBar title={isPickup ? "Ký bàn giao điện tử" : "Ký nhận hàng"} subtitle={`Đơn ${order.code} · ${formatDate(d.scheduled_date)}`} back={`/app/don/${order.code}/theo-doi?d=${d.id}`} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4">
          <Callout tone="info" icon={Info}>
            {isPickup ? "Kiểm tra số thùng, ảnh và số seal trước khi ký. Biên bản được lưu trong Ví & Hợp đồng." : "Kiểm tra seal còn nguyên và đủ số thùng trước khi ký nhận."}
          </Callout>
          <Card className="flex flex-col gap-3.5 p-3.5">
            <CardTitle className="mb-0" aside={sealRange ? <span className="text-right text-[15px] text-neutral-600">Seal {sealRange}</span> : undefined}>
              {boxes.length} thùng {isPickup ? "bàn giao" : "giao trả"}
            </CardTitle>
            <ul className="flex flex-col gap-2">
              {boxes.map((b) => {
                const p = photos.find((x) => x.box_id === b.id && x.stage === (isPickup ? "packing" : "shelf")) ?? photos.find((x) => x.box_id === b.id);
                return (
                  <li key={b.id} className="flex min-h-16 items-center gap-2.5 rounded-[14px] border-2 border-neutral-200 bg-white px-3 py-2.5">
                    <BoxThumb url={p ? urls[p.storage_path] : undefined} alt="" className="size-12 rounded-[10px] [&_span]:text-[10px] [&_svg]:size-4" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-bold text-neutral-600">
                        {b.code}
                        {b.seal_no ? ` · SEAL ${sealNo(b.seal_no)}` : ""}
                      </span>
                      <span className="flex flex-wrap items-center gap-1.5 text-base font-extrabold">
                        {b.label ?? "Thùng"}
                        {b.fragile && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-danger-100 px-2 py-0.5 text-sm font-bold text-danger-800">
                            <Wine className="size-3.5" aria-hidden /> Dễ vỡ
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <QrSvg value={`${origin}/q/${b.code}`} size={36} />
                      {b.seal_no && (
                        <span className="inline-flex items-center gap-1 text-sm font-extrabold whitespace-nowrap text-success-800">
                          <CircleCheck className="size-3.5" aria-hidden /> Đã kiểm
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        <div className="lg:sticky lg:top-8">
          {d.status === "en_route" || d.status === "arrived" ? (
            <SignatureForm
              deliveryId={d.id}
              defaultName={profile.full_name}
              confirmLabel={isPickup ? "Xác nhận bàn giao" : "Xác nhận đã nhận đủ"}
              confirmText={
                isPickup ? `Tôi xác nhận đã bàn giao ${boxes.length} thùng đúng như danh sách và ảnh trên` : `Tôi xác nhận đã nhận đủ ${boxes.length} thùng, seal còn nguyên`
              }
              staffLine={staffLine}
            />
          ) : (
            <Card className="text-base text-neutral-600">Bạn có thể ký khi nhân viên đến nơi (trạng thái “Đang đến” hoặc “Đã đến”).</Card>
          )}
        </div>
      </div>
    </div>
  );
}
