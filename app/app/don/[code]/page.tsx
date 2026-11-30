import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MapPin, PenLine, Truck, Warehouse } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardTitle, DeliveryStatusBadge, OrderStatusBadge, TopBar } from "@/components/app/ui";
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
    <div className="flex flex-col gap-4">
      <TopBar
        title={`Đơn ${order.code}`}
        subtitle={`${plan?.name.replace(/^Gói /, "") ?? ""} · ${order.box_count} thùng · ${order.duration_qty} ${UNIT_LABEL[order.duration_unit]}`}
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

      <div className="-mt-2 flex flex-wrap items-center gap-2 md:-mt-4">
        <OrderStatusBadge status={order.status} />
        {order.status === "pending_payment" && (
          <Link href={`/app/don/${order.code}/thanh-toan`} className={buttonVariants({ variant: "cta", className: "md:hidden" })}>
            Thanh toán ngay
          </Link>
        )}
      </div>

      {sp.ok === "return" && (
        <p className="flex items-start gap-2.5 rounded-[14px] bg-success-100 px-3.5 py-3 text-base font-semibold text-success-800">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden /> Đã nhận yêu cầu giao lại. Bạn sẽ được nhắc khi tài xế xuất phát.
        </p>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        <Card>
          <p className="text-sm text-neutral-600">Thời gian gửi</p>
          <p className="mt-1 text-[17px] font-bold">
            {order.start_date ? `${formatDate(order.start_date)} → ${formatDate(order.end_date)}` : `Bắt đầu khi nhập kho (lấy đồ ${formatDate(order.pickup_date)})`}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-neutral-600">Đã thanh toán</p>
          <p className="mt-1 text-[22px] font-extrabold text-success-800 tabular-nums">{formatVnd(paid)}</p>
        </Card>
        <Card>
          <p className="text-sm text-neutral-600">Còn phải trả</p>
          <p className="mt-1 text-[22px] font-extrabold tabular-nums">{formatVnd(pending)}</p>
          <Link href="/app/vi" className="inline-flex min-h-10 items-center text-[15px] font-bold text-primary-700 underline underline-offset-4">
            Xem chi tiết trong Ví
          </Link>
        </Card>
      </div>

      <Card>
        <CardTitle>Lịch lấy & giao</CardTitle>
        <ul className="divide-y divide-neutral-200">
          {deliveries.map((d) => (
            <li key={d.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="flex flex-wrap items-center gap-2 text-[17px] font-bold">
                  <Truck className="size-5 text-primary-700" aria-hidden /> {DELIVERY_KIND_LABEL[d.kind]} · {d.box_ids.length} thùng
                  <DeliveryStatusBadge status={d.status} />
                </p>
                <p className="mt-1 text-[15px] text-neutral-600">
                  {formatDate(d.scheduled_date)} ({d.slot}) · {d.mode === "express" ? "Xe riêng/Hỏa tốc" : d.mode === "pooled" ? "Gom chuyến" : "Giao trong 24h"} ·{" "}
                  {d.fee ? formatVnd(d.fee) : "Miễn phí"}
                </p>
                <p className="flex items-center gap-1 text-sm text-neutral-600">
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
