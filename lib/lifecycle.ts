import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { addDays, daysBetween, todayVN } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import type { Order } from "@/lib/types";

type Admin = ReturnType<typeof createAdminClient>;

export async function notify(
  db: Admin,
  userId: string,
  n: { kind: string; title: string; body?: string; link?: string; image_path?: string | null },
) {
  await db.from("notifications").insert({ user_id: userId, ...n });
}

/**
 * Chạy khi khách mở "Kho của tôi" (thay cho cron trong prototype):
 * - Nhắc "sắp hết hạn" khi còn ≤ 3 ngày.
 * - Sinh viên quá hạn mà chưa đặt giao trả → tự động gia hạn theo tuần, tính theo đơn giá cũ, không phạt.
 */
export async function syncOrderLifecycle(order: Order) {
  if (order.status !== "stored" || !order.end_date) return;
  const db = createAdminClient();
  const today = todayVN();
  const left = daysBetween(today, order.end_date);

  if (order.segment === "student" && left < 0) {
    const { count } = await db
      .from("deliveries")
      .select("id", { count: "exact", head: true })
      .eq("order_id", order.id)
      .eq("kind", "return")
      .neq("status", "cancelled");
    if (!count) {
      const weeks = Math.ceil(-left / 7);
      const newEnd = addDays(order.end_date, weeks * 7);
      const perWeek = order.duration_unit === "week" ? order.storage_per_period : Math.round(order.storage_per_period / 4);
      const fee = perWeek * weeks;
      await db.from("orders").update({ end_date: newEnd }).eq("id", order.id);
      await db.from("schedule_changes").insert({
        order_id: order.id,
        customer_id: order.customer_id,
        kind: "extend",
        periods: weeks,
        old_date: order.end_date,
        new_date: newEnd,
        fee,
        auto: true,
      });
      await db.from("payments").insert({
        order_id: order.id,
        customer_id: order.customer_id,
        kind: "extension",
        label: `Tự động gia hạn ${weeks} tuần (đơn giá cũ, không phạt)`,
        amount: fee,
        due_date: today,
      });
      await notify(db, order.customer_id, {
        kind: "auto_extend",
        title: `Đã tự động gia hạn thêm ${weeks} tuần`,
        body: `Bạn chưa báo ngày nhận lại nên hệ thống gia hạn theo đơn giá cũ: ${formatVnd(fee)}. Có trọ mới thì đặt giao lại ngay trên App.`,
        link: "/app/kho",
      });
      return;
    }
  }

  if (left >= 0 && left <= 3) {
    const since = new Date(Date.now() - 3 * 86_400_000).toISOString();
    const { count } = await db
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", order.customer_id)
      .eq("kind", "expiry")
      .gte("created_at", since);
    if (!count) {
      await notify(db, order.customer_id, {
        kind: "expiry",
        title: left === 0 ? "Hôm nay là ngày hết hạn gửi" : `Còn ${left} ngày là hết hạn gửi`,
        body: "Gia hạn hay lấy hết? Gia hạn tính theo đơn giá cũ, không phạt. Đặt giao trả trước 24–48h.",
        link: "/app/kho?sheet=extend",
      });
    }
  }
}
