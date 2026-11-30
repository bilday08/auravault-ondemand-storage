import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CalendarClock, ChevronRight, Droplets, PackageOpen, PackagePlus, Thermometer, Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BoxStatusBadge, Card, EmptyState, OrderStatusBadge, PageTitle, Sparkline } from "@/components/app/ui";
import { ExtendSheet } from "@/components/app/extend-sheet";
import { requireUser } from "@/lib/auth";
import { daysBetween, formatDate, todayVN } from "@/lib/dates";
import { syncOrderLifecycle } from "@/lib/lifecycle";
import { formatVnd } from "@/lib/pricing/format";
import { getActiveOrders, getBoxes, getPayments, getPhotos, getReadings, getZones } from "@/lib/queries";
import { signUrls } from "@/lib/storage";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Kho của tôi" };

export default async function VaultPage() {
  const { user, profile, supabase } = await requireUser("/app/kho");
  let orders = await getActiveOrders(supabase, user.id);
  if (orders.some((o) => o.status === "stored")) {
    await Promise.all(orders.filter((o) => o.status === "stored").map((o) => syncOrderLifecycle(o)));
    orders = await getActiveOrders(supabase, user.id);
  }

  if (!orders.length) {
    return (
      <>
        <PageTitle title="Kho của tôi" subtitle={`Xin chào, ${profile.full_name || "bạn"}`} />
        <EmptyState
          icon={<PackageOpen className="size-14" />}
          title="Kho của bạn đang trống"
          body="Đặt lịch để nhân viên đến tận nhà lấy đồ, đóng gói và cất kho chống ẩm. Giá hiện ngay, không phí ẩn."
          action={
            <Link href="/app/dat-lich" className={buttonVariants({ variant: "cta", size: "lg" })}>
              <PackagePlus data-icon="inline-start" /> Đặt lịch lấy đồ
            </Link>
          }
        />
      </>
    );
  }

  const ids = orders.map((o) => o.id);
  const [boxes, payments, zones] = await Promise.all([getBoxes(supabase, ids), getPayments(supabase, ids), getZones(supabase)]);
  const photos = await getPhotos(supabase, boxes.map((b) => b.id));
  const thumbs = new Map<string, string>();
  for (const p of photos) if (!thumbs.has(p.box_id) || p.stage === "shelf") thumbs.set(p.box_id, p.storage_path);
  const urls = await signUrls("box-photos", [...thumbs.values()]);

  const { data: returns } = await supabase
    .from("deliveries")
    .select("order_id")
    .in("order_id", ids)
    .eq("kind", "return")
    .neq("status", "cancelled");
  const returnScheduled = new Set((returns ?? []).map((r) => r.order_id as string));

  return (
    <div className="space-y-8">
      <PageTitle title="Kho của tôi" subtitle={`Xin chào, ${profile.full_name || "bạn"} — đồ của bạn đang ở đây.`} />
      {orders.map((order) => (
        <OrderVault
          key={order.id}
          order={order}
          boxes={boxes.filter((b) => b.order_id === order.id)}
          thumbs={thumbs}
          urls={urls}
          nextPayment={payments.filter((p) => p.order_id === order.id && p.status === "pending").sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""))[0]}
          zone={zones.find((z) => z.id === order.zone_id) ?? zones[0]}
          supabase={supabase}
          returnScheduled={returnScheduled.has(order.id)}
        />
      ))}
    </div>
  );
}

async function OrderVault({
  order,
  boxes,
  thumbs,
  urls,
  nextPayment,
  zone,
  supabase,
  returnScheduled,
}: {
  order: Order;
  boxes: Awaited<ReturnType<typeof getBoxes>>;
  thumbs: Map<string, string>;
  urls: Record<string, string>;
  nextPayment?: Awaited<ReturnType<typeof getPayments>>[number];
  zone?: Awaited<ReturnType<typeof getZones>>[number];
  supabase: Awaited<ReturnType<typeof requireUser>>["supabase"];
  returnScheduled: boolean;
}) {
  const readings = zone ? await getReadings(supabase, zone.id) : [];
  const latest = readings.at(-1);
  const stored = boxes.filter((b) => b.status === "stored");
  const left = order.end_date ? daysBetween(todayVN(), order.end_date) : null;

  return (
    <section className="space-y-4" aria-label={`Đơn ${order.code}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/app/don/${order.code}`} className="text-lg font-bold hover:underline">
          Đơn {order.code}
        </Link>
        <OrderStatusBadge status={order.status} />
        <span className="text-sm text-muted-foreground">
          {order.address}, {order.district}
        </span>
      </div>

      {order.status !== "stored" && order.status !== "returning" && (
        <Card className="flex flex-col gap-3 border-primary/30 bg-secondary/50 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Truck className="size-8 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="font-semibold">
                {order.status === "pending_payment" && "Chờ thanh toán để chốt lịch lấy đồ"}
                {order.status === "scheduled" && `Lịch lấy đồ: ${formatDate(order.pickup_date)} (${order.pickup_slot})`}
                {order.status === "picking_up" && "Đang lấy đồ / chuyển về kho"}
              </p>
              <p className="text-sm text-muted-foreground">Ảnh từng thùng sẽ hiện ở đây ngay khi nhập kho.</p>
            </div>
          </div>
          <Link href={order.status === "pending_payment" ? `/app/don/${order.code}/thanh-toan` : `/app/don/${order.code}`} className={buttonVariants({ variant: "cta" })}>
            {order.status === "pending_payment" ? "Thanh toán" : "Xem chuyến xe"}
          </Link>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Đang lưu kho</p>
          <p className="text-3xl font-extrabold text-primary">
            {stored.length}
            <span className="text-base font-semibold text-muted-foreground">/{boxes.length} thùng</span>
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Hạn gửi</p>
          <p className="text-xl font-bold">{formatDate(order.end_date)}</p>
          {left !== null && <p className={left <= 3 ? "text-sm font-semibold text-warning" : "text-sm text-muted-foreground"}>{left >= 0 ? `Còn ${left} ngày` : `Quá ${-left} ngày`}</p>}
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Phí kỳ tới</p>
          <p className="text-xl font-bold tabular-nums">{nextPayment ? formatVnd(nextPayment.amount) : "—"}</p>
          {nextPayment?.due_date && <p className="text-sm text-muted-foreground">Hạn {formatDate(nextPayment.due_date)}</p>}
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <Droplets className="size-4 text-info" aria-hidden /> Môi trường kho
          </p>
          {latest ? (
            <>
              <p className="text-xl font-bold">
                {latest.humidity}% <span className="text-base font-medium text-muted-foreground">· {latest.temperature}°C</span>
              </p>
              <p className="truncate text-sm text-muted-foreground">{zone?.name}</p>
            </>
          ) : (
            <p className="text-muted-foreground">Chưa có số đo</p>
          )}
        </Card>
      </div>

      {order.status === "stored" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <ExtendSheet
            orderId={order.id}
            orderCode={order.code}
            unit={order.duration_unit}
            perPeriod={order.storage_per_period}
            endDate={order.end_date}
            returnScheduled={returnScheduled}
          />
          <Link href={`/app/rut-do?order=${order.code}`} className={buttonVariants({ variant: "cta", size: "lg", className: "w-full" })}>
            <PackageOpen data-icon="inline-start" /> Rút đồ lẻ
          </Link>
          <Link href={`/app/rut-do?order=${order.code}&full=1`} className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}>
            <CalendarClock data-icon="inline-start" /> Lấy hết / giao trả
          </Link>
        </div>
      )}

      {readings.length > 1 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Độ ẩm 7 ngày qua · {zone?.name}</p>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <Thermometer className="size-4" aria-hidden /> {Math.min(...readings.map((r) => r.temperature))}–{Math.max(...readings.map((r) => r.temperature))}°C
            </p>
          </div>
          <Sparkline values={readings.map((r) => Number(r.humidity))} className="mt-2 text-info" label="Biểu đồ độ ẩm 7 ngày" />
          <p className="text-sm text-muted-foreground">
            Dao động {Math.min(...readings.map((r) => Number(r.humidity)))}–{Math.max(...readings.map((r) => Number(r.humidity)))}% · cảm biến cập nhật định kỳ
          </p>
        </Card>
      )}

      <ul className="grid gap-3 md:grid-cols-2">
        {boxes.map((b) => {
          const url = thumbs.get(b.id) ? urls[thumbs.get(b.id)!] : undefined;
          return (
            <li key={b.id}>
              <Link href={`/app/kho/${b.code}`} className="flex items-center gap-4 rounded-2xl border bg-card p-3 transition hover:border-primary/50">
                <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {url ? (
                    <Image src={url} alt={`Ảnh thùng ${b.label ?? b.code}`} fill sizes="80px" className="object-cover" unoptimized />
                  ) : (
                    <span className="grid size-full place-items-center text-xs text-muted-foreground">Chưa có ảnh</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-semibold">{b.label ?? b.code}</span>
                  <span className="block text-sm text-muted-foreground">
                    {b.code}
                    {b.shelf ? ` · Kệ ${b.shelf}` : ""}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-2">
                    <BoxStatusBadge status={b.status} />
                    {b.fragile && <span className="text-sm font-semibold text-destructive">Dễ vỡ</span>}
                  </span>
                </span>
                <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
