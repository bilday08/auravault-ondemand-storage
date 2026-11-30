import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MapPin, PenLine, Truck, Warehouse } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, DeliveryStatusBadge, OrderStatusBadge, PageTitle } from "@/components/app/ui";
import { RescheduleDialog } from "@/components/app/reschedule-dialog";
import { requireUser } from "@/lib/auth";
import { formatDate, todayVN } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { STORAGE_PLANS, UNIT_LABEL, type PlanCode } from "@/lib/pricing/config";
import { getDeliveries, getOrderByCode, getPayments } from "@/lib/queries";
import { DELIVERY_KIND_LABEL } from "@/lib/types";

export default async function OrderPage({ params, searchParams }: PageProps<"/app/don/[code]">) {
  const { code } = await params;
  const sp = await searchParams;
  const { supabase } = await requireUser();
  const order = await getOrderByCode(supabase, code);
  if (!order) notFound();
  const [deliveries, payments] = await Promise.all([getDeliveries(supabase, order.id), getPayments(supabase, [order.id])]);
  const paid = payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const pending = payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);
  const plan = STORAGE_PLANS[order.plan_code as PlanCode];

  return (
    <div className="space-y-6">
      <PageTitle
        title={`Đơn ${order.code}`}
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.status} /> {plan?.name} · {order.box_count} thùng · {order.duration_qty} {UNIT_LABEL[order.duration_unit]}
          </span>
        }
        actions={
          order.status === "pending_payment" ? (
            <Link href={`/app/don/${order.code}/thanh-toan`} className={buttonVariants({ variant: "cta", size: "lg" })}>
              Thanh toán ngay
            </Link>
          ) : (
            <Link href="/app/kho" className={buttonVariants({ variant: "outline", size: "lg" })}>
              <Warehouse data-icon="inline-start" /> Kho của tôi
            </Link>
          )
        }
      />

      {sp.ok === "return" && (
        <p className="flex items-center gap-2 rounded-2xl bg-success-soft p-4 font-medium text-success">
          <CheckCircle2 className="size-5" aria-hidden /> Đã nhận yêu cầu giao lại. Bạn sẽ được nhắc khi tài xế xuất phát.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted-foreground">Thời gian gửi</p>
          <p className="mt-1 font-semibold">
            {order.start_date ? `${formatDate(order.start_date)} → ${formatDate(order.end_date)}` : `Bắt đầu khi nhập kho (lấy đồ ${formatDate(order.pickup_date)})`}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Đã thanh toán</p>
          <p className="mt-1 text-xl font-bold text-success tabular-nums">{formatVnd(paid)}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Còn phải trả</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{formatVnd(pending)}</p>
          <Link href="/app/vi" className="text-sm font-semibold text-primary underline">
            Xem chi tiết trong Ví
          </Link>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 text-xl font-bold">Lịch lấy & giao</h2>
        <ul className="divide-y">
          {deliveries.map((d) => (
            <li key={d.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  <Truck className="size-5 text-primary" aria-hidden /> {DELIVERY_KIND_LABEL[d.kind]} · {d.box_ids.length} thùng
                  <DeliveryStatusBadge status={d.status} />
                </p>
                <p className="mt-1 text-[15px] text-muted-foreground">
                  {formatDate(d.scheduled_date)} ({d.slot}) · {d.mode === "express" ? "Xe riêng/Hỏa tốc" : d.mode === "pooled" ? "Gom chuyến" : "Giao trong 24h"} ·{" "}
                  {d.fee ? formatVnd(d.fee) : "Miễn phí"}
                </p>
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="size-4" aria-hidden /> {d.address}, {d.district}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(d.status === "en_route" || d.status === "arrived") && (
                  <>
                    <Link href={`/app/don/${order.code}/theo-doi?d=${d.id}`} className={buttonVariants({ variant: "default" })}>
                      <Truck data-icon="inline-start" /> Theo dõi xe
                    </Link>
                    <Link href={`/app/don/${order.code}/ban-giao?d=${d.id}`} className={buttonVariants({ variant: "cta" })}>
                      <PenLine data-icon="inline-start" /> Ký {d.kind === "pickup" ? "bàn giao" : "nhận hàng"}
                    </Link>
                  </>
                )}
                {d.status === "scheduled" && order.status !== "pending_payment" && (
                  <>
                    <Link href={`/app/don/${order.code}/theo-doi?d=${d.id}`} className={buttonVariants({ variant: "ghost" })}>
                      Chi tiết chuyến
                    </Link>
                    <RescheduleDialog deliveryId={d.id} currentDate={d.scheduled_date} minDate={todayVN(1)} />
                  </>
                )}
                {d.status === "done" && d.kind !== "pickup" && (
                  <Link href={`/app/danh-gia?d=${d.id}`} className={buttonVariants({ variant: "outline" })}>
                    Đánh giá
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
