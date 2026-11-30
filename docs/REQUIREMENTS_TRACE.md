# Truy vết yêu cầu PDF → tính năng

Nguồn: `Bài thuyết trình tdtk.pdf`. ✅ = đã hiện thực trong code · 🟡 = mô phỏng (ghi rõ trong DEMO_SCRIPT).

## Website (tr.17–20)
| Yêu cầu | Hiện thực | |
|---|---|---|
| Trang chủ: thông điệp "Dọn nhà nhẹ tênh khi xây sửa – Gửi trọ linh hoạt theo tuần", tên Aura Vault, CTA Ước tính chi phí + Chat Zalo 1-1 | `app/(marketing)/page.tsx`, `components/marketing/zalo-fab.tsx` | ✅ |
| Gói Xây/Sửa nhà (m³ / combo phòng 20–50 thùng + nội thất, tùy chọn nhân công, xe 2 chiều) | `lib/pricing/config.ts` (RENO_APT, RENO_HOUSE), estimator | ✅ |
| Gói SV chuyển trọ (theo thùng/túi, tối thiểu 1 tuần, miễn/giảm cọc khi xác thực thẻ SV) | config S/M/COMBO_SV, `verifyStudent` | ✅ |
| Công cụ ước tính giá tự động, báo tổng tiền ngay, không phí ẩn | `components/pricing/estimator.tsx`, `quick-quote.tsx`, `lib/pricing/engine.ts` | ✅ |
| Bảng giá lưu kho 5 gói + quyền lợi | `StoragePriceTable` | ✅ |
| Bảng dịch vụ gia tăng (gom chuyến, xe riêng, đóng gói, bốc xếp, rút đồ lẻ) | `AddonPriceTable`, engine | ✅ |
| Chính sách cọc & ưu đãi (cọc SV 0đ, hộ sửa nhà 30%/tháng đầu, giảm 10%/15%, nhóm trọ −30% vận chuyển, gia hạn không phạt) | `PolicyCards`, engine + test | ✅ |
| Trust & Safety: hình ảnh kho, seal + QR + cảm biến, bảo hiểm & bồi thường công khai | `app/(marketing)/an-toan` | ✅ (ảnh kho: placeholder) |
| How it works 4 bước | `HowItWorks`, `/quy-trinh` | ✅ |
| Reviews & FAQ (đồ cấm, gia hạn, ngừng trả phí) | `/hoi-dap`, `lib/content.ts` | ✅ (đánh giá minh họa) |

## App – 4 phân hệ (tr.20–21)
| Yêu cầu | Hiện thực | |
|---|---|---|
| Booking B1 chọn gói (sửa nhà / chuyển trọ) | `components/app/booking-wizard.tsx` bước 1 | ✅ |
| B2 dịch vụ gia tăng: đóng gói trọn gói / chỉ thuê thùng tự đóng | bước 2 | ✅ |
| B3 lịch & vận chuyển: gom chuyến giá rẻ / xe riêng-thang nâng | bước 3 (+ chênh lệch giá) | ✅ |
| Kho của tôi: danh sách thùng & nội thất + QR định danh | `/app/kho`, `/app/kho/[code]`, `/q/[code]` | ✅ |
| Ảnh lúc đóng gói tại nhà & lúc lên kệ | `box_photos.stage`, admin upload | ✅ |
| Giám sát nhiệt độ, độ ẩm khu kho | `env_readings`, sparkline 7 ngày | 🟡 số đo do điều phối viên nhập |
| Tracking xe + tên/ảnh nhân viên kiểu Grab | `/app/don/[code]/theo-doi` (Leaflet) | 🟡 vị trí nội suy |
| Gia hạn / Dời lịch 1 chạm (không phạt trước 24h; SV gia hạn từng tuần) | `ExtendSheet`, `RescheduleDialog`, `extendOrder`, `rescheduleDelivery` | ✅ |
| Rút đồ lẻ 1–2 thùng | `/app/rut-do`, `requestReturn` | ✅ |
| Hợp đồng điện tử, biên bản bàn giao chữ ký số, bảo hiểm | `/app/vi`, `/app/don/[code]/ban-giao` | ✅ |
| Nhắc hạn thanh toán, xuất hóa đơn, khiếu nại/bồi thường, hotline/Zalo 24/7 | `/app/vi`, `/app/ho-tro` | ✅ |

## Luồng giao dịch 2 nhóm (tr.21–22)
| Yêu cầu | Hiện thực | |
|---|---|---|
| Thanh toán lần 1 khác nhau theo nhóm | `computeQuote().dueNow`, `confirmUpfrontPayment` | 🟡 thanh toán mô phỏng |
| SV: hệ thống tự gia hạn theo tuần nếu chưa báo ngày nhận | `syncOrderLifecycle` | ✅ |
| Hộ sửa nhà: phí chiều về trả sau nghiệm thu | payment `final` | ✅ |
| Đặt lịch trả trước 24–48h; SV giao lại trong 24h | `requestReturn` | ✅ |

## Kịch bản mẫu 7 bước (tr.16) & journey map (tr.15)
| Bước | Hiện thực | |
|---|---|---|
| 1 Tổng tiền ngay (8 thùng, 2 tháng, đóng gói) | engine test: 2.320.000đ | ✅ |
| 2 Chọn khung giờ "chờ cuối tuần giá rẻ" → gom chuyến | transport `pooled` | ✅ |
| 3 Nhân viên đóng gói, gắn QR, seal; khách ký trên điện thoại | admin box editor + ký bàn giao | ✅ |
| 4 Thông báo "Đã nhập kho" kèm ảnh từng thùng; kho ghi độ ẩm | `confirmStored` + Realtime | ✅ |
| 5 Sau 3 tuần lấy 1 thùng sách, báo khung giờ & chênh lệch giá | seed đơn 3 tuần + `/app/rut-do` | ✅ |
| 6 Nhận thùng, quét QR kiểm tra, mời đánh giá | `/q/[code]`, `/app/danh-gia` | ✅ |
| 7 Nhắc "sắp hết hạn", gia hạn hoặc lấy hết | thông báo `expiry` + ExtendSheet / giao trả | ✅ |
| Nhắc lịch lấy hàng trước giờ hẹn, xác nhận giờ giao | thông báo khi gán tài xế / xuất phát | ✅ |
| Nhắc trước mùa cao điểm (Tết) (tr.14) | `broadcastSeasonReminder` | ✅ |
| Thử nghiệm nguyên mẫu & thu phản hồi (PHỤ, tr.2) | `/gop-y` → bảng `feedback` | ✅ |

## Giả định (PDF chưa nêu rõ — chỉnh trong `lib/pricing/config.ts`)
- Xe riêng: 250.000đ (≤10 thùng) / 400.000đ (≤25) / 550.000đ (>25).
- Nội thất: món vừa 150.000đ, món lớn 300.000đ.
- SV chưa xác thực: cọc = 1 kỳ phí lưu kho (hoàn lại).
- Cọc hộ sửa nhà: 30% (PDF có chỗ ghi 30–50%).
- "Thuê trên 1 tháng" = thời gian gửi > 30 ngày; miễn chiều **đi**.
- Quy tắc quá hạn trong FAQ là nội dung prototype.
