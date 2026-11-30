"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { computeQuote, quotePartialReturn, quoteExtension, type QuoteInput } from "@/lib/pricing/engine";
import { STORAGE_PLANS, type PlanCode } from "@/lib/pricing/config";
import { formatVnd } from "@/lib/pricing/format";
import { addDays, daysBetween, formatDate, todayVN } from "@/lib/dates";
import { notify } from "@/lib/lifecycle";
import { finalizeDelivery } from "@/lib/ops";
import { uploadDataUrl } from "@/lib/storage";
import type { Box, Delivery, Order } from "@/lib/types";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

const fail = (error: string): ActionResult => ({ ok: false, error });

async function ownedOrder(orderId: string, userId: string) {
  const db = createAdminClient();
  const { data } = await db.from("orders").select("*").eq("id", orderId).eq("customer_id", userId).single<Order>();
  return { db, order: data };
}

// ============ ĐẶT DỊCH VỤ ============

const quoteSchema = z.object({
  segment: z.enum(["student", "renovation"]),
  plan: z.enum(["S", "M", "COMBO_SV", "RENO_APT", "RENO_HOUSE"]),
  quantity: z.number().int().min(1).max(200),
  durationUnit: z.enum(["week", "month"]),
  durationQty: z.number().int().min(1).max(52),
  packing: z.enum(["full", "self"]),
  mediumFurniture: z.number().int().min(0).max(50).optional(),
  largeFurniture: z.number().int().min(0).max(50).optional(),
  floors: z.number().int().min(1).max(40).optional(),
  transport: z.enum(["pooled", "express"]),
  groupBooking: z.boolean().optional(),
  renovationPayment: z.enum(["first_period", "deposit30"]).optional(),
});

const bookingSchema = z.object({
  quote: quoteSchema,
  contactName: z.string().trim().min(2, "Vui lòng nhập tên người liên hệ"),
  contactPhone: z.string().trim().regex(/^[0-9 +.]{9,15}$/, "Số điện thoại không hợp lệ"),
  address: z.string().trim().min(6, "Vui lòng nhập địa chỉ lấy đồ"),
  district: z.string().trim().min(2, "Chọn quận/huyện"),
  pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Chọn ngày lấy đồ"),
  pickupSlot: z.string().trim().min(3, "Chọn khung giờ"),
  note: z.string().trim().max(500).optional(),
  agree: z.literal(true, { error: "Vui lòng đồng ý điều khoản & chính sách bảo hiểm" }),
});

export type BookingPayload = z.input<typeof bookingSchema>;

export async function createOrder(payload: BookingPayload): Promise<ActionResult> {
  const { user, profile } = await requireUser("/app/dat-lich");
  const parsed = bookingSchema.safeParse(payload);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const b = parsed.data;

  const minDate = todayVN(b.quote.transport === "express" ? 0 : 1);
  if (b.pickupDate < minDate) {
    return fail(b.quote.transport === "express" ? "Ngày lấy không hợp lệ." : "Gom chuyến cần đặt trước ít nhất 1 ngày (chờ 24–48h).");
  }
  if (b.pickupDate > todayVN(60)) return fail("Chỉ đặt lịch trong vòng 60 ngày tới.");

  // Luôn tính lại giá ở server.
  const quote = computeQuote({ ...(b.quote as QuoteInput), studentVerified: profile.student_verified });
  const input = quote.input;
  const plan = STORAGE_PLANS[input.plan as PlanCode];
  if (!plan.segments.includes(input.segment)) return fail("Gói không phù hợp nhu cầu đã chọn.");

  const db = createAdminClient();
  const { data: order, error } = await db
    .from("orders")
    .insert({
      customer_id: user.id,
      segment: input.segment,
      plan_code: input.plan,
      quantity: input.quantity,
      box_count: quote.boxCount,
      duration_unit: input.durationUnit,
      duration_qty: input.durationQty,
      packing: input.packing,
      transport: input.transport,
      floors: input.floors,
      medium_furniture: input.mediumFurniture,
      large_furniture: input.largeFurniture,
      group_booking: input.groupBooking,
      renovation_payment: input.segment === "renovation" ? input.renovationPayment : null,
      contact_name: b.contactName,
      contact_phone: b.contactPhone,
      address: b.address,
      district: b.district,
      note: b.note || null,
      pickup_date: b.pickupDate,
      pickup_slot: b.pickupSlot,
      quote,
      total: quote.total,
      due_now: quote.dueNow,
      due_later: quote.dueLater,
      storage_per_period: quote.storagePerPeriod,
      refundable_deposit: quote.refundableDeposit,
    })
    .select("id, code")
    .single();
  if (error || !order) return fail("Không tạo được đơn, vui lòng thử lại.");

  const size = input.plan === "S" ? "S" : "M";
  const boxes = Array.from({ length: quote.boxCount }, (_, i) => ({
    order_id: order.id,
    customer_id: user.id,
    kind: "box",
    size,
    label: `Thùng ${i + 1}`,
    insured_value: 2_000_000,
  }));
  const furniture = [
    ...Array.from({ length: input.mediumFurniture }, (_, i) => ({ label: `Nội thất vừa ${i + 1}`, size: "Nội thất vừa" })),
    ...Array.from({ length: input.largeFurniture }, (_, i) => ({ label: `Nội thất lớn ${i + 1}`, size: "Nội thất lớn" })),
  ].map((f) => ({ ...f, order_id: order.id, customer_id: user.id, kind: "furniture", insured_value: 0 }));
  const { data: boxRows } = await db.from("boxes").insert([...boxes, ...furniture]).select("id");
  const boxIds = (boxRows ?? []).map((r) => r.id as string);
  await db.from("box_events").insert(boxIds.map((box_id) => ({ box_id, status: "awaiting_pickup", note: "Đã đặt lịch lấy đồ" })));

  const payments: Record<string, unknown>[] = [
    {
      order_id: order.id,
      customer_id: user.id,
      kind: "upfront",
      label: input.renovationPayment === "deposit30" && input.segment === "renovation" ? "Đặt cọc 30% giá trị gói" : "Thanh toán lần 1",
      amount: quote.dueNow,
      due_date: todayVN(),
    },
  ];
  if (quote.refundableDeposit > 0) {
    payments.push({
      order_id: order.id,
      customer_id: user.id,
      kind: "deposit",
      label: "Tiền cọc (hoàn lại khi kết thúc)",
      amount: quote.refundableDeposit,
      due_date: todayVN(),
    });
  }
  await db.from("payments").insert(payments);

  await db.from("deliveries").insert({
    order_id: order.id,
    customer_id: user.id,
    kind: "pickup",
    box_ids: boxIds,
    mode: input.transport,
    scheduled_date: b.pickupDate,
    slot: b.pickupSlot,
    address: b.address,
    district: b.district,
    fee: quote.transportOut,
  });

  await notify(db, user.id, {
    kind: "order_created",
    title: `Đã tạo đơn ${order.code}`,
    body: `Thanh toán ${formatVnd(quote.dueNow)} để xác nhận lịch lấy đồ ngày ${formatDate(b.pickupDate)}.`,
    link: `/app/don/${order.code}/thanh-toan`,
  });

  redirect(`/app/don/${order.code}/thanh-toan`);
}

// ============ THANH TOÁN (mô phỏng) ============

export async function confirmUpfrontPayment(orderId: string): Promise<ActionResult> {
  const { user } = await requireUser();
  const { db, order } = await ownedOrder(orderId, user.id);
  if (!order) return fail("Không tìm thấy đơn.");
  if (order.status !== "pending_payment") return { ok: true };

  const now = new Date().toISOString();
  await db
    .from("payments")
    .update({ status: "paid", paid_at: now, method: "QR chuyển khoản (mô phỏng)" })
    .eq("order_id", order.id)
    .in("kind", ["upfront", "deposit"])
    .eq("status", "pending");

  const transportBack = order.quote.transportBack;
  const storageLater = order.due_later - transportBack;
  const periodDays = order.duration_unit === "week" ? 7 : 30;
  const later: Record<string, unknown>[] = [];
  if (storageLater > 0) {
    later.push({
      order_id: order.id,
      customer_id: user.id,
      kind: "storage",
      label: order.duration_qty > 1 ? `Phí lưu kho các kỳ tiếp theo (${order.duration_qty - 1} ${order.duration_unit === "week" ? "tuần" : "tháng"})` : "Phần còn lại của gói",
      amount: storageLater,
      due_date: addDays(order.pickup_date, periodDays),
    });
  }
  if (transportBack > 0) {
    later.push({
      order_id: order.id,
      customer_id: user.id,
      kind: "final",
      label: "Phí vận chuyển chiều về (trả sau khi nghiệm thu)",
      amount: transportBack,
      due_date: addDays(order.pickup_date, periodDays * order.duration_qty),
    });
  }
  if (later.length) await db.from("payments").insert(later);

  await db.from("orders").update({ status: "scheduled" }).eq("id", order.id);
  await notify(db, user.id, {
    kind: "pickup_scheduled",
    title: "Đã xác nhận thanh toán — lịch lấy đồ đã chốt",
    body: `Nhân viên sẽ đến ${order.address}, ${order.district} ngày ${formatDate(order.pickup_date)} (${order.pickup_slot}). Chúng tôi sẽ nhắc trước giờ hẹn.`,
    link: `/app/don/${order.code}`,
  });
  revalidatePath("/app", "layout");
  return { ok: true };
}

export async function payPayment(paymentId: string): Promise<ActionResult> {
  const { user } = await requireUser();
  const db = createAdminClient();
  const { error } = await db
    .from("payments")
    .update({ status: "paid", paid_at: new Date().toISOString(), method: "Ví điện tử (mô phỏng)" })
    .eq("id", paymentId)
    .eq("customer_id", user.id)
    .eq("status", "pending");
  if (error) return fail("Không thanh toán được.");
  revalidatePath("/app/vi");
  return { ok: true, message: "Đã thanh toán" };
}

export async function requestInvoice(paymentId: string): Promise<ActionResult> {
  const { user } = await requireUser();
  const db = createAdminClient();
  await db.from("payments").update({ invoice_requested: true }).eq("id", paymentId).eq("customer_id", user.id);
  revalidatePath("/app/vi");
  return { ok: true, message: "Đã gửi yêu cầu xuất hóa đơn — hóa đơn điện tử sẽ gửi qua email." };
}

// ============ GIA HẠN / DỜI LỊCH ============

export async function extendOrder(orderId: string, periods: number): Promise<ActionResult> {
  const { user } = await requireUser();
  if (!Number.isInteger(periods) || periods < 1 || periods > 12) return fail("Số kỳ gia hạn không hợp lệ.");
  const { db, order } = await ownedOrder(orderId, user.id);
  if (!order) return fail("Không tìm thấy đơn.");
  if (!["scheduled", "picking_up", "stored"].includes(order.status)) return fail("Đơn này không thể gia hạn.");

  const unitDays = order.duration_unit === "week" ? 7 : 30;
  const fee = quoteExtension(order.storage_per_period, periods);
  const oldEnd = order.end_date;
  const newEnd = oldEnd ? addDays(oldEnd, unitDays * periods) : null;
  await db
    .from("orders")
    .update({ end_date: newEnd, duration_qty: order.duration_qty + periods })
    .eq("id", order.id);
  await db.from("schedule_changes").insert({
    order_id: order.id,
    customer_id: user.id,
    kind: "extend",
    periods,
    old_date: oldEnd,
    new_date: newEnd,
    fee,
  });
  const unit = order.duration_unit === "week" ? "tuần" : "tháng";
  await db.from("payments").insert({
    order_id: order.id,
    customer_id: user.id,
    kind: "extension",
    label: `Gia hạn ${periods} ${unit} (đơn giá cũ, không phạt)`,
    amount: fee,
    due_date: oldEnd ?? todayVN(),
  });
  await notify(db, user.id, {
    kind: "extended",
    title: `Đã gia hạn thêm ${periods} ${unit}`,
    body: `${newEnd ? `Hạn gửi mới: ${formatDate(newEnd)}. ` : ""}Phí gia hạn ${formatVnd(fee)} theo đơn giá ban đầu.`,
    link: "/app/vi",
  });
  revalidatePath("/app", "layout");
  return { ok: true, message: `Đã gia hạn thêm ${periods} ${unit}${newEnd ? ` — hạn mới ${formatDate(newEnd)}` : ""}` };
}

export async function rescheduleDelivery(deliveryId: string, newDate: string, slot: string): Promise<ActionResult> {
  const { user } = await requireUser();
  const db = createAdminClient();
  const { data: d } = await db.from("deliveries").select("*").eq("id", deliveryId).eq("customer_id", user.id).single<Delivery>();
  if (!d || d.status !== "scheduled") return fail("Chỉ dời được lịch chưa bắt đầu.");
  if (daysBetween(todayVN(), d.scheduled_date) < 1) {
    return fail("Lịch hẹn còn dưới 24h — vui lòng gọi hotline/Zalo để được hỗ trợ dời lịch.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) || newDate < todayVN(1)) return fail("Ngày mới phải từ ngày mai trở đi.");

  const { data: order } = await db.from("orders").select("*").eq("id", d.order_id).single<Order>();
  await db.from("deliveries").update({ scheduled_date: newDate, slot }).eq("id", d.id);
  await db.from("schedule_changes").insert({
    order_id: d.order_id,
    customer_id: user.id,
    kind: "reschedule_return",
    old_date: d.scheduled_date,
    new_date: newDate,
    fee: 0,
  });

  // Lùi ngày trả quá hạn gửi → tính tiếp theo đơn giá cũ (không phạt).
  let extra = "";
  if (order?.end_date && d.kind !== "pickup" && newDate > order.end_date) {
    const unitDays = order.duration_unit === "week" ? 7 : 30;
    const periods = Math.ceil(daysBetween(order.end_date, newDate) / unitDays);
    const fee = quoteExtension(order.storage_per_period, periods);
    const newEnd = addDays(order.end_date, periods * unitDays);
    await db.from("orders").update({ end_date: newEnd, duration_qty: order.duration_qty + periods }).eq("id", order.id);
    await db.from("payments").insert({
      order_id: order.id,
      customer_id: user.id,
      kind: "extension",
      label: `Lùi ngày trả — tính thêm ${periods} ${order.duration_unit === "week" ? "tuần" : "tháng"} theo đơn giá cũ`,
      amount: fee,
      due_date: order.end_date,
    });
    extra = ` Phí lưu kho thêm ${formatVnd(fee)} theo đơn giá cũ.`;
  }
  await notify(db, user.id, {
    kind: "rescheduled",
    title: "Đã dời lịch — không phạt",
    body: `Lịch mới: ${formatDate(newDate)} (${slot}).${extra}`,
    link: "/app/kho",
  });
  revalidatePath("/app", "layout");
  return { ok: true, message: `Đã dời lịch sang ${formatDate(newDate)}.${extra}` };
}

// ============ RÚT ĐỒ LẺ / GIAO TRẢ ============

const returnSchema = z.object({
  orderId: z.uuid(),
  boxIds: z.array(z.uuid()).min(1, "Chọn ít nhất 1 thùng"),
  full: z.boolean(),
  mode: z.enum(["standard", "express"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slot: z.string().min(3),
  address: z.string().trim().min(6, "Nhập địa chỉ nhận"),
  district: z.string().trim().min(2, "Chọn quận/huyện"),
});

export async function requestReturn(payload: z.input<typeof returnSchema>): Promise<ActionResult> {
  const { user } = await requireUser();
  const parsed = returnSchema.safeParse(payload);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const r = parsed.data;
  const { db, order } = await ownedOrder(r.orderId, user.id);
  if (!order || order.status !== "stored") return fail("Đơn chưa ở trạng thái lưu kho.");

  const { data: boxes } = await db
    .from("boxes")
    .select("id, status")
    .eq("order_id", order.id)
    .eq("status", "stored")
    .returns<Pick<Box, "id" | "status">[]>();
  const stored = new Set((boxes ?? []).map((b) => b.id));
  const ids = r.full ? [...stored] : r.boxIds.filter((id) => stored.has(id));
  if (!ids.length) return fail("Không còn thùng nào trong kho để giao.");

  if (r.full) {
    if (r.date < todayVN(1)) return fail("Giao trả toàn bộ cần đặt trước 24–48h.");
  } else if (r.date < todayVN(r.mode === "express" ? 0 : 0) || r.date > todayVN(30)) {
    return fail("Ngày giao không hợp lệ.");
  }

  const fee = r.full ? order.quote.transportBack : quotePartialReturn({ boxes: ids.length, mode: r.mode, floors: order.floors }).total;
  const { data: delivery } = await db
    .from("deliveries")
    .insert({
      order_id: order.id,
      customer_id: user.id,
      kind: r.full ? "return" : "partial_return",
      box_ids: ids,
      mode: r.full ? order.transport : r.mode,
      scheduled_date: r.date,
      slot: r.slot,
      address: r.address,
      district: r.district,
      fee,
    })
    .select("id, code")
    .single();

  if (!r.full) {
    await db.from("payments").insert({
      order_id: order.id,
      customer_id: user.id,
      kind: "partial_return",
      label: `Rút đồ lẻ ${ids.length} thùng (${r.mode === "express" ? "hỏa tốc" : "giao trong 24h"})`,
      amount: fee,
      due_date: r.date,
    });
  }
  await notify(db, user.id, {
    kind: "return_requested",
    title: r.full ? "Đã nhận lịch giao trả toàn bộ" : `Đã nhận yêu cầu rút ${ids.length} thùng`,
    body: `Giao đến ${r.address}, ${r.district} ngày ${formatDate(r.date)} (${r.slot}). Phí ${formatVnd(fee)}.`,
    link: delivery ? `/app/don/${order.code}` : "/app/kho",
  });
  revalidatePath("/app", "layout");
  redirect(`/app/don/${order.code}?ok=return`);
}

// ============ KÝ BÀN GIAO ============

export async function signHandover(deliveryId: string, signerName: string, dataUrl: string): Promise<ActionResult> {
  const { user } = await requireUser();
  if (signerName.trim().length < 2) return fail("Vui lòng nhập họ tên người ký.");
  const db = createAdminClient();
  const { data: d } = await db.from("deliveries").select("*").eq("id", deliveryId).eq("customer_id", user.id).single<Delivery>();
  if (!d) return fail("Không tìm thấy chuyến.");
  if (d.status === "done") return { ok: true };
  if (!["en_route", "arrived"].includes(d.status)) return fail("Chỉ ký khi nhân viên đã đến (hoặc đang đến).");

  let path: string;
  try {
    path = await uploadDataUrl("signatures", `${d.order_id}/${d.id}.png`, dataUrl);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Không lưu được chữ ký.");
  }
  await db.from("handover_signatures").insert({
    order_id: d.order_id,
    delivery_id: d.id,
    customer_id: user.id,
    signer_name: signerName.trim(),
    signature_path: path,
  });
  await finalizeDelivery(db, d);
  revalidatePath("/app", "layout");
  return { ok: true };
}

// ============ ĐÁNH GIÁ / KHIẾU NẠI / THÔNG BÁO ============

export async function submitReview(deliveryId: string, rating: number, comment: string): Promise<ActionResult> {
  const { user } = await requireUser();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail("Chọn số sao.");
  const db = createAdminClient();
  const { data: d } = await db.from("deliveries").select("id, order_id").eq("id", deliveryId).eq("customer_id", user.id).single();
  if (!d) return fail("Không tìm thấy chuyến.");
  await db.from("reviews").insert({ order_id: d.order_id, delivery_id: d.id, customer_id: user.id, rating, comment: comment.slice(0, 1000) });
  return { ok: true, message: "Cảm ơn bạn đã đánh giá!" };
}

export async function submitClaim(payload: { orderId: string; boxId?: string; description: string; photoPath?: string }): Promise<ActionResult> {
  const { user } = await requireUser();
  if (payload.description.trim().length < 10) return fail("Mô tả tối thiểu 10 ký tự.");
  const { db, order } = await ownedOrder(payload.orderId, user.id);
  if (!order) return fail("Không tìm thấy đơn.");
  if (payload.photoPath && !payload.photoPath.startsWith(`${user.id}/`)) return fail("Ảnh không hợp lệ.");
  const { data } = await db
    .from("claims")
    .insert({
      order_id: order.id,
      box_id: payload.boxId || null,
      customer_id: user.id,
      description: payload.description.trim().slice(0, 2000),
      photo_path: payload.photoPath || null,
    })
    .select("code")
    .single();
  await notify(db, user.id, {
    kind: "claim",
    title: `Đã tiếp nhận yêu cầu ${data?.code ?? ""}`,
    body: "Bộ phận CSKH sẽ đối chiếu ảnh đóng gói, ảnh trên kệ và biên bản bàn giao, phản hồi trong 24h.",
    link: "/app/ho-tro",
  });
  revalidatePath("/app/ho-tro");
  return { ok: true, message: `Đã gửi yêu cầu ${data?.code ?? ""}. Chúng tôi phản hồi trong 24h.` };
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const { user } = await requireUser();
  await createAdminClient().from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", user.id).is("read_at", null);
  revalidatePath("/app", "layout");
  return { ok: true };
}

// ============ UPLOAD (thẻ SV, ảnh khiếu nại) ============

export async function createUploadTarget(kind: "student-card" | "claim", ext: string) {
  const { user } = await requireUser();
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const bucket = kind === "student-card" ? "student-cards" : "claims";
  const path = `${user.id}/${Date.now()}.${safeExt}`;
  const { data, error } = await createAdminClient().storage.from(bucket).createSignedUploadUrl(path);
  if (error || !data) return { ok: false as const, error: "Không tạo được liên kết tải ảnh." };
  return { ok: true as const, bucket, path, token: data.token };
}

export async function verifyStudent(path: string): Promise<ActionResult> {
  const { user } = await requireUser();
  if (!path.startsWith(`${user.id}/`)) return fail("Ảnh không hợp lệ.");
  const db = createAdminClient();
  await db.from("profiles").update({ student_verified: true, student_card_path: path }).eq("id", user.id);
  // Miễn cọc cho các đơn sinh viên còn chờ thanh toán.
  const { data: pending } = await db.from("orders").select("id").eq("customer_id", user.id).eq("status", "pending_payment").eq("segment", "student");
  const ids = (pending ?? []).map((o) => o.id as string);
  if (ids.length) {
    await db.from("payments").delete().in("order_id", ids).eq("kind", "deposit").eq("status", "pending");
    await db.from("orders").update({ refundable_deposit: 0 }).in("id", ids);
  }
  await notify(db, user.id, {
    kind: "student_verified",
    title: "Đã xác thực thẻ sinh viên",
    body: "Bạn được miễn tiền cọc cho gói chuyển trọ.",
    link: "/app/tai-khoan",
  });
  revalidatePath("/app", "layout");
  return { ok: true, message: "Đã xác thực — bạn được miễn tiền cọc." };
}

export async function confirmBoxIntact(boxId: string): Promise<ActionResult> {
  const { user } = await requireUser();
  const db = createAdminClient();
  const { data: box } = await db.from("boxes").select("id, status").eq("id", boxId).eq("customer_id", user.id).single();
  if (!box) return fail("Không tìm thấy thùng.");
  await db.from("box_events").insert({ box_id: box.id, status: box.status, note: "Khách quét QR, xác nhận seal nguyên vẹn" });
  revalidatePath(`/q`);
  return { ok: true, message: "Đã ghi nhận: thùng nguyên vẹn." };
}
