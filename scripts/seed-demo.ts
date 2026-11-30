/**
 * Tạo dữ liệu demo theo kịch bản PDF 3.2.3 (khách chung cư Bình Thạnh gửi 8 thùng trong 2 tháng).
 *   npm run seed            — tạo nếu chưa có
 *   npm run seed -- --reset — xoá đơn của khách demo rồi tạo lại (dùng trước buổi demo)
 * Đọc biến từ .env.local; không in key ra màn hình.
 */
import { config } from "dotenv";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { computeQuote } from "../lib/pricing/engine";
import { DEMO_ADMIN_EMAIL, DEMO_CUSTOMER } from "../lib/demo";
import { boxPhotoSvg, signatureSvg } from "../lib/illustrations";

config({ path: ".env.local", quiet: true });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
const adminPassword = process.env.DEMO_ADMIN_PASSWORD;
if (!url || !secret) {
  console.error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SECRET_KEY trong .env.local");
  process.exit(1);
}
if (!adminPassword || adminPassword.length < 8) {
  console.error("Đặt DEMO_ADMIN_PASSWORD (≥ 8 ký tự) trong .env.local cho tài khoản admin demo.");
  process.exit(1);
}

const db: SupabaseClient = createClient(url, secret, { auth: { persistSession: false } });
const reset = process.argv.includes("--reset");

const day = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

function must<T>(res: { data: T; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
  return res.data;
}

async function ensureUser(email: string, password: string, meta: Record<string, string>) {
  for (let page = 1; page < 20; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const found = data.users.find((u) => u.email === email);
    if (found) {
      await db.auth.admin.updateUserById(found.id, { password, user_metadata: meta, email_confirm: true });
      return found.id;
    }
    if (data.users.length < 200) break;
  }
  const created = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: meta });
  if (created.error) throw created.error;
  return created.data.user.id;
}

async function upload(bucket: string, path: string, svg: string) {
  const { error } = await db.storage
    .from(bucket)
    .upload(path, new Blob([svg], { type: "image/svg+xml" }), { contentType: "image/svg+xml", upsert: true });
  if (error) throw new Error(`upload ${bucket}/${path}: ${error.message}`);
  return path;
}

async function seedZones() {
  const zones = [
    { code: "A", name: "Khu A – Kệ cao kiểm soát độ ẩm", has_ac: false, description: "Thùng chuẩn, đồ cá nhân" },
    { code: "B", name: "Khu B – Kho máy lạnh chống ẩm", has_ac: true, description: "Giấy tờ, đồ điện tử, gói Sửa nhà phố" },
    { code: "C", name: "Khu C – Nội thất cồng kềnh", has_ac: false, description: "Tủ, giường, sofa, tủ lạnh" },
  ];
  must(await db.from("warehouse_zones").upsert(zones, { onConflict: "code" }), "zones");
  const rows = must(await db.from("warehouse_zones").select("id, code"), "zones select") as { id: string; code: string }[];
  const byCode = Object.fromEntries(rows.map((z) => [z.code, z.id]));

  const { count } = await db.from("env_readings").select("id", { count: "exact", head: true });
  if (!count) {
    const base: Record<string, { t: number; h: number }> = { A: { t: 29, h: 56 }, B: { t: 25, h: 50 }, C: { t: 29.5, h: 58 } };
    const readings: { zone_id: string; temperature: number; humidity: number; recorded_at: string }[] = [];
    const now = Date.now();
    for (const code of Object.keys(base)) {
      for (let i = 7 * 8; i >= 0; i--) {
        const ts = now - i * 3 * 3_600_000;
        const wave = Math.sin(i / 3);
        readings.push({
          zone_id: byCode[code],
          temperature: Math.round((base[code].t + wave * 1.2) * 10) / 10,
          humidity: Math.round((base[code].h + wave * 3 + ((i * 7) % 5) / 5) * 10) / 10,
          recorded_at: new Date(ts).toISOString(),
        });
      }
    }
    must(await db.from("env_readings").insert(readings), "env_readings");
  }
  return byCode;
}

async function seedDrivers() {
  const { count } = await db.from("drivers").select("id", { count: "exact", head: true });
  if (!count) {
    must(
      await db.from("drivers").insert([
        { name: "Nguyễn Văn Tài", phone: "0903 111 222", vehicle_plate: "51C-123.45", vehicle_type: "Xe tải 500 kg" },
        { name: "Trần Minh Phúc", phone: "0908 333 444", vehicle_plate: "51D-678.90", vehicle_type: "Xe tải 1 tấn" },
        { name: "Lê Hoàng Nam", phone: "0912 555 666", vehicle_plate: "51C-246.80", vehicle_type: "Xe tải 1,5 tấn" },
      ]),
      "drivers",
    );
  }
  const rows = must(await db.from("drivers").select("id, name").order("name"), "drivers select") as { id: string }[];
  return rows[0].id;
}

const DEMO_BOXES = [
  { label: "Đồ mùa đông 1", items: ["Áo khoác", "Áo len", "Khăn choàng"], fragile: false },
  { label: "Đồ mùa đông 2", items: ["Chăn bông", "Mền", "Gối"], fragile: false },
  { label: "Sách vở 1", items: ["Sách giáo khoa", "Truyện tranh của con"], fragile: false },
  { label: "Sách vở 2", items: ["Giáo án", "Tài liệu công việc"], fragile: false },
  { label: "Chén dĩa (dễ vỡ)", items: ["Chén sứ", "Dĩa", "Ly thủy tinh"], fragile: true },
  { label: "Đồ trang trí (dễ vỡ)", items: ["Bình hoa", "Khung ảnh gia đình"], fragile: true },
  { label: "Giấy tờ quan trọng", items: ["Sổ hồng (bản gốc)", "Hợp đồng", "Album ảnh"], fragile: false },
  { label: "Đồ chơi của con", items: ["Lego", "Gấu bông", "Xe đồ chơi"], fragile: false },
];

async function seedDemoOrder(customerId: string, zones: Record<string, string>, driverId: string) {
  if (reset) {
    must(await db.from("orders").delete().eq("customer_id", customerId), "reset orders");
    must(await db.from("notifications").delete().eq("user_id", customerId), "reset notifications");
  } else {
    const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("customer_id", customerId);
    if (count) {
      console.log("• Khách demo đã có đơn — bỏ qua (dùng --reset để tạo lại).");
      return;
    }
  }

  const quote = computeQuote({
    segment: "renovation",
    plan: "M",
    quantity: 8,
    durationUnit: "month",
    durationQty: 2,
    packing: "full",
    transport: "pooled",
    floors: 1,
    renovationPayment: "first_period",
  });

  const start = new Date(Date.now() - 21 * day);
  const end = new Date(start.getTime() + quote.durationDays * day);

  const order = must(
    await db
      .from("orders")
      .insert({
        customer_id: customerId,
        segment: "renovation",
        plan_code: "M",
        quantity: 8,
        box_count: quote.boxCount,
        duration_unit: "month",
        duration_qty: 2,
        packing: "full",
        transport: "pooled",
        floors: 1,
        renovation_payment: "first_period",
        contact_name: DEMO_CUSTOMER.fullName,
        contact_phone: DEMO_CUSTOMER.phone,
        address: "Căn 12.05, Chung cư Sunrise, 25 Nguyễn Hữu Cảnh",
        district: "Bình Thạnh",
        pickup_date: iso(start),
        pickup_slot: "08:00 – 10:00 (gom chuyến cuối tuần)",
        start_date: iso(start),
        end_date: iso(end),
        status: "stored",
        quote,
        total: quote.total,
        due_now: quote.dueNow,
        due_later: quote.dueLater,
        storage_per_period: quote.storagePerPeriod,
        zone_id: zones.A,
      })
      .select("id, code")
      .single(),
    "order",
  ) as { id: string; code: string };

  const boxes = must(
    await db
      .from("boxes")
      .insert(
        DEMO_BOXES.map((b, i) => ({
          order_id: order.id,
          customer_id: customerId,
          size: "M",
          label: b.label,
          items: b.items,
          fragile: b.fragile,
          seal_no: `SEAL-${String(240100 + i)}`,
          status: "stored",
          zone_id: b.label.startsWith("Giấy tờ") ? zones.B : zones.A,
          shelf: b.label.startsWith("Giấy tờ") ? "B-01-1" : `A-03-${(i % 4) + 1}`,
          insured_value: 2_000_000,
          stored_at: new Date(start.getTime() + 6 * 3_600_000).toISOString(),
        })),
      )
      .select("id, code, label, fragile"),
    "boxes",
  ) as { id: string; code: string; label: string; fragile: boolean }[];

  const photos: { box_id: string; stage: string; storage_path: string }[] = [];
  const events: { box_id: string; status: string; note: string; created_at: string }[] = [];
  for (const b of boxes) {
    for (const stage of ["packing", "shelf"] as const) {
      const path = await upload(
        "box-photos",
        `${order.id}/${b.id}/${stage}-1.svg`,
        boxPhotoSvg({ label: b.label, code: b.code, stage, fragile: b.fragile }),
      );
      photos.push({ box_id: b.id, stage, storage_path: path });
    }
    events.push(
      { box_id: b.id, status: "awaiting_pickup", note: "Đã đặt lịch lấy đồ", created_at: new Date(start.getTime() - day).toISOString() },
      { box_id: b.id, status: "picked_up", note: "Đóng gói, dán seal + QR tại nhà khách", created_at: new Date(start.getTime() + 2 * 3_600_000).toISOString() },
      { box_id: b.id, status: "stored", note: "Nhập kho, chụp ảnh trên kệ", created_at: new Date(start.getTime() + 6 * 3_600_000).toISOString() },
    );
  }
  must(await db.from("box_photos").insert(photos), "box_photos");
  must(await db.from("box_events").insert(events), "box_events");

  const pickup = must(
    await db
      .from("deliveries")
      .insert({
        order_id: order.id,
        customer_id: customerId,
        kind: "pickup",
        box_ids: boxes.map((b) => b.id),
        mode: "pooled",
        scheduled_date: iso(start),
        slot: "08:00 – 10:00",
        address: "Căn 12.05, Chung cư Sunrise, 25 Nguyễn Hữu Cảnh",
        district: "Bình Thạnh",
        fee: quote.transportOut,
        status: "done",
        driver_id: driverId,
        started_at: new Date(start.getTime() + 0.5 * 3_600_000).toISOString(),
        arrived_at: new Date(start.getTime() + 1 * 3_600_000).toISOString(),
        completed_at: new Date(start.getTime() + 2 * 3_600_000).toISOString(),
      })
      .select("id")
      .single(),
    "pickup",
  ) as { id: string };

  const sigPath = await upload("signatures", `${order.id}/${pickup.id}.svg`, signatureSvg(DEMO_CUSTOMER.fullName));
  must(
    await db.from("handover_signatures").insert({
      order_id: order.id,
      delivery_id: pickup.id,
      customer_id: customerId,
      signer_name: DEMO_CUSTOMER.fullName,
      signature_path: sigPath,
      signed_at: new Date(start.getTime() + 2 * 3_600_000).toISOString(),
    }),
    "signature",
  );

  must(
    await db.from("payments").insert([
      {
        order_id: order.id,
        customer_id: customerId,
        kind: "upfront",
        label: "Thanh toán lần 1: tháng đầu + đóng gói + vận chuyển chiều đi",
        amount: quote.dueNow,
        status: "paid",
        method: "QR chuyển khoản",
        due_date: iso(start),
        paid_at: new Date(start.getTime() - day).toISOString(),
      },
      {
        order_id: order.id,
        customer_id: customerId,
        kind: "storage",
        label: "Phí lưu kho tháng thứ 2",
        amount: quote.storagePerPeriod,
        status: "pending",
        due_date: iso(new Date(start.getTime() + 30 * day)),
      },
      {
        order_id: order.id,
        customer_id: customerId,
        kind: "final",
        label: "Phí vận chuyển chiều về (trả sau khi nghiệm thu)",
        amount: quote.transportBack,
        status: "pending",
        due_date: iso(end),
      },
    ]),
    "payments",
  );

  must(
    await db.from("notifications").insert([
      {
        user_id: customerId,
        kind: "stored",
        title: "Đã nhập kho 8 thùng",
        body: "Toàn bộ thùng đã lên kệ Khu A. Xem ảnh từng thùng trong Kho của tôi.",
        link: "/app/kho",
        image_path: photos.find((p) => p.stage === "shelf")?.storage_path,
        read_at: new Date(start.getTime() + day).toISOString(),
        created_at: new Date(start.getTime() + 6 * 3_600_000).toISOString(),
      },
      {
        user_id: customerId,
        kind: "season",
        title: "Sắp Tết – đặt lịch nhận đồ sớm",
        body: "Mùa cao điểm sắp đến. Đặt lịch giao lại trước để nhận đồ đúng ngày bạn cần.",
        link: "/app/kho",
        created_at: new Date(Date.now() - 2 * 3_600_000).toISOString(),
      },
    ]),
    "notifications",
  );

  console.log(`• Đã tạo đơn ${order.code} với ${boxes.length} thùng.`);
}

async function main() {
  const customerId = await ensureUser(DEMO_CUSTOMER.email, DEMO_CUSTOMER.password, {
    full_name: DEMO_CUSTOMER.fullName,
    phone: DEMO_CUSTOMER.phone,
  });
  const adminId = await ensureUser(DEMO_ADMIN_EMAIL, adminPassword!, { full_name: "Điều phối viên Aura Vault" });
  must(await db.from("profiles").update({ full_name: DEMO_CUSTOMER.fullName, phone: DEMO_CUSTOMER.phone }).eq("id", customerId), "profile");
  must(await db.from("profiles").update({ role: "admin" }).eq("id", adminId), "admin role");
  console.log("• Tài khoản demo: khách + admin đã sẵn sàng.");

  const zones = await seedZones();
  console.log("• Khu kho + số đo nhiệt độ/độ ẩm 7 ngày.");
  const driverId = await seedDrivers();
  console.log("• Tài xế.");
  await seedDemoOrder(customerId, zones, driverId);
  console.log("Xong.");
}

main().catch((e) => {
  console.error("Seed lỗi:", e instanceof Error ? e.message : e);
  process.exit(1);
});
