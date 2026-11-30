# Aura Vault – Kho riêng trong điện thoại

Website prototype cho dịch vụ **lưu trữ đồ cá nhân theo thùng, lấy & giao tận nhà** tại TP.HCM (dự án môn học, Design Thinking & Business Model Canvas).

- **Website public:** trang chủ (báo giá nhanh), Bảng giá + công cụ ước tính, An toàn & Bảo quản, Quy trình, Đánh giá & Hỏi đáp, Góp ý dùng thử.
- **Cổng khách hàng (App trên web):** đặt dịch vụ 4 bước, Kho của tôi (ảnh từng thùng, QR, độ ẩm kho), gia hạn/dời lịch 1 chạm, rút đồ lẻ, theo dõi xe, ký bàn giao điện tử, Ví & hợp đồng, hỗ trợ/khiếu nại, thông báo realtime.
- **Trang quản trị:** điều phối chuyến, tải ảnh thùng, xác nhận nhập kho, nhập số đo nhiệt độ/độ ẩm.

Stack: Next.js 16 (App Router) · Tailwind CSS v4 + shadcn/ui · Supabase (Auth, Postgres + RLS, Storage, Realtime) · Vercel.

## Chạy local

Yêu cầu Node 22 (`nvm use`).

```bash
npm install
cp env.example .env.local     # rồi điền giá trị (xem bảng dưới)
npm run db:push               # áp dụng migration lên Supabase
npm run seed                  # tạo tài khoản demo + dữ liệu kịch bản 8 thùng
npm run dev                   # http://localhost:3000
```

| Biến | Lấy ở đâu |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Project Settings → API Keys → Publishable key |
| `SUPABASE_SECRET_KEY` | Project Settings → API Keys → Secret key (chỉ server) |
| `SUPABASE_DB_URL` | Nút **Connect** → Session pooler (chỉ dùng local cho migration) |
| `NEXT_PUBLIC_ZALO_URL`, `NEXT_PUBLIC_HOTLINE` | Thông tin liên hệ hiển thị |
| `DEMO_ADMIN_PASSWORD` | Tự đặt — mật khẩu tài khoản `admin.demo@auravault.test` |

Đăng ký tạo tài khoản qua Admin API (email đánh dấu đã xác nhận) nên **không cần tắt "Confirm email"** trong Supabase — người dùng thử đăng ký là dùng được ngay.

Tài khoản khách demo (công khai, nút "Dùng tài khoản demo"): `khach.demo@auravault.test`. Trước buổi demo chạy `npm run seed -- --reset` để khôi phục dữ liệu mẫu.

## Deploy (Vercel)

Import repo trên Vercel → thêm env (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_ZALO_URL`, `NEXT_PUBLIC_HOTLINE`) → Deploy. Mỗi lần push `main` sẽ tự deploy.

## Kiểm tra

```bash
npm run test    # pricing engine (gồm kịch bản PDF 8 thùng/2 tháng = 2.320.000đ)
npm run lint
npm run build
```

## Cấu trúc

```
app/(marketing)/   website public        app/app/      cổng khách hàng
app/admin/         trang quản trị         app/q/[code]  trang quét QR thùng
app/actions/       Server Actions (ghi dữ liệu, tính lại giá ở server)
lib/pricing/       bảng giá PDF + engine tính giá (nguồn duy nhất)
supabase/          migration (schema, RLS, storage, realtime)
scripts/           db-push, seed-demo
docs/              prompt Claude Design, kịch bản demo, truy vết yêu cầu
```

Tài liệu: [Kịch bản demo](docs/DEMO_SCRIPT.md) · [Truy vết yêu cầu PDF](docs/REQUIREMENTS_TRACE.md) · [Prompt Claude Design](docs/claude-design-prompts.md)
