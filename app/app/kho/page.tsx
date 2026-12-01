import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, CircleCheck, Droplets, Shirt, Tag, Thermometer, Truck, TriangleAlert, Warehouse } from "lucide-react";
import { ZaloIcon } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import {
  Avatar,
  BoxStatusBadge,
  BoxThumb,
  Callout,
  Card,
  CardTitle,
  Chip,
  EmptyState,
  FragileChip,
  HumidityChart,
  InfoRow,
  QrSvg,
} from "@/components/app/ui";
import { ExtendSheet } from "@/components/app/extend-sheet";
import { requireUser } from "@/lib/auth";
import { daysBetween, formatDate, todayVN } from "@/lib/dates";
import { syncOrderLifecycle } from "@/lib/lifecycle";
import { SEGMENT_LABEL } from "@/lib/pricing/config";
import { formatVnd } from "@/lib/pricing/format";
import { getActiveOrders, getBoxes, getPayments, getPhotos, getReadings, getZones } from "@/lib/queries";
import { SITE } from "@/lib/site";
import { siteOrigin } from "@/lib/origin";
import { signUrls } from "@/lib/storage";
import type { Box, Order } from "@/lib/types";

export const metadata: Metadata = { title: "Kho của tôi" };

const HONORIFIC = /^(chị|anh|cô|chú|bác|em|bạn)\s/i;

/** "Chị Ngọc Anh" → "chị Ngọc Anh"; "Nguyễn Minh Thư" → "Thư". */
function greetName(full: string) {
  const name = full.trim();
  if (!name) return "bạn";
  if (HONORIFIC.test(name)) return name.charAt(0).toLowerCase() + name.slice(1);
  return name.split(/\s+/).at(-1) ?? name;
}

const weekday = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(`${iso}T00:00:00+07:00`)) : "";

export default async function VaultPage() {
  const { user, profile, supabase } = await requireUser("/app/kho");
  let orders = await getActiveOrders(supabase, user.id);
  if (orders.some((o) => o.status === "stored")) {
    await Promise.all(orders.filter((o) => o.status === "stored").map((o) => syncOrderLifecycle(o)));
    orders = await getActiveOrders(supabase, user.id);
  }
  const hello = greetName(profile.full_name);

  const header = (actions?: React.ReactNode) => (
    <div className="mb-4 flex items-end justify-between gap-4 md:mb-6">
      <div className="min-w-0">
        <p className="text-base text-neutral-600 md:hidden">Chào {hello},</p>
        <h1 className="text-[26px] leading-[34px] font-extrabold tracking-[-0.02em] md:text-[32px] md:leading-10">
          <span className="hidden md:inline">Chào {hello} – </span>Kho của tôi
        </h1>
        <p className="mt-1 hidden text-[17px] text-neutral-600 md:block">Xem ảnh, mã QR, vị trí kệ và độ ẩm kho của từng thùng.</p>
      </div>
      <Avatar name={profile.full_name} className="md:hidden" />
      {actions && <div className="hidden flex-wrap gap-3 md:flex">{actions}</div>}
    </div>
  );

  if (!orders.length) {
    return (
      <div className="flex flex-col gap-4">
        {header()}
        <EmptyState
          icon={<Warehouse strokeWidth={1.75} />}
          title="Kho của bạn đang trống"
          body="Chưa có thùng nào được gửi. Đặt lịch để nhân viên đến tận nhà đóng gói và mang đồ về kho chống ẩm."
          action={
            <>
              <Link href="/app/dat-lich" className={buttonVariants({ variant: "cta", size: "lg", className: "w-full" })}>
                Đặt lịch ngay
              </Link>
              <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo", size: "lg", className: "w-full" })}>
                <ZaloIcon className="size-5" /> Chat Zalo tư vấn 1-1
              </a>
            </>
          }
        />
        <Card>
          <h2 className="mb-3.5 text-[17px] font-extrabold">Gửi đồ chỉ 3 bước</h2>
          <ol className="flex flex-col gap-2.5">
            {["Chọn số thùng, giá hiện ngay", "Nhân viên đến đóng gói, dán seal", "Xem ảnh từng thùng tại đây"].map((t, i) => (
              <li key={t} className="flex items-center gap-2.5 text-base">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-100 font-extrabold text-primary-800">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    );
  }

  const ids = orders.map((o) => o.id);
  const [boxes, payments, zones] = await Promise.all([getBoxes(supabase, ids), getPayments(supabase, ids), getZones(supabase)]);
  const photos = await getPhotos(supabase, boxes.map((b) => b.id));
  const thumbs = new Map<string, string>();
  for (const p of photos) if (!thumbs.has(p.box_id) || p.stage === "shelf") thumbs.set(p.box_id, p.storage_path);
  const urls = await signUrls("box-photos", [...thumbs.values()]);

  const [{ data: returns }, { data: signatures }] = await Promise.all([
    supabase.from("deliveries").select("order_id").in("order_id", ids).eq("kind", "return").neq("status", "cancelled"),
    supabase.from("handover_signatures").select("order_id, signed_at").in("order_id", ids).order("signed_at"),
  ]);
  const returnScheduled = new Set((returns ?? []).map((r) => r.order_id as string));
  const firstSigned = new Map<string, string>();
  for (const s of signatures ?? []) if (!firstSigned.has(s.order_id as string)) firstSigned.set(s.order_id as string, s.signed_at as string);

  const origin = await siteOrigin();
  const primary = orders[0];
  const primaryStored = primary.status === "stored";

  return (
    <div className="flex flex-col gap-10">
      {orders.map((order, idx) => {
        const orderBoxes = boxes.filter((b) => b.order_id === order.id);
        const zone = zones.find((z) => z.id === order.zone_id) ?? zones[0];
        const nextPayment = payments
          .filter((p) => p.order_id === order.id && p.status === "pending")
          .sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""))[0];
        return (
          <div key={order.id} className="flex flex-col">
            {idx === 0 &&
              header(
                primaryStored ? (
                  <>
                    <ExtendSheet
                      orderId={primary.id}
                      orderCode={primary.code}
                      unit={primary.duration_unit}
                      perPeriod={primary.storage_per_period}
                      endDate={primary.end_date}
                      returnScheduled={returnScheduled.has(primary.id)}
                      boxCount={boxes.filter((b) => b.order_id === primary.id && b.status === "stored").length}
                      triggerClassName="w-auto"
                      openFromQuery={false}
                    />
                    <Link href={`/app/rut-do?order=${primary.code}`} className={buttonVariants({ variant: "outline", size: "lg" })}>
                      <Truck data-icon="inline-start" /> Rút đồ lẻ
                    </Link>
                  </>
                ) : undefined,
              )}
            <OrderVault
              order={order}
              boxes={orderBoxes}
              thumbs={thumbs}
              urls={urls}
              nextPayment={nextPayment}
              zone={zone}
              supabase={supabase}
              returnScheduled={returnScheduled.has(order.id)}
              signedAt={firstSigned.get(order.id)}
              origin={origin}
              showDesktopActions={idx > 0}
            />
          </div>
        );
      })}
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
  signedAt,
  origin,
  showDesktopActions,
}: {
  order: Order;
  boxes: Box[];
  thumbs: Map<string, string>;
  urls: Record<string, string>;
  nextPayment?: Awaited<ReturnType<typeof getPayments>>[number];
  zone?: Awaited<ReturnType<typeof getZones>>[number];
  supabase: Awaited<ReturnType<typeof requireUser>>["supabase"];
  returnScheduled: boolean;
  signedAt?: string;
  origin: string;
  showDesktopActions: boolean;
}) {
  const readings = zone ? await getReadings(supabase, zone.id) : [];
  const latest = readings.at(-1);
  const isStored = order.status === "stored";
  const active = boxes.filter((b) => b.status !== "returned");
  const returned = boxes.filter((b) => b.status === "returned");
  const furniture = boxes.filter((b) => b.kind === "furniture").length;
  const left = order.end_date ? daysBetween(todayVN(), order.end_date) : null;
  const unitLabel = order.duration_unit === "week" ? "tuần" : "tháng";
  const updatedToday = latest && latest.recorded_at.slice(0, 10) === todayVN();
  const updatedLabel = latest
    ? `Cập nhật ${new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(latest.recorded_at))} ${updatedToday ? "hôm nay" : formatDate(latest.recorded_at)}`
    : null;

  const tiles = [
    {
      label: isStored ? "Số thùng đang gửi" : "Số thùng",
      value: `${isStored ? active.length : boxes.length} thùng`,
      note: returned.length ? `${returned.length} thùng đã rút về` : isStored ? "Đã nhập kho" : "Chờ nhập kho",
    },
    { label: "Hạn gửi", value: formatDate(order.end_date), note: order.end_date ? weekday(order.end_date) : "Tính từ ngày nhập kho" },
    {
      label: "Còn lại",
      value: left === null ? "—" : left >= 0 ? `${left} ngày` : `Quá ${-left} ngày`,
      note: "Tự nhắc trước hạn",
    },
    nextPayment
      ? { label: "Phí kỳ tới", value: formatVnd(nextPayment.amount), note: nextPayment.due_date ? `Hạn ${formatDate(nextPayment.due_date)}` : nextPayment.label }
      : { label: "Phí kỳ tới", value: formatVnd(order.storage_per_period), note: `Nếu gia hạn 1 ${unitLabel}` },
  ];

  const actions = isStored && (
    <>
      <ExtendSheet
        orderId={order.id}
        orderCode={order.code}
        unit={order.duration_unit}
        perPeriod={order.storage_per_period}
        endDate={order.end_date}
        returnScheduled={returnScheduled}
        boxCount={active.length}
      />
      <Link href={`/app/rut-do?order=${order.code}`} className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}>
        <Truck data-icon="inline-start" /> Rút đồ lẻ
      </Link>
    </>
  );

  return (
    <section className="flex flex-col gap-4 md:gap-5" aria-label={`Đơn ${order.code}`}>
      {isStored && left !== null && left <= 7 && (
        <Callout tone="warning" icon={TriangleAlert}>
          {active.length} thùng {left >= 0 ? "hết hạn" : "đã quá hạn"} gửi ngày {formatDate(order.end_date)} ({left >= 0 ? `còn ${left} ngày` : `quá ${-left} ngày`}). Gia hạn theo
          đơn giá cũ hoặc đặt lịch lấy hết.
        </Callout>
      )}

      {!isStored && order.status !== "returning" && (
        <div className="flex flex-col gap-3 rounded-[20px] border border-primary-200 bg-primary-50 p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 size-7 shrink-0 text-primary-700" aria-hidden />
            <div>
              <p className="text-[17px] font-extrabold">
                {order.status === "pending_payment" && "Chờ thanh toán để chốt lịch lấy đồ"}
                {order.status === "scheduled" && `Lịch lấy đồ: ${formatDate(order.pickup_date)} (${order.pickup_slot})`}
                {order.status === "picking_up" && "Đang lấy đồ / chuyển về kho"}
              </p>
              <p className="text-[15px] text-neutral-600">Ảnh từng thùng sẽ hiện ở đây ngay khi nhập kho.</p>
            </div>
          </div>
          <Link
            href={order.status === "pending_payment" ? `/app/don/${order.code}/thanh-toan` : `/app/don/${order.code}`}
            className={buttonVariants({ variant: "cta", className: "shrink-0" })}
          >
            {order.status === "pending_payment" ? "Thanh toán" : "Xem chuyến xe"}
          </Link>
        </div>
      )}

      <section aria-label="Tóm tắt kho" className="flex flex-col gap-3 rounded-[22px] bg-primary-700 p-4 md:p-[22px]">
        <div className="flex items-center justify-between gap-2">
          <Link href={`/app/don/${order.code}`} className="text-[15px] font-semibold text-primary-200 hover:text-white hover:underline">
            Đơn {order.code} · {order.segment === "renovation" ? "Gửi đồ sửa nhà" : "Gửi đồ chuyển trọ"}
            <span className="sr-only"> ({SEGMENT_LABEL[order.segment]})</span>
          </Link>
          <Warehouse className="size-6 text-accent-300" aria-hidden strokeWidth={1.75} />
        </div>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label} className="rounded-[14px] bg-white/10 p-3">
              <p className="text-sm text-primary-200">{t.label}</p>
              <p className="text-[22px] leading-tight font-extrabold text-white tabular-nums md:text-[26px]">{t.value}</p>
              <p className="truncate text-sm text-primary-200">{t.note}</p>
            </div>
          ))}
        </div>
      </section>

      {actions && <div className={showDesktopActions ? "grid gap-2.5 md:grid-cols-2" : "flex flex-col gap-2.5 md:hidden"}>{actions}</div>}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
        <div className="order-2 flex min-w-0 flex-1 flex-col gap-3 lg:order-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[19px] leading-snug font-extrabold">Thùng & món nội thất</h2>
            <span className="text-right text-[15px] text-neutral-600">
              {boxes.length - furniture} thùng · {furniture} món nội thất
            </span>
          </div>
          {active.length > 0 && (
            <>
              <h3 className="mt-1 text-base font-extrabold text-neutral-600">
                {isStored ? "Đang gửi" : order.status === "returning" ? "Đang gửi / đang giao" : "Chờ nhập kho"} ({active.length})
              </h3>
              <BoxGrid boxes={active} thumbs={thumbs} urls={urls} origin={origin} />
            </>
          )}
          {returned.length > 0 && (
            <>
              <h3 className="mt-2 text-base font-extrabold text-neutral-600">Đã rút về ({returned.length})</h3>
              <BoxGrid boxes={returned} thumbs={thumbs} urls={urls} origin={origin} />
            </>
          )}
        </div>

        <div className="order-1 flex flex-col gap-4 lg:order-2 lg:w-[380px] lg:shrink-0">
          <Card className="flex flex-col gap-3.5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[19px] leading-snug font-extrabold">Môi trường kho{zone ? ` · ${zone.name}` : ""}</h2>
              {updatedLabel && (
                <span className="inline-flex max-w-[45%] items-start gap-1 text-sm font-bold text-success-800">
                  <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> {updatedLabel}
                </span>
              )}
            </div>
            {latest ? (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2.5 rounded-[14px] bg-primary-50 p-3">
                  <Thermometer className="size-6 shrink-0 text-primary-700" aria-hidden strokeWidth={1.75} />
                  <div>
                    <p className="text-sm text-neutral-600">Nhiệt độ</p>
                    <p className="text-2xl font-extrabold tabular-nums">{latest.temperature}°C</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-[14px] bg-primary-50 p-3">
                  <Droplets className="size-6 shrink-0 text-primary-700" aria-hidden strokeWidth={1.75} />
                  <div>
                    <p className="text-sm text-neutral-600">Độ ẩm</p>
                    <p className="text-2xl font-extrabold tabular-nums">{latest.humidity}%</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-neutral-600">Chưa có số đo cho khu kho này.</p>
            )}
            {readings.length > 1 && (
              <div>
                <p className="mb-1.5 text-[15px] font-bold">Độ ẩm 7 ngày qua</p>
                <HumidityChart readings={readings} />
              </div>
            )}
            {zone && (
              <p className="text-sm text-neutral-600">
                {zone.name} {zone.has_ac ? "là kho máy lạnh chống ẩm" : "là kho kệ cao khô ráo"}, số đo do thủ kho nhập mỗi ngày.
              </p>
            )}
          </Card>

          <Card className="hidden flex-col gap-3.5 lg:flex">
            <CardTitle className="mb-0">Bảo hiểm & hợp đồng</CardTitle>
            <dl className="flex flex-col gap-2.5">
              <InfoRow label="Bảo hiểm">{boxes[0] ? `${formatVnd(boxes[0].insured_value)}/thùng` : "—"}</InfoRow>
              <InfoRow label="Hợp đồng">Ký {formatDate(order.created_at)}</InfoRow>
              <InfoRow label="Biên bản bàn giao">{signedAt ? `Đã ký ${formatDate(signedAt)}` : "Chưa ký"}</InfoRow>
            </dl>
            <Link href="/app/vi" className={buttonVariants({ variant: "ghost", className: "w-full" })}>
              Mở Ví & Hợp đồng <ArrowRight data-icon="inline-end" />
            </Link>
          </Card>
        </div>
      </div>
    </section>
  );
}

function BoxGrid({ boxes, thumbs, urls, origin }: { boxes: Box[]; thumbs: Map<string, string>; urls: Record<string, string>; origin: string }) {
  return (
    <ul className="grid grid-cols-1 gap-2.5 xl:grid-cols-2">
      {boxes.map((b) => {
        const url = thumbs.get(b.id) ? urls[thumbs.get(b.id)!] : undefined;
        return (
          <li key={b.id} className="min-w-0">
            <Link
              href={`/app/kho/${b.code}`}
              className="flex min-h-24 items-center gap-3 rounded-lg border border-neutral-200 bg-white py-2.5 pr-3 pl-2.5 text-foreground transition-colors hover:border-primary-300"
            >
              <BoxThumb url={url} alt={`Ảnh thùng ${b.label ?? b.code}`} />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="text-sm font-bold text-neutral-600">{b.code}</span>
                <span className="flex flex-wrap gap-1.5">
                  <Chip icon={b.kind === "furniture" ? Tag : Shirt}>{b.label ?? (b.kind === "furniture" ? "Nội thất" : "Thùng")}</Chip>
                  {b.fragile && <FragileChip />}
                </span>
                {b.items.length > 0 && <span className="truncate text-sm leading-snug text-neutral-600">{b.items.join(", ")}</span>}
                <span className="self-start">
                  <BoxStatusBadge status={b.status} className="px-3 py-1 text-sm" />
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-center gap-1">
                <QrSvg value={`${origin}/q/${b.code}`} size={44} />
                <ChevronRight className="size-5 text-neutral-600" aria-hidden />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
