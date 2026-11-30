import { notFound } from "next/navigation";
import { TopBar } from "@/components/app/ui";
import { Tracking } from "@/components/app/tracking";
import { requireUser } from "@/lib/auth";
import { formatDate, todayVN } from "@/lib/dates";
import { PACKING_LABEL } from "@/lib/pricing/config";
import { getDeliveries, getOrderByCode } from "@/lib/queries";
import { SITE } from "@/lib/site";
import { DELIVERY_KIND_LABEL, type Driver } from "@/lib/types";

const weekdayDate = (iso: string) =>
  `${new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(`${iso}T00:00:00+07:00`))}, ${formatDate(iso)}`;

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
  const isToday = d.scheduled_date === todayVN();
  const mode = d.mode === "express" ? "Xe riêng / Hỏa tốc" : d.mode === "pooled" ? "Gom chuyến" : "Giao tiêu chuẩn";

  return (
    <div>
      <TopBar title="Theo dõi chuyến xe" subtitle={weekdayDate(d.scheduled_date)} back={`/app/don/${order.code}`} />
      <Tracking
        status={d.status}
        startedAt={d.started_at}
        times={{ scheduled: d.created_at, en_route: d.started_at, arrived: d.arrived_at, done: d.completed_at }}
        district={d.district}
        kind={d.kind}
        driver={driver ? { name: driver.name, phone: driver.phone, plate: driver.vehicle_plate, vehicle: driver.vehicle_type } : null}
        zaloUrl={SITE.zaloUrl}
        boxCount={d.box_ids.length || order.box_count}
        info={[
          { label: "Đơn", value: order.code },
          { label: "Khung giờ", value: `${d.slot} ${isToday ? "hôm nay" : formatDate(d.scheduled_date)}` },
          {
            label: "Dịch vụ",
            value: d.kind === "pickup" ? `${mode} · ${PACKING_LABEL[order.packing]}` : `${DELIVERY_KIND_LABEL[d.kind]} · ${d.box_ids.length} thùng`,
          },
          { label: "Địa chỉ", value: `${d.address}, ${d.district}` },
        ]}
        signHref={d.status === "en_route" || d.status === "arrived" ? `/app/don/${order.code}/ban-giao?d=${d.id}` : undefined}
      />
    </div>
  );
}
