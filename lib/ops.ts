import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { notify } from "@/lib/lifecycle";
import { addDays, todayVN } from "@/lib/dates";
import type { Box, Delivery, Order } from "@/lib/types";

type Admin = ReturnType<typeof createAdminClient>;

async function boxEvents(db: Admin, boxIds: string[], status: Box["status"], note: string) {
  if (!boxIds.length) return;
  await db.from("box_events").insert(boxIds.map((box_id) => ({ box_id, status, note })));
}

/** Hoàn tất một chuyến (sau khi khách ký hoặc nhân viên xác nhận). */
export async function finalizeDelivery(db: Admin, delivery: Delivery) {
  const now = new Date().toISOString();
  await db.from("deliveries").update({ status: "done", completed_at: now, arrived_at: delivery.arrived_at ?? now }).eq("id", delivery.id);

  if (delivery.kind === "pickup") {
    await db.from("boxes").update({ status: "picked_up" }).in("id", delivery.box_ids);
    await boxEvents(db, delivery.box_ids, "picked_up", "Đã đóng gói, dán seal + QR, khách ký bàn giao");
    await db.from("orders").update({ status: "picking_up" }).eq("id", delivery.order_id);
    await notify(db, delivery.customer_id, {
      kind: "picked_up",
      title: `Đã nhận ${delivery.box_ids.length} thùng — đang chuyển về kho`,
      body: "Biên bản bàn giao đã lưu trong mục Ví & Hợp đồng. Bạn sẽ nhận ảnh từng thùng khi nhập kho.",
      link: "/app/vi",
    });
    return;
  }

  await db.from("boxes").update({ status: "returned" }).in("id", delivery.box_ids);
  await boxEvents(db, delivery.box_ids, "returned", "Đã giao trả cho khách");
  if (delivery.kind === "return") {
    await db.from("orders").update({ status: "completed" }).eq("id", delivery.order_id);
  }
  await notify(db, delivery.customer_id, {
    kind: "delivered",
    title: `Đã giao ${delivery.box_ids.length} thùng`,
    body: "Quét mã QR trên thùng để kiểm tra, rồi cho Aura Vault xin đánh giá nhé.",
    link: `/app/danh-gia?d=${delivery.id}`,
  });
}

/** Nhập kho: thùng đã lấy → đã nhập kho, bắt đầu tính hạn gửi, gửi thông báo kèm ảnh. */
export async function confirmStored(db: Admin, order: Order) {
  const { data: boxes } = await db
    .from("boxes")
    .select("id")
    .eq("order_id", order.id)
    .in("status", ["picked_up", "awaiting_pickup"]);
  const ids = (boxes ?? []).map((b) => b.id as string);
  if (!ids.length) return 0;

  const now = new Date().toISOString();
  await db.from("boxes").update({ status: "stored", stored_at: now }).in("id", ids);
  await boxEvents(db, ids, "stored", "Nhập kho, chụp ảnh trên kệ");

  const start = order.start_date ?? todayVN();
  const days = (order.duration_unit === "week" ? 7 : 30) * order.duration_qty;
  await db
    .from("orders")
    .update({ status: "stored", start_date: start, end_date: order.end_date ?? addDays(start, days) })
    .eq("id", order.id);

  const { data: photo } = await db
    .from("box_photos")
    .select("storage_path, stage")
    .in("box_id", ids)
    .order("stage", { ascending: false })
    .limit(1)
    .maybeSingle();

  await notify(db, order.customer_id, {
    kind: "stored",
    title: `Đã nhập kho ${ids.length} thùng`,
    body: "Xem ảnh từng thùng, danh sách đồ và độ ẩm khu kho trong Kho của tôi.",
    link: "/app/kho",
    image_path: photo?.storage_path ?? null,
  });
  return ids.length;
}
