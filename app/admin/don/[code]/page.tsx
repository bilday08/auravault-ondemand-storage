import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Truck, Warehouse } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { Card, DeliveryStatusBadge, OrderStatusBadge, PageTitle } from "@/components/app/ui";
import { BoxEditor, DriverSelect, ZoneSelect } from "@/components/admin/admin-controls";
import { completeDelivery, confirmOrderStored, markArrived, setClaimStatus, startDelivery } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { STORAGE_PLANS, UNIT_LABEL, type PlanCode } from "@/lib/pricing/config";
import { getBoxes, getDeliveries, getDrivers, getOrderByCode, getPayments, getPhotos, getZones } from "@/lib/queries";
import { signUrls } from "@/lib/storage";
import { DELIVERY_KIND_LABEL } from "@/lib/types";

export default async function AdminOrderPage({ params }: PageProps<"/admin/don/[code]">) {
  const { code } = await params;
  const { supabase } = await requireAdmin();
  const order = await getOrderByCode(supabase, code);
  if (!order) notFound();
  const [boxes, deliveries, drivers, zones, payments, { data: claims }] = await Promise.all([
    getBoxes(supabase, [order.id]),
    getDeliveries(supabase, order.id),
    getDrivers(supabase),
    getZones(supabase),
    getPayments(supabase, [order.id]),
    supabase.from("claims").select("*").eq("order_id", order.id).order("created_at", { ascending: false }),
  ]);
  const photos = await getPhotos(supabase, boxes.map((b) => b.id));
  const urls = await signUrls("box-photos", photos.map((p) => p.storage_path));
  const plan = STORAGE_PLANS[order.plan_code as PlanCode];
  const awaitingStore = boxes.filter((b) => b.status === "picked_up").length;

  return (
    <div className="space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
        <ArrowLeft className="size-4" aria-hidden /> Danh sách đơn
      </Link>
      <PageTitle
        title={`Đơn ${order.code}`}
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.status} /> {plan?.name} · {order.box_count} thùng · {order.duration_qty} {UNIT_LABEL[order.duration_unit]} ·{" "}
            {order.packing === "full" ? "Đóng gói trọn gói" : "Tự đóng"} · tổng {formatVnd(order.total)}
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ZoneSelect orderId={order.id} zones={zones} current={order.zone_id} />
            <ActionButton action={confirmOrderStored.bind(null, order.id)} variant="cta" disabled={!awaitingStore && order.status !== "picking_up"}>
              <Warehouse data-icon="inline-start" /> Xác nhận nhập kho{awaitingStore ? ` (${awaitingStore})` : ""}
            </ActionButton>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-1 text-[15px]">
          <p className="font-semibold">{order.contact_name}</p>
          <p className="flex items-center gap-1 text-muted-foreground">
            <Phone className="size-4" aria-hidden /> {order.contact_phone}
          </p>
          <p className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="size-4" aria-hidden /> {order.address}, {order.district}
            {order.floors > 1 ? ` · tầng ${order.floors} không thang máy` : ""}
          </p>
          {order.note && <p className="rounded-lg bg-accent/50 p-2">Ghi chú: {order.note}</p>}
        </Card>
        <Card className="text-[15px]">
          <p className="text-muted-foreground">Thời gian gửi</p>
          <p className="font-semibold">{order.start_date ? `${formatDate(order.start_date)} → ${formatDate(order.end_date)}` : `Chưa nhập kho (lấy ${formatDate(order.pickup_date)})`}</p>
          <p className="mt-2 text-muted-foreground">Phân khúc: {order.segment === "student" ? "Sinh viên chuyển trọ" : "Hộ sửa nhà"}</p>
        </Card>
        <Card className="text-[15px]">
          <p className="text-muted-foreground">Thanh toán</p>
          <p className="font-semibold text-success">Đã thu {formatVnd(payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0))}</p>
          <p>Chờ thu {formatVnd(payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0))}</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 text-xl font-bold">Chuyến lấy / giao</h2>
        <ul className="divide-y">
          {deliveries.map((d) => (
            <li key={d.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  <Truck className="size-5 text-primary" aria-hidden /> {d.code} · {DELIVERY_KIND_LABEL[d.kind]} · {d.box_ids.length} thùng
                  <DeliveryStatusBadge status={d.status} />
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(d.scheduled_date)} ({d.slot}) · {d.mode} · phí {formatVnd(d.fee)} · {d.address}, {d.district}
                  {d.started_at ? ` · xuất phát ${formatDateTime(d.started_at)}` : ""}
                </p>
              </div>
              {d.status !== "done" && d.status !== "cancelled" && (
                <div className="flex flex-wrap items-center gap-2">
                  <DriverSelect deliveryId={d.id} drivers={drivers} current={d.driver_id} />
                  {d.status === "scheduled" && (
                    <ActionButton action={startDelivery.bind(null, d.id)} disabled={order.status === "pending_payment"}>
                      Xuất phát
                    </ActionButton>
                  )}
                  {d.status === "en_route" && <ActionButton action={markArrived.bind(null, d.id)}>Đã đến nơi</ActionButton>}
                  {(d.status === "en_route" || d.status === "arrived") && (
                    <ActionButton action={completeDelivery.bind(null, d.id)} variant="outline" confirmText="Hoàn tất chuyến khi khách chưa ký trên app?">
                      Hoàn tất (không chữ ký)
                    </ActionButton>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
        {order.status === "pending_payment" && <p className="mt-3 text-sm text-warning">Khách chưa thanh toán lần 1 — chưa thể xuất phát.</p>}
      </Card>

      <section>
        <h2 className="mb-3 text-xl font-bold">Thùng & nội thất ({boxes.length})</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {boxes.map((b) => (
            <BoxEditor
              key={b.id}
              box={b}
              zones={zones}
              photos={photos.filter((p) => p.box_id === b.id).map((p) => ({ id: p.id, stage: p.stage, url: urls[p.storage_path] }))}
            />
          ))}
        </div>
      </section>

      {claims && claims.length > 0 && (
        <Card>
          <h2 className="mb-3 text-xl font-bold">Khiếu nại</h2>
          <ul className="divide-y">
            {claims.map((c) => (
              <li key={c.id as string} className="flex flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold">
                    {c.code as string} · {c.status as string}
                  </p>
                  <p className="text-[15px]">{c.description as string}</p>
                </div>
                <div className="flex gap-2">
                  <ActionButton size="sm" variant="outline" action={setClaimStatus.bind(null, c.id as string, "reviewing")}>
                    Đang xử lý
                  </ActionButton>
                  <ActionButton size="sm" action={setClaimStatus.bind(null, c.id as string, "resolved")}>
                    Đã giải quyết
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
