# Kịch bản demo – Aura Vault (PDF mục 3.2.3)

**Chuẩn bị (5 phút trước buổi demo)**
1. `npm run seed -- --reset` → khôi phục dữ liệu mẫu (đơn 8 thùng đã nhập kho 3 tuần).
2. Mở 2 cửa sổ trình duyệt:
   - **A – Khách:** điện thoại (hoặc DevTools 390px) → `/dang-nhap` → "Dùng tài khoản demo".
   - **B – Điều phối viên:** laptop → đăng nhập `admin.demo@auravault.test` (mật khẩu trong `.env.local`) → `/admin`.

> Muốn diễn từ đầu (bước 1–4)? Ở cửa sổ A đăng ký tài khoản mới, hoặc dùng tài khoản demo đặt thêm đơn mới.

## Website (2 phút)
- Trang chủ: thông điệp "Dọn nhà nhẹ tênh khi xây sửa – Gửi trọ linh hoạt theo tuần", nút **Ước tính chi phí ngay** và **Chat Zalo tư vấn 1-1**; widget báo giá nhanh hiện tổng tiền ngay.
- `/bang-gia`: đổi gói, số thùng, đóng gói, gom chuyến/hỏa tốc → tổng tiền + "Cần trả hôm nay / Trả sau" cập nhật tức thì, nhãn **Không phí ẩn**.
- `/an-toan`: seal + QR + cảm biến độ ẩm, bảo hiểm theo gói, quy tắc bồi thường.

## 7 bước hành trình khách hàng

| # | Cửa sổ A – Khách | Cửa sổ B – Điều phối viên | Kết quả hiển thị |
|---|---|---|---|
| 1 | `Đặt lịch` → "Gửi đồ sửa nhà", Thùng M × 8, 2 tháng, Đóng gói trọn gói | | Tổng **2.320.000đ** (lưu kho 1.760.000đ + đóng gói 320.000đ + chiều về 240.000đ, chiều đi **miễn phí**) |
| 2 | Chọn **Gom chuyến giá rẻ**, ngày + khung giờ → Xác nhận → "Tôi đã thanh toán" (QR mô phỏng) | Đơn mới xuất hiện ở `/admin` | Trả hôm nay **1.200.000đ**; thông báo "Lịch lấy đồ đã chốt" |
| 3 | Nhận thông báo, bấm **Theo dõi xe** → bản đồ, ảnh/tên/biển số tài xế, ETA | Mở đơn → chọn tài xế → **Xuất phát** → **Đã đến nơi**; tải "Ảnh đóng gói" cho vài thùng, nhập danh sách đồ + số seal | Khách thấy xe chạy trên bản đồ; nhận "Nhân viên đã đến — ký bàn giao" |
| 3b | **Ký bàn giao** bằng ngón tay → Xác nhận | | Biên bản lưu trong **Ví & Hợp đồng** |
| 4 | | Tải "Ảnh trên kệ", gán khu kho → **Xác nhận nhập kho** | Khách nhận toast realtime **"Đã nhập kho 8 thùng"** kèm ảnh; Kho của tôi hiện ảnh từng thùng + độ ẩm |
| 5 | (Dùng đơn mẫu đã gửi 3 tuần) Kho của tôi → thùng "Sách vở 1" → **Rút thùng này** → giao trong 24h (45.000đ) hoặc hỏa tốc (hiện chênh lệch) | Chuyến "Rút đồ lẻ" xuất hiện → gán tài xế → Xuất phát → Đã đến | Khách theo dõi xe |
| 6 | Mở camera quét **QR trên thùng** (hoặc mở link `/q/<mã thùng>` — mã in trên thẻ thùng, vd. thùng "Sách vở 1") → **Xác nhận thùng nguyên vẹn** → ký nhận → **Đánh giá** 5 sao | | Lịch sử thùng ghi "Khách quét QR, xác nhận seal nguyên vẹn" |
| 7 | Kho của tôi → **Gia hạn / Dời lịch** → +1 tháng (giá cũ 880.000đ, không phạt) hoặc **Lấy hết / giao trả** | `/admin/kho` → **Nhắc mùa cao điểm (Tết)** | Thông báo "Còn N ngày là hết hạn" xuất hiện khi còn ≤ 3 ngày; nhắc Tết đến tất cả khách |

## Điểm nhấn khi thuyết trình (nối với insight)
- **Niềm tin nhìn thấy được** (Insight 1 / Nhu cầu 1): ảnh từng thùng lúc đóng gói + trên kệ, seal, QR, độ ẩm 7 ngày, biên bản ký số.
- **Gọn một đầu mối, linh hoạt** (Insight 2 / Nhu cầu 2): đặt 1 lần, đóng gói + xe 2 chiều; gia hạn/dời lịch 1 chạm không phạt; rút đồ lẻ 1–2 thùng.
- **Giá minh bạch:** công cụ ước tính, tách "trả hôm nay / trả sau", phí chiều về trả sau nghiệm thu.

## Phần mô phỏng trong prototype
Thanh toán (QR minh họa), vị trí xe (nội suy theo thời gian từ lúc xuất phát, ~10 phút), cảm biến độ ẩm (điều phối viên nhập số đo), ảnh thùng trong dữ liệu mẫu (ảnh minh họa), đánh giá trên website (dữ liệu minh họa), xác thực thẻ SV (tải ảnh là tự duyệt).
