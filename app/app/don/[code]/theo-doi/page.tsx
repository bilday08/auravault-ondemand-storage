import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PenLine } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageTitle } from "@/components/app/ui";
import { Tracking } from "@/components/app/tracking";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { getDeliveries, getOrderByCode } from "@/lib/queries";
import { SITE } from "@/lib/site";
import { DELIVERY_KIND_LABEL, type Driver } from "@/lib/types";

export default async function TrackingPage({ params, searchParams }: PageProps<"/app/don/[code]/theo-doi">) {
  const { code } = await params;
  const sp = await searchParams;
  const { supabase } = await requireUser();
  const order = await getOrderByCode(supabase, code);
  if (!order) notFound();
  const deliveries = await getDeliveries(supabase, order.id);
  const d =
    deliveries.find((x) => x.id === sp.d) ??
    deliveries.find((x) => x.status === "en_route" || x.status === "arrived") ??
    deliveries.findLast((x) => x.status === "scheduled") ??
    deliveries.at(-1);
  if (!d) notFound();
  const { data: driver } = d.driver_id ? await supabase.from("drivers").select("*").eq("id", d.driver_id).single<Driver>() : { data: null };

  return (
    <div>
      <Link href={`/app/don/${order.code}`} className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
        <ArrowLeft className="size-4" aria-hidden /> Đơn {order.code}
      </Link>
      <PageTitle
        title={`Theo dõi chuyến ${d.code}`}
        subtitle={`${DELIVERY_KIND_LABEL[d.kind]} · ${d.box_ids.length} thùng · ${formatDate(d.scheduled_date)} (${d.slot}) · ${d.address}, ${d.district}`}
        actions={
          d.status === "en_route" || d.status === "arrived" ? (
            <Link href={`/app/don/${order.code}/ban-giao?d=${d.id}`} className={buttonVariants({ variant: "cta", size: "lg" })}>
              <PenLine data-icon="inline-start" /> Ký {d.kind === "pickup" ? "bàn giao" : "nhận hàng"}
            </Link>
          ) : null
        }
      />
      <Tracking
        status={d.status}
        startedAt={d.started_at}
        district={d.district}
        kind={d.kind}
        driver={driver ? { name: driver.name, phone: driver.phone, plate: driver.vehicle_plate, vehicle: driver.vehicle_type } : null}
        zaloUrl={SITE.zaloUrl}
      />
      <p className="mt-3 text-sm text-muted-foreground">Prototype: vị trí xe được mô phỏng theo thời gian từ lúc tài xế xuất phát.</p>
    </div>
  );
}
