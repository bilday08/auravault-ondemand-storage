# Prompt cho Claude Design – Aura Vault

**Cách dùng:** mở Claude (claude.ai) → **Claude Design** (bản standalone claude.ai/design đóng ngày 14/12/2026, Claude Design hiện đã nằm ngay trong Claude) → tạo design mới → đính kèm file PDF làm tài liệu tham khảo (không bắt buộc) → dán **Prompt 1**. Chỉnh tới khi ưng thì dán **Prompt 2** vào cùng project. Chia thành 2 prompt để design system được chốt trước, các màn hình app dùng lại nhất quán.

### Prompt 1: Design system + Website (5 trang)

```
<vai_tro>
Bạn là Senior Product Designer chuyên web dịch vụ tiêu dùng tại Việt Nam, giỏi thiết kế tạo niềm tin (trust-first) và dễ dùng cho cả người lớn tuổi lẫn sinh viên.
</vai_tro>

<boi_canh>
Aura Vault là công ty kho vận tại TP.HCM, ra mắt dịch vụ mới: lưu trữ đồ cá nhân THEO THÙNG – nhân viên đến tận nhà lấy đồ, đóng gói vào thùng chuẩn có mã QR, cất trong kho kiểm soát độ ẩm, giao lại khi khách cần (On-demand Self-Storage).
- Big idea: "Kho riêng trong điện thoại".
- Tầm nhìn: "Biến việc cất giữ đồ đạc thành dịch vụ tin cậy, nhìn thấy được và không tốn công".
- Từ phỏng vấn, 2 rào cản lớn nhất: (1) không tin chỗ lạ – sợ mất, ẩm mốc, không biết ai chịu trách nhiệm; (2) không biết tổng chi phí. Vì vậy MỌI trang phải làm nổi bật: giá minh bạch "không phí ẩn", ảnh từng thùng, mã QR + seal niêm phong, độ ẩm kho, bảo hiểm và quy tắc bồi thường công khai.
- Persona chính – cô chú ~55 tuổi đang sửa nhà: đồ nhiều, cồng kềnh, có giấy tờ nhà đất và kỷ vật; ít rành công nghệ, tin người quen, quen dùng Zalo → cần chữ to, ít bước, nút "Chat Zalo tư vấn 1-1" luôn dễ thấy.
- Persona phụ – Linh, người trẻ/sinh viên chuyển trọ: ngày trả phòng và nhận phòng mới lệch nhau, gửi 5–10 thùng trong 1–2 tuần; muốn tự đặt 100% trên điện thoại, giá rõ, nhanh.
- Phần lớn người dùng truy cập bằng điện thoại.
</boi_canh>

<nhiem_vu>
Tạo (A) design system và (B) website marketing của Aura Vault. Mỗi trang website có bản Desktop 1440px và Mobile 390px.

(A) DESIGN SYSTEM – một frame riêng gồm:
- Màu: primary xanh teal đậm gợi an toàn, khô ráo (gợi ý #0F5E5B); accent hổ phách ấm cho CTA (gợi ý #F59E0B); nền trắng ấm / xám ấm; màu trạng thái success / warning / danger / info. Tương phản đạt WCAG AA.
- Font: "Be Vietnam Pro". Body tối thiểu 16px; giá tiền và nút chính từ 18px.
- Thang spacing bội số 4px, bo góc, đổ bóng, bộ icon outline đồng nhất.
- Components: Button (primary / secondary / ghost / Zalo), Input, Select, Stepper số lượng (+/−), Segmented control, Tabs, Radio card chọn gói, Checkbox card dịch vụ gia tăng, Price summary card (từng dòng phí + tổng + nhãn "Không phí ẩn"), Bảng giá, Badge trạng thái thùng (Chờ lấy / Đã lấy / Đã nhập kho / Đang giao / Đã trả), Box card (ảnh + mã QR + trạng thái), Trust badge, Testimonial card, FAQ accordion, Modal, Bottom sheet, Toast, Nút Zalo nổi.
- Ghi rõ tên + giá trị từng token (màu, cỡ chữ, spacing, radius, shadow) để developer chuyển sang Tailwind CSS.

(B) WEBSITE – 5 trang. Header chung: logo chữ "Aura Vault", menu (Bảng giá · An toàn · Quy trình · Hỏi đáp), nút "Đăng nhập" và "Đặt lịch ngay". Nút Zalo nổi góc phải dưới ở mọi trang.
1. "/" Trang chủ:
   - Hero: tiêu đề "Dọn nhà nhẹ tênh khi xây sửa – Gửi trọ linh hoạt theo tuần"; dòng phụ "Kho riêng trong điện thoại – nhân viên đến tận nhà lấy, đóng gói, cất kho chống ẩm và giao lại khi bạn cần"; 2 CTA: "Ước tính chi phí ngay" (primary) và "Chat Zalo tư vấn 1-1".
   - Widget báo giá nhanh: chọn nhu cầu (Sửa/xây nhà | Chuyển trọ), số thùng, thời gian gửi, có cần đóng gói không → hiện tổng tiền ngay kèm dòng "Cam kết không phí ẩn".
   - Dải cam kết: Nguyên vẹn ≥ 99% · Giao lại ≤ 24 giờ · Bảo hiểm đến 50 triệu · Camera 24/7 & kho chống ẩm.
   - 2 thẻ phân khúc: "Gói Xây/Sửa nhà – dài hạn, trọn gói" và "Gói Sinh viên chuyển trọ – ngắn hạn, theo tuần".
   - "Cách hoạt động" 4 bước: Đặt lịch → Đóng gói & bốc xếp tận nhà → Lưu kho & theo dõi qua app → Giao trả đúng hẹn (hỗ trợ dời lịch nếu công trình trễ).
   - Mockup điện thoại xem trước "Kho của tôi" (danh sách thùng có ảnh, mã QR, độ ẩm kho).
   - Đánh giá khách hàng (kèm ảnh bàn giao), FAQ rút gọn, footer (thông tin công ty, hotline, Zalo, chính sách).
2. "/bang-gia" Dịch vụ & Bảng giá: tab "Sinh viên chuyển trọ" / "Hộ xây – sửa nhà"; bảng giá lưu kho, bảng dịch vụ gia tăng, chính sách cọc & ưu đãi (dữ liệu trong <du_lieu_gia>); công cụ ước tính giá đầy đủ, tóm tắt chi phí luôn hiển thị (cột phải dính trên desktop, thanh dưới cùng trên mobile).
3. "/an-toan" An toàn & Bảo quản: ảnh/video kho (kệ cao, khô ráo, PCCC, camera 24/7); quy trình niêm phong 4 bước (khóa seal → tem mã QR → chụp ảnh từng kiện → cảm biến độ ẩm); bảng mức bảo hiểm theo gói; quy tắc bồi thường công khai khi hư hỏng/mất mát.
4. "/quy-trinh" Quy trình hoạt động: 4 bước minh họa trực quan + 2 luồng riêng cho 2 nhóm khách theo <luong_giao_dich>.
5. "/hoi-dap" Đánh giá & Hỏi đáp: đánh giá của chủ nhà sửa nhà và sinh viên (kèm ảnh bàn giao); FAQ chia nhóm: đồ cấm gửi, gia hạn, dời lịch, ngừng trả phí / quá hạn, bảo hiểm & bồi thường, thanh toán & cọc.
</nhiem_vu>

<du_lieu_gia>
BẢNG GIÁ LƯU KHO
| Gói | Kích thước / sức chứa | Ngắn hạn (chuyển trọ) | Dài hạn (sửa nhà) | Quyền lợi |
| Túi/Nhỏ (S) | 1–2 túi cá nhân hoặc thùng 40×30×30 cm | 25.000đ/tuần | 70.000đ/tháng | Tem QR, seal niêm phong, xem ảnh trên app |
| Thùng chuẩn (M) | Thùng nhựa 60×40×40 cm (~20–25 kg quần áo, sách vở) | 40.000đ/tuần | 110.000đ/tháng | Thùng nhựa chống ẩm, bảo hiểm cơ bản 2 triệu/thùng |
| Combo Sinh viên | 5 thùng M (đủ đồ 1 phòng trọ) | 175.000đ/tuần (tiết kiệm 12%) | 490.000đ/tháng | Miễn cọc khi xác thực thẻ SV, tặng băng keo & màng bọc |
| Sửa nhà Căn hộ | 20 thùng M hoặc ~2 m³ (gia dụng nhỏ, kệ, nệm) | Không áp dụng | 1.600.000đ/tháng | Khu kho kiểm soát độ ẩm, bảo hiểm 15 triệu, lùi lịch trả không phạt |
| Sửa nhà Phố (trọn gói) | 50 thùng M hoặc ~5 m³ (tủ, giường, sofa, tủ lạnh, bàn ghế) | Không áp dụng | 3.500.000đ/tháng | Khu kho máy lạnh chống ẩm riêng, bảo hiểm 50 triệu, kiểm kê định kỳ |

DỊCH VỤ GIA TĂNG
| Vận chuyển Gom chuyến (khuyên dùng cho SV) | Xe gom đơn cùng khu theo khung giờ cố định, chờ tối đa 24–48h | 30.000đ/thùng/lượt | Miễn phí 1 chiều nếu gửi từ 5 thùng và thuê trên 1 tháng |
| Vận chuyển Xe riêng / Hỏa tốc | Xe đi thẳng, giao nhận trong 2–4 giờ theo giờ khách chọn | 250.000đ – 550.000đ/chuyến (tải 500 kg – 1,5 tấn) | Cho hộ sửa nhà nhiều nội thất hoặc SV cần gấp |
| Đóng gói trọn gói | Nhân viên mang thùng, màng PE, xốp nổ, băng keo đến tận nhà phân loại & bọc lót | 40.000đ/thùng (đồ cá nhân); 150.000đ – 300.000đ/món (nội thất lớn) | Miễn phí nhân công đóng gói cho hợp đồng sửa nhà từ 3 tháng |
| Bốc xếp & Thang nâng | Lầu cao không thang máy hoặc hẻm sâu | 50.000đ/tầng (từ tầng 2) | Báo giá trọn gói 1 lần, cam kết không phát sinh |
| Rút đồ lẻ giữa chừng | Lấy gấp 1–2 thùng tài liệu, quần áo khi đang gửi | 45.000đ/lượt giao | Giao nội thành TP.HCM trong 24h |

CỌC & ƯU ĐÃI
- Sinh viên: 0đ cọc khi xác thực thẻ SV/CCCD trên app; chỉ trả trước tuần thuê đầu + phí ship chiều đi.
- Hộ xây/sửa nhà: cọc 30% tổng giá trị gói hoặc trả trước tháng đầu; phí chiều về chỉ trả sau khi đồ được giao lại và khách nghiệm thu nguyên vẹn.
- Chiết khấu kỳ hạn: gửi từ 3 tháng giảm 10%; từ 6 tháng giảm 15% + miễn phí vận chuyển 2 chiều.
- Nhóm nhà trọ/KTX đặt chung từ 15 thùng: giảm 30% phí vận chuyển.
- Gia hạn linh hoạt: tự động tính tiếp theo đơn giá tuần/tháng ban đầu, không phạt trễ hạn.
</du_lieu_gia>

<luong_giao_dich>
Nhóm 1 – Hộ xây/sửa nhà (trọn gói, dài hạn): (1) Đặt qua web/Zalo/app; nội thất lớn thì nhân viên khảo sát qua video call hoặc tận nơi để chốt giá trọn gói → (2) Thanh toán lần 1: phí đóng gói + vận chuyển chiều đi + tháng lưu kho đầu (hoặc cọc 30%) → (3) Đội ngũ bọc lót nội thất, đóng thùng, dán seal + mã QR, chụp ảnh từng món lên app, khách ký biên bản điện tử → (4) Trả phí kho hằng tháng; công trình kéo dài thì bấm gia hạn theo tháng → (5) Đặt lịch trả trước 24–48h, xe chở về nhà, kiểm tra nguyên vẹn rồi thanh toán phần còn lại.
Nhóm 2 – Sinh viên chuyển trọ (ngắn hạn, tiết kiệm): (1) Thao tác 100% trên app: chọn 5–10 thùng, ngày lấy, khung giờ gom chuyến → (2) Miễn cọc khi xác thực thẻ SV; trả trước ship chiều đi + tuần đầu → (3) Nhân viên đến nhận thùng (hoặc giao thùng rỗng trước 1–2 ngày để tự gói), quét QR, chụp ảnh xác nhận → (4) Tự động gia hạn theo tuần nếu chưa báo ngày nhận; thanh toán ví điện tử/QR banking → (5) Có trọ mới thì nhập địa chỉ, đặt giao lại trong 24h; kiểm tra seal, trả phí chiều về và đánh giá.
</luong_giao_dich>

<rang_buoc>
- MUST: toàn bộ chữ là tiếng Việt có dấu chuẩn; tiền định dạng "110.000đ"; dữ liệu mẫu thực tế (tên người Việt, quận TP.HCM như Bình Thạnh, Gò Vấp, Thủ Đức). NEVER dùng lorem ipsum.
- MUST: dùng đúng các con số trong <du_lieu_gia>. NEVER bịa thêm số liệu, giải thưởng, số lượng khách hay chứng nhận.
- Thông tin chưa có giữ dạng placeholder: [Địa chỉ kho], hotline "1900 xxxx".
- Ảnh: dùng khung placeholder có chú thích nội dung (vd. "Ảnh kệ kho khô ráo"); không dùng logo/thương hiệu của bên khác.
- Thân thiện người lớn tuổi: vùng bấm ≥ 48px, icon luôn kèm nhãn chữ, không truyền đạt thông tin quan trọng chỉ bằng màu.
- NEVER thêm: dark mode, chuyển ngôn ngữ, blog, chatbot AI hay bất kỳ tính năng nào ngoài danh sách.
- Phong cách: sạch, ấm, đáng tin cậy; tránh vẻ fintech lạnh lẽo hoặc template chung chung.
</rang_buoc>

<dau_ra>
- 1 frame Design System + 10 frame website (5 trang × Desktop 1440 / Mobile 390).
- Tên frame theo mẫu "[route] – [Tên trang] – [Desktop|Mobile]", ví dụ "/bang-gia – Bảng giá – Mobile".
- Hoàn thành khi: mọi trang có đủ các khối đã liệt kê, giá khớp 100% với <du_lieu_gia>, mọi thành phần trên trang đều lấy từ design system.
</dau_ra>
```

### Prompt 2: Cổng khách hàng (App) + Admin

```
<boi_canh>
Tiếp tục dự án Aura Vault trong cùng project này. MUST dùng lại 100% design system, phong cách và component đã tạo ở bước trước (màu, font, button, card, badge, price summary). Phần này là cổng khách hàng ("App") chạy trên web, mobile-first, cùng một trang quản trị tối giản để nhân viên mô phỏng vận hành. Mục tiêu: khách KIỂM SOÁT TÀI SẢN TỪ XA và xử lý tình huống phát sinh (công trình trễ, có trọ mới bất ngờ) chỉ bằng 1–2 chạm.
</boi_canh>

<nhiem_vu>
(C) CỔNG KHÁCH HÀNG – Mobile 390px; riêng "Đặt dịch vụ" và "Kho của tôi" thêm bản Desktop 1440px. Điều hướng: bottom tab bar trên mobile (Kho của tôi · Đặt lịch · Thông báo · Ví · Tài khoản), sidebar trên desktop.
1. "/dang-nhap" Đăng nhập / Đăng ký: email + mật khẩu, nút "Dùng tài khoản demo". "/app/tai-khoan": thông tin cá nhân + "Xác thực thẻ sinh viên/CCCD để được miễn cọc" (tải ảnh, trạng thái Đã xác thực).
2. "/app/dat-lich" Đặt dịch vụ – wizard 4 bước, có thanh tiến trình, Price summary luôn hiển thị và cập nhật tức thì:
   B1 Chọn gói: "Gửi đồ sửa nhà" hoặc "Gửi đồ chuyển trọ" → chọn gói (Túi S, Thùng M, Combo SV 5 thùng, Sửa nhà Căn hộ, Sửa nhà Phố), số lượng, thời gian gửi (theo tuần cho chuyển trọ, theo tháng cho sửa nhà).
   B2 Dịch vụ gia tăng: "Đóng gói trọn gói" (nhân viên mang thùng, màng PE, xốp nổ đến làm) hoặc "Chỉ thuê thùng tự đóng" (giao thùng rỗng trước 1–3 ngày); số món nội thất lớn; tầng không thang máy / hẻm sâu.
   B3 Lịch & vận chuyển: "Gom chuyến giá rẻ" (chờ 24–48h, 30.000đ/thùng/lượt) hoặc "Xe riêng / Hỏa tốc" (2–4h, 250.000–550.000đ/chuyến); địa chỉ, quận; ngày và khung giờ lấy; hiển thị rõ chênh lệch giá giữa các lựa chọn.
   B4 Xác nhận & thanh toán: bảng chi phí chi tiết (lưu kho, đóng gói, vận chuyển chiều đi, bốc xếp, ưu đãi), tách "Cần trả hôm nay" và "Trả sau" theo chính sách cọc; phương thức QR chuyển khoản / ví điện tử; checkbox đồng ý điều khoản & chính sách bảo hiểm.
3. "/app/kho" Kho của tôi (trang chính sau đăng nhập): tóm tắt (số thùng, hạn gửi, số ngày còn lại, phí kỳ tới); thẻ môi trường kho (nhiệt độ, độ ẩm hiện tại + biểu đồ 7 ngày); danh sách thùng và món nội thất (ảnh thumbnail, mã QR, nhãn như "Sách vở", badge trạng thái); 2 nút 1 chạm "Gia hạn / Dời lịch" và "Rút đồ lẻ".
4. "/app/kho/[ma-thung]" Chi tiết thùng: mã QR lớn, số seal, vị trí kệ/khu kho, gallery ảnh 2 nhóm "Lúc đóng gói tại nhà" / "Lúc lên kệ trong kho", danh sách đồ bên trong, mức bảo hiểm, timeline trạng thái.
5. Gia hạn / Dời lịch (bottom sheet trên "Kho của tôi"): gia hạn +1 tuần / +1 tháng hoặc lùi ngày trả; dòng "Tính tiếp theo đơn giá cũ – không phạt trễ hạn"; quy tắc dời lịch miễn phí nếu báo trước 24h.
6. "/app/rut-do" Rút đồ lẻ / Đặt giao lại: chọn 1–2 thùng, địa chỉ nhận, khung giờ (hiện chênh lệch: rút lẻ 45.000đ/lượt giao trong 24h hoặc hỏa tốc), xác nhận.
7. "/app/don/[ma-don]/theo-doi" Theo dõi chuyến xe (kiểu ứng dụng gọi xe): bản đồ có vị trí xe, thanh trạng thái (Đã nhận lịch → Đang đến → Đã đến → Hoàn tất), ảnh + tên + SĐT + biển số nhân viên, thời gian đến dự kiến, nút Gọi / Zalo.
8. "/app/don/[ma-don]/ban-giao" Ký bàn giao điện tử: danh sách thùng kèm ảnh & mã QR, ô ký bằng ngón tay, nút "Xác nhận bàn giao"; màn hình biên nhận sau khi ký.
9. "/app/vi" Ví & Hợp đồng: hợp đồng điện tử, biên bản bàn giao có chữ ký, gói bảo hiểm đi kèm, lịch sử thanh toán, kỳ thanh toán sắp tới (nhắc hạn), nút "Xuất hóa đơn".
10. "/app/ho-tro" Hỗ trợ: nút "Khiếu nại / Yêu cầu bồi thường" (form chọn thùng, mô tả, tải ảnh), hotline và Zalo trực 24/7.
11. "/app/thong-bao" Thông báo: "Đã nhập kho" kèm ảnh từng thùng, "Nhắc lịch lấy hàng trước giờ hẹn", "Sắp hết hạn – gia hạn hay lấy hết?", "Sắp Tết – đặt lịch nhận đồ sớm"; màn hình đánh giá sao sau khi nhận hàng.

(D) TRANG QUẢN TRỊ NHÂN VIÊN – Desktop 1440px, đơn giản, ưu tiên thao tác nhanh:
12. "/admin" Danh sách đơn: lọc theo trạng thái, tìm theo mã đơn/tên khách; cột ngày lấy, quận, loại vận chuyển, trạng thái.
13. "/admin/don/[ma-don]" Chi tiết đơn: chuyển trạng thái (Chờ lấy → Đang lấy → Đã nhập kho → Đang giao → Hoàn tất); gán tài xế & xe; với từng thùng: tải ảnh, nhập danh sách đồ, số seal, kệ/khu kho; nút "Xác nhận nhập kho" (gửi thông báo kèm ảnh cho khách).
14. "/admin/kho" Khu kho: danh sách khu, nhập nhiệt độ/độ ẩm, lịch sử đo.
</nhiem_vu>

<rang_buoc>
- Giữ nguyên mọi ràng buộc của bước trước: tiếng Việt có dấu chuẩn, đúng bảng giá, không lorem ipsum, không bịa số liệu, vùng bấm ≥ 48px, không thêm tính năng ngoài danh sách.
- Danh sách chính (Kho của tôi, Danh sách đơn) MUST có thêm trạng thái rỗng và trạng thái đang tải.
- Dữ liệu mẫu theo kịch bản: khách ở chung cư quận Bình Thạnh gửi 8 thùng (đồ mùa đông, sách vở, vài món dễ vỡ) trong 2 tháng, có đóng gói; sau 3 tuần rút lại 1 thùng sách.
</rang_buoc>

<dau_ra>
- Mỗi màn hình 1 frame, tên theo mẫu "[route] – [Tên màn hình] – [Mobile|Desktop]", ví dụ "/app/kho – Kho của tôi – Mobile".
- Thêm 1 frame "User flow" nối các màn hình theo 7 bước: đặt gói → chọn gom chuyến → nhân viên đến đóng gói & khách ký bàn giao → nhận thông báo "Đã nhập kho" kèm ảnh → sau 3 tuần rút 1 thùng → nhận thùng, quét QR, đánh giá → nhận nhắc sắp hết hạn, gia hạn hoặc lấy hết.
- Hoàn thành khi: đủ 14 nhóm màn hình, mọi component lấy từ design system, mọi giá khớp bảng giá.
</dau_ra>
```

### Checklist duyệt design (bạn tự kiểm trước khi gửi tôi)
- [ ] Đủ 5 trang website (Desktop + Mobile) và 14 nhóm màn hình app/admin
- [ ] Giá hiển thị khớp bảng giá trong PDF; có nhãn "Không phí ẩn"
- [ ] Nút "Chat Zalo tư vấn 1-1" nổi bật; chữ to, dễ đọc với người lớn tuổi
- [ ] Tiếng Việt có dấu đúng, không lỗi font

**Bàn giao cho tôi:** gửi **link artifact của design** (claude.ai/…/artifact/…), tôi đọc trực tiếp bằng công cụ Artifact. Nếu Claude Design có chức năng export/handoff (HTML/zip) thì bạn đặt file vào `aura-vault-web/design/`. Tôi sẽ lấy token (màu, font, spacing) đưa vào Tailwind theme và dựng layout theo từng frame.

---
