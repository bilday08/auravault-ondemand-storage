import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, BellRing, Check, CheckCircle2, ChevronRight, MapPinCheck, Play, Truck, Warehouse } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { DeliveryStatusBadge, OrderStatusBadge } from "@/components/app/ui";
import { BoxRow, DriverSelect, ZoneSelect } from "@/components/admin/admin-controls";
import { AdminTitle, Panel, planShort } from "@/components/admin/admin-ui";
import { completeDelivery, confirmOrderStored, markArrived, setClaimStatus, startDelivery } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { STORAGE_PLANS, UNIT_LABEL, type PlanCode } from "@/lib/pricing/config";
import { getBoxes, getDeliveries, getDrivers, getOrderByCode, getPayments, getPhotos, getZones } from "@/lib/queries";
import { signUrls } from "@/lib/storage";
import { DELIVERY_KIND_LABEL, type OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/admin/don/[code]">) {
  const { code } = await params;
  return { title: `Đơn ${code}` };
}

/** Luồng đơn trong design: Chờ lấy → Đang lấy → Đã nhập kho → Đang giao → Hoàn tất. */
const STEPS = ["Chờ lấy", "Đang lấy", "Đã nhập kho", "Đang giao", "Hoàn tất"];
const STEP_OF: Record<OrderStatus, number> = { pending_payment: 0, scheduled: 0, picking_up: 1, stored: 2, returning: 3, completed: 4, cancelled: -1 };

const shortDT = (iso: string) =>
  new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .format(new Date(iso))
    .replace(",", "");

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-base text-neutral-600">{label}</dt>
      <dd className="text-right text-base font-bold text-neutral-900">{children}</dd>
    </div>
  );
}

export default async function AdminOrderPage({ params }: PageProps<"/admin/don/[code]">) {
  const { code } = await params;
  const { supabase } = await requireAdmin();
  const order = await getOrderByCode(supabase, code);
  if (!order) notFound();
  const [boxes, deliveries, drivers, zones, payments, { data: claims }, { data: signatures }] = await Promise.all([
    getBoxes(supabase, [order.id]),
    getDeliveries(supabase, order.id),
    getDrivers(supabase),
    getZones(supabase),
    getPayments(supabase, [order.id]),
    supabase.from("claims").select("*").eq("order_id", order.id).order("created_at", { ascending: false }),
    supabase.from("handover_signatures").select("signer_name, signed_at, delivery_id").eq("order_id", order.id),
  ]);
  const photos = await getPhotos(supabase, boxes.map((b) => b.id));
  const urls = await signUrls("box-photos", photos.map((p) => p.storage_path));
  const plan = STORAGE_PLANS[order.plan_code as PlanCode];
  const driverById = new Map(drivers.map((d) => [d.id, d]));

  const awaitingStore = boxes.filter((b) => b.status === "picked_up").length;
  const canConfirmStore = awaitingStore > 0 || order.status === "picking_up";
  const complete = boxes.filter((b) => {
    const ps = photos.filter((p) => p.box_id === b.id);
    const has = (s: string) => ps.some((p) => p.stage === s);
    return has("packing") && has("shelf") && (b.kind === "furniture" || !!b.seal_no) && !!b.zone_id && !!b.shelf;
  }).length;

  const paid = payments.filter((p) => p.status === "paid");
  const paidSum = paid.reduce((s, p) => s + p.amount, 0);
  const lastPaid = paid.map((p) => p.paid_at).filter(Boolean).sort().at(-1);
  const pendingSum = payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);

  const openTrips = deliveries.filter((d) => d.status !== "done" && d.status !== "cancelled").sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date));
  const active = openTrips[0];
  const activeDriver = active?.driver_id ? driverById.get(active.driver_id) : undefined;

  // Nhật ký đơn: dựng từ dữ liệu có thật (đặt lịch, thanh toán, chuyến xe, chữ ký, nhập kho, khiếu nại).
  const log: { at: string; text: string }[] = [{ at: order.created_at, text: `Khách đặt lịch · ${planShort(order)} · ${order.transport === "express" ? "Xe riêng" : "Gom chuyến"}` }];
  for (const p of paid) if (p.paid_at) log.push({ at: p.paid_at, text: `Thanh toán ${p.label.toLowerCase()}: ${formatVnd(p.amount)}` });
  for (const d of deliveries) {
    const drv = d.driver_id ? driverById.get(d.driver_id) : undefined;
    const kind = DELIVERY_KIND_LABEL[d.kind].toLowerCase();
    if (d.started_at) log.push({ at: d.started_at, text: `${drv?.name ?? "Tài xế"} bắt đầu chuyến ${kind}, khách nhận link theo dõi` });
    if (d.arrived_at) log.push({ at: d.arrived_at, text: `${drv?.name ?? "Tài xế"} đã đến nơi (${kind})` });
    if (d.completed_at) log.push({ at: d.completed_at, text: `Hoàn tất chuyến ${kind} · ${d.box_ids.length} thùng` });
  }
  for (const s of (signatures ?? []) as { signer_name: string; signed_at: string; delivery_id: string | null }[]) {
    const d = deliveries.find((x) => x.id === s.delivery_id);
    log.push({ at: s.signed_at, text: `${s.signer_name} ký biên bản bàn giao${d ? ` ${d.box_ids.length} thùng` : ""}` });
  }
  const storedAt = boxes.map((b) => b.stored_at).filter(Boolean).sort().at(-1);
  if (storedAt) log.push({ at: storedAt, text: `Nhập kho ${boxes.filter((b) => b.stored_at).length} thùng, gửi thông báo kèm ảnh cho khách` });
  for (const c of claims ?? []) log.push({ at: c.created_at as string, text: `Khách gửi khiếu nại ${c.code as string}` });
  log.sort((a, b) => b.at.localeCompare(a.at));

  const step = STEP_OF[order.status];
  const nextHint: Partial<Record<OrderStatus, string>> = {
    pending_payment: "Chờ khách thanh toán lần 1",
    scheduled: "Bước tiếp: gán tài xế rồi bấm Xuất phát",
    picking_up: "Bước tiếp: tải ảnh, nhập seal & kệ → Xác nhận nhập kho",
    stored: "Đang lưu kho – chờ khách đặt giao",
    returning: "Bước tiếp: tài xế giao trả & khách ký nhận",
  };

  return (
    <div>
      <nav aria-label="Đường dẫn" className="mb-2 flex items-center gap-2 text-[15px] text-neutral-600">
        <Link href="/admin" className="font-bold text-primary-700 underline underline-offset-2">
          Danh sách đơn
        </Link>
        <ChevronRight aria-hidden className="size-4" />
        <span aria-current="page">{order.code}</span>
      </nav>
      <AdminTitle
        title={`Đơn ${order.code}`}
        subtitle={`${order.contact_name} · ${order.district} · ${planShort(order)} · ${order.transport === "express" ? "Xe riêng" : "Gom chuyến"}`}
        actions={<OrderStatusBadge status={order.status} />}
      />

      <div className="flex flex-col gap-5">
        {/* Trạng thái đơn */}
        <Panel
          title="Trạng thái đơn"
          aside={nextHint[order.status] && <p className="rounded-full bg-primary-50 px-3.5 py-2 text-[15px] font-bold text-primary-800">{nextHint[order.status]}</p>}
        >
          {step < 0 ? (
            <p className="font-bold text-neutral-600">Đơn đã huỷ.</p>
          ) : (
            <ol aria-label="Tiến trình đơn" className="flex flex-wrap gap-x-2.5 gap-y-3">
              {STEPS.map((label, i) => {
                const done = i < step;
                const current = i === step;
                return (
                  <li key={label} aria-current={current ? "step" : undefined} className="flex min-w-[150px] flex-1 items-center gap-2.5">
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full font-extrabold",
                        done || current ? "bg-primary-700 text-white" : "bg-neutral-200 text-neutral-600",
                      )}
                    >
                      {done ? <Check aria-hidden className="size-5" strokeWidth={3} /> : i + 1}
                      {done && <span className="sr-only">Đã xong: </span>}
                    </span>
                    <span className={cn("text-base whitespace-nowrap", current ? "font-extrabold text-neutral-900" : done ? "font-semibold text-neutral-900" : "font-semibold text-neutral-600")}>
                      {label}
                    </span>
                    {i < STEPS.length - 1 && <span aria-hidden className={cn("h-[3px] min-w-4 flex-1 rounded-full", done ? "bg-primary-700" : "bg-neutral-200")} />}
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>

        <div className="grid items-stretch gap-5 xl:grid-cols-[1.3fr_1fr_1fr]">
          {/* Thông tin đơn */}
          <Panel title="Thông tin đơn" className="flex flex-col">
            <dl className="flex flex-col gap-2.5">
              <Row label="Khách hàng">
                {order.contact_name} ·{" "}
                <a href={`tel:${order.contact_phone.replace(/\s/g, "")}`} className="text-primary-700 underline underline-offset-2">
                  {order.contact_phone}
                </a>
              </Row>
              <Row label="Địa chỉ">
                {order.address}, {order.district}
                {order.floors > 1 ? ` · tầng ${order.floors} không thang máy` : ""}
              </Row>
              <Row label="Gói">
                {plan?.name.replace(/^Gói /, "") ?? order.plan_code} × {order.quantity} · {order.duration_qty} {UNIT_LABEL[order.duration_unit]}
              </Row>
              <Row label="Dịch vụ">
                {order.packing === "full" ? "Đóng gói trọn gói" : "Tự đóng gói"} · {order.transport === "express" ? "Xe riêng" : "Gom chuyến"}
              </Row>
              <Row label="Lịch lấy">
                {formatDate(order.pickup_date)} · {order.pickup_slot}
              </Row>
              {order.start_date && (
                <Row label="Thời gian gửi">
                  {formatDate(order.start_date)} → {formatDate(order.end_date)}
                </Row>
              )}
              <Row label="Đã thanh toán">
                {formatVnd(paidSum)}
                {lastPaid ? ` · ${formatDate(lastPaid)}` : ""}
              </Row>
              {pendingSum > 0 && <Row label="Chờ thu">{formatVnd(pendingSum)}</Row>}
              {order.note && <Row label="Ghi chú khách">{order.note}</Row>}
            </dl>
            <div className="mt-4 flex flex-col gap-2 border-t border-neutral-200 pt-4">
              <label htmlFor={`zone-${order.id}-info`} className="text-base font-bold">
                Khu kho của đơn
              </label>
              <ZoneSelect orderId={order.id} zones={zones} current={order.zone_id} id={`zone-${order.id}-info`} />
            </div>
          </Panel>

          {/* Gán tài xế & xe + thao tác chuyến */}
          <Panel title="Gán tài xế & xe" className="flex flex-col">
            {active ? (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-primary-50 px-3.5 py-2.5">
                  <span className="text-[15px] font-bold text-primary-800">
                    {active.code} · {DELIVERY_KIND_LABEL[active.kind]} · {formatDate(active.scheduled_date)} {active.slot}
                  </span>
                  <DeliveryStatusBadge status={active.status} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor={`driver-${active.id}`} className="text-base font-bold">
                    Tài xế
                  </label>
                  <DriverSelect deliveryId={active.id} drivers={drivers} current={active.driver_id} />
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-base font-bold">Xe</span>
                  <p className="flex h-13 items-center rounded-md border-2 border-neutral-200 bg-neutral-100 px-4 text-[17px] text-neutral-900">
                    {activeDriver ? `${activeDriver.vehicle_plate} · ${activeDriver.vehicle_type}` : <span className="text-neutral-600">Theo tài xế được gán</span>}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {active.status === "scheduled" && (
                    <ActionButton action={startDelivery.bind(null, active.id)} disabled={order.status === "pending_payment" || !active.driver_id} className="flex-1">
                      <Play data-icon="inline-start" strokeWidth={1.75} /> Xuất phát
                    </ActionButton>
                  )}
                  {active.status === "en_route" && (
                    <ActionButton action={markArrived.bind(null, active.id)} className="flex-1">
                      <MapPinCheck data-icon="inline-start" strokeWidth={1.75} /> Đã đến nơi
                    </ActionButton>
                  )}
                  {(active.status === "en_route" || active.status === "arrived") && (
                    <ActionButton action={completeDelivery.bind(null, active.id)} variant="outline" confirmText="Hoàn tất chuyến khi khách chưa ký trên app?" className="flex-1">
                      Hoàn tất (không chữ ký)
                    </ActionButton>
                  )}
                </div>
                {order.status === "pending_payment" && <p className="text-[15px] font-semibold text-warning-800">Khách chưa thanh toán lần 1 — chưa thể xuất phát.</p>}
                {order.status !== "pending_payment" && active.status === "scheduled" && !active.driver_id && (
                  <p className="text-[15px] font-semibold text-warning-800">Chọn tài xế trước khi bấm Xuất phát.</p>
                )}
              </div>
            ) : (
              <p className="flex items-center gap-2 text-base text-neutral-600">
                <Truck aria-hidden className="size-5 text-primary-700" strokeWidth={1.75} /> Không có chuyến đang chờ hoặc đang chạy.
              </p>
            )}
            {deliveries.length > (active ? 1 : 0) && (
              <div className="mt-4 border-t border-neutral-200 pt-3">
                <h3 className="mb-1 text-[15px] font-extrabold text-neutral-600">Các chuyến của đơn</h3>
                <ul>
                  {deliveries
                    .filter((d) => d.id !== active?.id)
                    .map((d) => (
                      <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 py-2 text-[15px] first:border-0">
                        <span>
                          <span className="font-bold">{d.code}</span> · {DELIVERY_KIND_LABEL[d.kind]} · {formatDate(d.scheduled_date)} · {d.box_ids.length} thùng · {formatVnd(d.fee)}
                        </span>
                        <DeliveryStatusBadge status={d.status} />
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </Panel>

          {/* Nhật ký đơn */}
          <Panel title="Nhật ký đơn">
            <ol className="max-h-[420px] overflow-y-auto">
              {log.slice(0, 12).map((e, i) => (
                <li key={i} className="flex gap-2.5 border-t border-neutral-200 py-2.5 text-[15px]">
                  <span className="font-extrabold whitespace-nowrap text-neutral-600">{shortDT(e.at)}</span>
                  <span>{e.text}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        {/* Thùng của đơn */}
        <Panel
          title={`${boxes.length} thùng của đơn`}
          aside={
            boxes.length > 0 &&
            (complete === boxes.length ? (
              <span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-success-800">
                <CheckCircle2 aria-hidden className="size-[18px]" strokeWidth={2} /> {complete}/{boxes.length} thùng đủ ảnh, seal và vị trí kệ
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-warning-800">
                <AlertTriangle aria-hidden className="size-[18px]" strokeWidth={2} /> {complete}/{boxes.length} thùng đủ ảnh, seal và vị trí kệ
              </span>
            ))
          }
        >
          <p className="-mt-2 mb-3 text-[15px] text-neutral-600">Bấm ô “Nhà”/“Kệ” để chụp ảnh từng công đoạn; danh sách đồ, seal, khu & kệ tự lưu khi rời ô.</p>
          <div className="overflow-x-auto rounded-[14px] border border-neutral-200">
            <table className="w-full min-w-[960px] border-collapse">
              <thead>
                <tr className="bg-primary-50">
                  {["Thùng", "Ảnh (nhà · kệ)", "Danh sách đồ", "Số seal", "Khu · kệ", "Kiểm tra"].map((h) => (
                    <th key={h} scope="col" className="px-3 py-3.5 text-left text-sm font-extrabold tracking-[0.02em] whitespace-nowrap text-primary-800">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {boxes.map((b) => (
                  <BoxRow
                    key={`${b.id}-${b.zone_id ?? ""}`}
                    box={b}
                    zones={zones}
                    photos={photos.filter((p) => p.box_id === b.id).map((p) => ({ id: p.id, stage: p.stage, url: urls[p.storage_path] }))}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {canConfirmStore && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border-2 border-accent-300 bg-accent-50 p-4">
              <span className="flex items-center gap-2.5 text-base font-semibold">
                <BellRing aria-hidden className="size-[22px] shrink-0 text-accent-800" strokeWidth={1.75} />
                Khách sẽ nhận thông báo “Đã nhập kho” kèm ảnh của cả {awaitingStore || boxes.length} thùng.
              </span>
              <ActionButton action={confirmOrderStored.bind(null, order.id)} variant="cta" size="lg">
                <Warehouse data-icon="inline-start" strokeWidth={1.75} /> Xác nhận nhập kho
              </ActionButton>
            </div>
          )}
        </Panel>

        {claims && claims.length > 0 && (
          <Panel title="Khiếu nại / yêu cầu bồi thường">
            <ul>
              {claims.map((c) => (
                <li key={c.id as string} className="flex flex-col gap-3 border-t border-neutral-200 py-3 first:border-0 first:pt-0 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-extrabold">
                      {c.code as string} ·{" "}
                      <span className="font-bold text-neutral-600">
                        {({ open: "Mới gửi", reviewing: "Đang xử lý", resolved: "Đã giải quyết" } as Record<string, string>)[c.status as string] ?? (c.status as string)}
                      </span>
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
          </Panel>
        )}
      </div>
    </div>
  );
}
