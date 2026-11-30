import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, PageTitle, BoxStatusBadge } from "@/components/app/ui";
import { SignatureForm } from "@/components/app/signature-form";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { getBoxes, getDeliveries, getOrderByCode, getPhotos } from "@/lib/queries";
import { signUrl, signUrls } from "@/lib/storage";
import { DELIVERY_KIND_LABEL } from "@/lib/types";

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
  const photos = await getPhotos(supabase, boxes.map((b) => b.id));
  const urls = await signUrls("box-photos", photos.map((p) => p.storage_path));
  const { data: sig } = await supabase.from("handover_signatures").select("*").eq("delivery_id", d.id).maybeSingle();
  const sigUrl = sig ? await signUrl("signatures", sig.signature_path as string) : null;
  const isPickup = d.kind === "pickup";

  return (
    <div>
      <Link href={`/app/don/${order.code}`} className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
        <ArrowLeft className="size-4" aria-hidden /> Đơn {order.code}
      </Link>
      <PageTitle
        title={isPickup ? "Biên bản bàn giao điện tử" : "Xác nhận nhận hàng"}
        subtitle={`${DELIVERY_KIND_LABEL[d.kind]} · chuyến ${d.code} · ${boxes.length} thùng`}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card>
          <h2 className="mb-3 text-lg font-bold">Danh sách thùng</h2>
          <ul className="divide-y">
            {boxes.map((b) => {
              const p = photos.find((x) => x.box_id === b.id && x.stage === (isPickup ? "packing" : "shelf")) ?? photos.find((x) => x.box_id === b.id);
              return (
                <li key={b.id} className="flex items-center gap-3 py-3">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {p && urls[p.storage_path] && <Image src={urls[p.storage_path]} alt="" fill sizes="64px" className="object-cover" unoptimized />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{b.label ?? b.code}</span>
                    <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      {b.code}
                      {b.seal_no && (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="size-3.5" aria-hidden /> {b.seal_no}
                        </span>
                      )}
                    </span>
                  </span>
                  <BoxStatusBadge status={b.status} />
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="h-fit lg:sticky lg:top-8">
          {sig ? (
            <div className="space-y-3">
              <p className="flex items-center gap-2 text-lg font-bold text-success">
                <CheckCircle2 className="size-6" aria-hidden /> Đã ký {isPickup ? "bàn giao" : "nhận hàng"}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {sigUrl && <img src={sigUrl} alt={`Chữ ký của ${sig.signer_name}`} className="w-full rounded-xl border bg-white" />}
              <p className="text-[15px]">
                Người ký: <strong>{sig.signer_name as string}</strong> · {formatDateTime(sig.signed_at as string)}
              </p>
              <p className="text-sm text-muted-foreground">Biên bản được lưu trong mục Ví & Hợp đồng.</p>
              <Link href={isPickup ? "/app/kho" : `/app/danh-gia?d=${d.id}`} className={buttonVariants({ size: "lg", className: "w-full" })}>
                {isPickup ? "Về Kho của tôi" : "Đánh giá dịch vụ"}
              </Link>
            </div>
          ) : d.status === "en_route" || d.status === "arrived" ? (
            <>
              <p className="mb-4 text-[15px] text-muted-foreground">
                {isPickup
                  ? "Kiểm tra số thùng, seal và ảnh hiện trạng. Ký xác nhận để Aura Vault chịu trách nhiệm bảo quản từ thời điểm này."
                  : "Kiểm tra seal còn nguyên và đủ số thùng trước khi ký nhận."}
              </p>
              <SignatureForm deliveryId={d.id} defaultName={profile.full_name} confirmLabel={isPickup ? "Xác nhận bàn giao" : "Xác nhận đã nhận đủ"} />
            </>
          ) : (
            <p className="text-muted-foreground">Bạn có thể ký khi nhân viên đến nơi (trạng thái “Đang đến” hoặc “Đã đến”).</p>
          )}
        </Card>
      </div>
    </div>
  );
}
