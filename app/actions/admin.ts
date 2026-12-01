"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { notify } from "@/lib/lifecycle";
import { confirmStored, finalizeDelivery } from "@/lib/ops";
import type { Delivery, Driver, Order } from "@/lib/types";
import type { ActionResult } from "./customer";

const fail = (error: string): ActionResult => ({ ok: false, error });

async function getDelivery(id: string) {
  const db = createAdminClient();
  const { data } = await db.from("deliveries").select("*").eq("id", id).single<Delivery>();
  return { db, d: data };
}

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/app", "layout");
}

export async function assignDriver(deliveryId: string, driverId: string): Promise<ActionResult> {
  await requireAdmin();
  const { db, d } = await getDelivery(deliveryId);
  if (!d) return fail("Không tìm thấy chuyến.");
  const { data: driver } = await db.from("drivers").select("*").eq("id", driverId).single<Driver>();
  if (!driver) return fail("Không tìm thấy tài xế.");
  await db.from("deliveries").update({ driver_id: driverId }).eq("id", d.id);
  await notify(db, d.customer_id, {
    kind: "driver_assigned",
    title: "Nhắc lịch: nhân viên đã được phân công",
    body: `${driver.name} · ${driver.vehicle_type} ${driver.vehicle_plate} sẽ đến ${d.slot}. Bạn có thể theo dõi xe khi tài xế xuất phát.`,
  });
  refresh();
  return { ok: true, message: `Đã gán ${driver.name}` };
}

export async function startDelivery(deliveryId: string): Promise<ActionResult> {
  await requireAdmin();
  const { db, d } = await getDelivery(deliveryId);
  if (!d) return fail("Không tìm thấy chuyến.");
  if (!d.driver_id) return fail("Gán tài xế trước khi xuất phát.");
  if (d.status !== "scheduled") return fail("Chuyến đã bắt đầu.");
  await db.from("deliveries").update({ status: "en_route", started_at: new Date().toISOString() }).eq("id", d.id);
  const { data: order } = await db.from("orders").select("code").eq("id", d.order_id).single();
  if (d.kind === "pickup") {
    await db.from("orders").update({ status: "picking_up" }).eq("id", d.order_id);
  } else {
    await db.from("boxes").update({ status: "out_for_delivery" }).in("id", d.box_ids);
    await db.from("box_events").insert(d.box_ids.map((box_id) => ({ box_id, status: "out_for_delivery", note: "Xuất kho, đang giao" })));
    if (d.kind === "return") await db.from("orders").update({ status: "returning" }).eq("id", d.order_id);
  }
  await notify(db, d.customer_id, {
    kind: "en_route",
    title: d.kind === "pickup" ? "Nhân viên đang đến lấy đồ" : "Thùng của bạn đang được giao",
    body: "Theo dõi vị trí xe và thông tin nhân viên ngay trên App.",
    link: `/app/don/${order?.code}/theo-doi?d=${d.id}`,
  });
  refresh();
  return { ok: true, message: "Tài xế đã xuất phát" };
}

export async function markArrived(deliveryId: string): Promise<ActionResult> {
  await requireAdmin();
  const { db, d } = await getDelivery(deliveryId);
  if (!d || d.status !== "en_route") return fail("Chuyến chưa ở trạng thái đang đến.");
  await db.from("deliveries").update({ status: "arrived", arrived_at: new Date().toISOString() }).eq("id", d.id);
  const { data: order } = await db.from("orders").select("code").eq("id", d.order_id).single();
  await notify(db, d.customer_id, {
    kind: "arrived",
    title: d.kind === "pickup" ? "Nhân viên đã đến — đóng gói & ký bàn giao" : "Nhân viên đã đến — kiểm tra seal & ký nhận",
    body: d.kind === "pickup" ? "Sau khi đóng gói, dán seal + QR, vui lòng ký biên bản bàn giao trên điện thoại." : "Quét QR trên thùng để đối chiếu ảnh, rồi ký nhận.",
    link: `/app/don/${order?.code}/ban-giao?d=${d.id}`,
  });
  refresh();
  return { ok: true, message: "Đã báo khách: nhân viên đã đến" };
}

export async function completeDelivery(deliveryId: string): Promise<ActionResult> {
  await requireAdmin();
  const { db, d } = await getDelivery(deliveryId);
  if (!d) return fail("Không tìm thấy chuyến.");
  if (d.status === "done") return { ok: true };
  await finalizeDelivery(db, d);
  refresh();
  return { ok: true, message: "Đã hoàn tất chuyến" };
}

const boxSchema = z.object({
  label: z.string().trim().min(1).max(60),
  items: z.string().max(500),
  seal_no: z.string().trim().max(40),
  shelf: z.string().trim().max(20),
  zone_id: z.string().optional(),
  fragile: z.boolean(),
});

/** Chỉ cập nhật các trường được gửi lên — tránh ghi đè giá trị cũ (vd. khu kho vừa gán cho cả đơn). */
export async function updateBox(boxId: string, payload: Partial<z.input<typeof boxSchema>>): Promise<ActionResult> {
  await requireAdmin();
  const parsed = boxSchema.partial().safeParse(payload);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const v = parsed.data;
  const patch: Record<string, unknown> = {};
  if (v.label !== undefined) patch.label = v.label;
  if (v.items !== undefined) patch.items = v.items.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
  if (v.seal_no !== undefined) patch.seal_no = v.seal_no || null;
  if (v.shelf !== undefined) patch.shelf = v.shelf || null;
  if (v.zone_id !== undefined) patch.zone_id = v.zone_id || null;
  if (v.fragile !== undefined) patch.fragile = v.fragile;
  if (!Object.keys(patch).length) return { ok: true };
  const db = createAdminClient();
  const { error } = await db.from("boxes").update(patch).eq("id", boxId);
  if (error) return fail("Không lưu được thông tin thùng");
  refresh();
  return { ok: true, message: "Đã lưu thông tin thùng" };
}

export async function createBoxPhotoTarget(boxId: string, stage: "packing" | "shelf" | "delivery") {
  await requireAdmin();
  const db = createAdminClient();
  const { data: box } = await db.from("boxes").select("id, order_id").eq("id", boxId).single();
  if (!box) return { ok: false as const, error: "Không tìm thấy thùng." };
  const path = `${box.order_id}/${box.id}/${stage}-${Date.now()}.jpg`;
  const { data, error } = await db.storage.from("box-photos").createSignedUploadUrl(path);
  if (error || !data) return { ok: false as const, error: "Không tạo được liên kết tải ảnh." };
  return { ok: true as const, bucket: "box-photos", path, token: data.token };
}

export async function addBoxPhoto(boxId: string, stage: "packing" | "shelf" | "delivery", path: string): Promise<ActionResult> {
  await requireAdmin();
  const db = createAdminClient();
  const { data: box } = await db.from("boxes").select("id, order_id").eq("id", boxId).single();
  if (!box || !path.startsWith(`${box.order_id}/${box.id}/`)) return fail("Ảnh không hợp lệ.");
  await db.from("box_photos").insert({ box_id: boxId, stage, storage_path: path });
  refresh();
  return { ok: true, message: "Đã thêm ảnh" };
}

export async function confirmOrderStored(orderId: string): Promise<ActionResult> {
  await requireAdmin();
  const db = createAdminClient();
  const { data: order } = await db.from("orders").select("*").eq("id", orderId).single<Order>();
  if (!order) return fail("Không tìm thấy đơn.");
  const n = await confirmStored(db, order);
  if (!n) return fail("Không có thùng nào chờ nhập kho.");
  refresh();
  return { ok: true, message: `Đã nhập kho ${n} thùng và gửi thông báo kèm ảnh cho khách` };
}

export async function setOrderZone(orderId: string, zoneId: string): Promise<ActionResult> {
  await requireAdmin();
  const db = createAdminClient();
  await db.from("orders").update({ zone_id: zoneId }).eq("id", orderId);
  await db.from("boxes").update({ zone_id: zoneId }).eq("order_id", orderId).is("zone_id", null);
  refresh();
  return { ok: true, message: "Đã gán khu kho" };
}

export async function addEnvReading(zoneId: string, temperature: number, humidity: number): Promise<ActionResult> {
  await requireAdmin();
  if (!(temperature > 0 && temperature < 50) || !(humidity > 0 && humidity <= 100)) return fail("Số đo không hợp lệ.");
  await createAdminClient().from("env_readings").insert({ zone_id: zoneId, temperature, humidity });
  refresh();
  return { ok: true, message: "Đã ghi số đo" };
}

export async function broadcastSeasonReminder(): Promise<ActionResult> {
  await requireAdmin();
  const db = createAdminClient();
  const { data: orders } = await db.from("orders").select("customer_id").eq("status", "stored");
  const users = [...new Set((orders ?? []).map((o) => o.customer_id as string))];
  if (!users.length) return fail("Chưa có khách nào đang gửi đồ.");
  await db.from("notifications").insert(
    users.map((user_id) => ({
      user_id,
      kind: "season",
      title: "Sắp Tết – đặt lịch nhận đồ sớm",
      body: "Mùa cao điểm sắp đến. Đặt lịch giao lại trước để nhận đồ đúng ngày bạn cần — Aura Vault chuẩn bị sẵn.",
      link: "/app/kho",
    })),
  );
  return { ok: true, message: `Đã gửi nhắc mùa cao điểm cho ${users.length} khách` };
}

export async function setClaimStatus(claimId: string, status: "open" | "reviewing" | "resolved"): Promise<ActionResult> {
  await requireAdmin();
  await createAdminClient().from("claims").update({ status }).eq("id", claimId);
  refresh();
  return { ok: true };
}
