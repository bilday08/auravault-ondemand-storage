/** Nội dung website — bám theo PDF (tr.13–22). Chỗ PDF chưa quy định được ghi chú "(nội dung prototype)". */

export const HOW_IT_WORKS = [
  {
    title: "Đặt lịch",
    body: "Chọn số thùng, thời gian gửi và khung giờ lấy đồ. Giá hiện ngay, không phí ẩn.",
  },
  {
    title: "Đóng gói & bốc xếp tận nhà",
    body: "Nhân viên mang thùng chuẩn, màng PE, xốp nổ đến tận nơi; dán seal và mã QR cho từng thùng.",
  },
  {
    title: "Lưu kho & theo dõi qua App",
    body: "Thùng cất trong kho kiểm soát độ ẩm. Xem ảnh từng thùng, danh sách đồ và độ ẩm kho bất cứ lúc nào.",
  },
  {
    title: "Giao trả đúng hẹn",
    body: "Đặt giao lại từng thùng hoặc lấy hết. Công trình trễ? Dời lịch 1 chạm, không phạt.",
  },
];

export const SEGMENTS = [
  {
    key: "renovation" as const,
    title: "Gói Xây/Sửa nhà",
    subtitle: "Dài hạn, trọn gói",
    who: "Hộ gia đình sửa nhà, xây nhà, chuyển nhà — đồ nhiều, nội thất cồng kềnh.",
    points: [
      "Tính theo thể tích hoặc combo phòng (20–50 thùng + nội thất lớn)",
      "Nhân viên đóng gói, bốc xếp, xe tải 2 chiều",
      "Gửi từ 3 tháng giảm 10%, từ 6 tháng giảm 15%",
      "Công trình trễ — lùi lịch trả không phạt",
    ],
    from: "1.600.000đ/tháng",
  },
  {
    key: "student" as const,
    title: "Gói Sinh viên chuyển trọ",
    subtitle: "Ngắn hạn, theo tuần",
    who: "Sinh viên, người đi làm trẻ — ngày trả phòng và nhận phòng mới lệch nhau.",
    points: [
      "Tính theo từng thùng chuẩn/túi, thuê tối thiểu 1 tuần",
      "Miễn tiền cọc khi xác thực thẻ sinh viên",
      "Gom chuyến giá rẻ 30.000đ/thùng/lượt",
      "Nhóm trọ từ 15 thùng giảm 30% phí vận chuyển",
    ],
    from: "25.000đ/tuần",
  },
];

export const SAFETY_FEATURES = [
  { title: "Kệ cao, khô ráo", body: "Thùng đặt trên kệ, không chạm sàn, tránh ẩm và va đập." },
  { title: "Kiểm soát độ ẩm", body: "Cảm biến độ ẩm từng khu; khu máy lạnh chống ẩm riêng cho giấy tờ và gói Sửa nhà phố." },
  { title: "Camera 24/7", body: "Giám sát liên tục toàn bộ khu kho và lối ra vào." },
  { title: "Hệ thống PCCC", body: "Đầu báo khói, bình chữa cháy và lối thoát hiểm theo quy chuẩn." },
];

export const SEAL_STEPS = [
  { title: "Khóa seal niêm phong", body: "Mỗi thùng được niêm phong bằng khóa seal có số riêng ngay tại nhà bạn." },
  { title: "Tem mã QR", body: "Dán tem QR định danh — quét là biết thùng của ai, chứa gì, đang ở kệ nào." },
  { title: "Chụp ảnh từng kiện", body: "Chụp ảnh lúc đóng gói tại nhà và lúc xếp lên kệ, lưu vào mục Kho của tôi." },
  { title: "Cảm biến độ ẩm", body: "Theo dõi nhiệt độ, độ ẩm khu kho đang chứa đồ của bạn ngay trên App." },
];

export const INSURANCE_TABLE = [
  { plan: "Túi / Nhỏ (S), Thùng chuẩn (M)", value: "2.000.000đ / thùng" },
  { plan: "Combo Sinh Viên (5 thùng)", value: "2.000.000đ / thùng" },
  { plan: "Sửa nhà Căn hộ", value: "15.000.000đ / gói" },
  { plan: "Sửa nhà Phố (trọn gói)", value: "50.000.000đ / gói" },
];

export const COMPENSATION_RULES = [
  "Báo hư hỏng/mất mát ngay trên App (mục Hỗ trợ → Khiếu nại / Yêu cầu bồi thường), kèm ảnh hiện trạng.",
  "Aura Vault đối chiếu ảnh lúc đóng gói, ảnh lúc lên kệ, số seal và biên bản bàn giao điện tử đã ký.",
  "Lỗi do Aura Vault: bồi thường theo giá trị thiệt hại, tối đa bằng mức bảo hiểm của gói.",
  "Phí chiều về chỉ thu sau khi bạn nghiệm thu đồ nguyên vẹn.",
  "Hỗ trợ, khiếu nại qua hotline và Zalo trực 24/7.",
];

export const FLOWS = {
  renovation: {
    title: "Hộ Xây / Sửa nhà",
    subtitle: "Trọn gói, dài hạn",
    steps: [
      { stage: "Báo giá & Đặt lịch", body: "Đặt qua Web/Zalo hoặc App. Với đồ nội thất lớn (tủ, giường, tủ lạnh), nhân viên khảo sát qua video call hoặc đến tận nơi chốt báo giá trọn gói." },
      { stage: "Thanh toán lần 1", body: "Thanh toán phí đóng gói + vận chuyển chiều đi + tháng lưu kho đầu tiên (hoặc đặt cọc 30% giá trị gói)." },
      { stage: "Đóng gói & Bàn giao", body: "Đội ngũ bọc lót nội thất, đóng thùng, dán seal + mã QR. Chụp ảnh hiện trạng từng món lên App, khách ký biên bản điện tử." },
      { stage: "Trong thời gian lưu kho", body: "Thanh toán phí lưu kho hàng tháng qua App/chuyển khoản. Công trình kéo dài thì bấm gia hạn trên App theo tháng." },
      { stage: "Trả đồ & Nghiệm thu", body: "Đặt lịch trả đồ trước 24–48h. Xe chở đồ về nhà, kiểm tra nguyên vẹn rồi thanh toán phần phí còn lại." },
    ],
  },
  student: {
    title: "Sinh viên chuyển trọ",
    subtitle: "Ngắn hạn, tiết kiệm",
    steps: [
      { stage: "Báo giá & Đặt lịch", body: "Thao tác 100% trên App: chọn số lượng thùng chuẩn (5–10 thùng), chọn ngày lấy và khung giờ gom chuyến." },
      { stage: "Thanh toán lần 1", body: "Miễn/giảm tiền cọc khi xác thực thẻ sinh viên. Thanh toán trước phí vận chuyển chiều đi + tuần thuê đầu tiên." },
      { stage: "Đóng gói & Bàn giao", body: "Nhân viên đến nhận thùng (hoặc giao thùng rỗng trước 1–2 ngày để bạn tự gói). Quét mã QR từng thùng, chụp ảnh xác nhận tại chỗ." },
      { stage: "Trong thời gian lưu kho", body: "Hệ thống tự động gia hạn theo tuần nếu bạn chưa báo ngày nhận lại. Thanh toán qua ví điện tử/QR banking." },
      { stage: "Trả đồ & Nghiệm thu", body: "Có trọ mới: nhập địa chỉ trên App và đặt lịch giao lại (trong vòng 24h). Nhận đủ thùng, kiểm tra seal, thanh toán phí chiều về và đánh giá." },
    ],
  },
};

export const TESTIMONIALS = [
  {
    name: "Cô Lan, 56 tuổi",
    context: "Gò Vấp · Sửa mái và nền nhà, gửi 3 tháng",
    quote: "Thợ làm trễ gần một tháng mà cô chỉ bấm gia hạn là xong, không bị phạt. Nhân viên tới gói đồ kỹ lắm, cô khỏi phải khiêng.",
    rating: 5,
    photo: "Ảnh bàn giao: nhân viên dán seal thùng tại nhà",
  },
  {
    name: "Anh Hùng",
    context: "Thủ Đức · Chủ tiệm tạp hóa, xây thêm tầng",
    quote: "Trước gửi nhà chị, sofa bị mốc. Giờ đồ để kho có máy lạnh, mở điện thoại là thấy ảnh từng thùng với độ ẩm.",
    rating: 5,
    photo: "Ảnh bàn giao: ký biên bản điện tử trên điện thoại",
  },
  {
    name: "Linh, 21 tuổi",
    context: "Bình Thạnh · Sinh viên chuyển trọ, gửi 2 tuần",
    quote: "Trả phòng cũ mà phòng mới chưa nhận, gửi 5 thùng có 175.000đ một tuần, còn được miễn cọc vì có thẻ sinh viên.",
    rating: 5,
    photo: "Ảnh bàn giao: 5 thùng chuẩn dán mã QR",
  },
  {
    name: "Minh, 27 tuổi",
    context: "Phú Nhuận · Nhân viên văn phòng chuyển nhà",
    quote: "Cần lấy gấp thùng giấy tờ giữa chừng, đặt rút đồ lẻ buổi sáng thì chiều đã có người giao tới.",
    rating: 4,
    photo: "Ảnh bàn giao: giao lại 1 thùng tài liệu",
  },
];

export const FAQ_GROUPS = [
  {
    group: "Đồ cấm gửi",
    items: [
      {
        q: "Những đồ nào không được gửi?",
        a: "Không nhận: chất cháy nổ, gas, xăng dầu, hóa chất; vũ khí và hàng cấm theo quy định pháp luật; thực phẩm tươi sống, đồ dễ hư hỏng; động vật, cây sống; hàng hóa cần điều kiện bảo quản đặc biệt. Tiền mặt, vàng bạc và trang sức giá trị cao: khuyến nghị không gửi.",
      },
      {
        q: "Giấy tờ quan trọng như sổ hồng có gửi được không?",
        a: "Được. Nên gửi trong thùng riêng, niêm phong seal và ký bàn giao trên App. Thùng giấy tờ được ưu tiên xếp ở khu máy lạnh chống ẩm; người lạ không mở được thùng đã niêm phong.",
      },
    ],
  },
  {
    group: "Gia hạn & dời lịch",
    items: [
      {
        q: "Công trình trễ tiến độ thì sao?",
        a: "Bấm “Gia hạn / Dời lịch” trên App. Hệ thống tự tính tiếp theo đơn giá tuần/tháng ban đầu, không phạt phí trễ hạn. Lùi ngày trả đồ miễn phí nếu báo trước 24h.",
      },
      {
        q: "Sinh viên chưa tìm được trọ mới?",
        a: "Hệ thống tự động gia hạn theo tuần nếu bạn chưa báo ngày nhận lại. Khi có trọ mới, nhập địa chỉ và đặt giao lại trong vòng 24h.",
      },
      {
        q: "Tôi muốn lấy 1–2 thùng giữa chừng?",
        a: "Dùng “Rút đồ lẻ” trên App: chọn thùng cần lấy, giao nội thành TP.HCM trong 24h với phí 45.000đ/lượt, không cần rút toàn bộ kho.",
      },
    ],
  },
  {
    group: "Ngừng trả phí & quá hạn",
    items: [
      {
        q: "Muốn kết thúc sớm thì làm thế nào?",
        a: "Đặt lịch trả toàn bộ đồ trên App (trước 24–48h). Phí lưu kho tính đến kỳ bạn đang dùng; phí chiều về chỉ thanh toán sau khi nghiệm thu đồ nguyên vẹn.",
      },
      {
        q: "Nếu quá hạn mà chưa thanh toán?",
        a: "App tự nhắc trước khi hết hạn và nhắc hạn thanh toán định kỳ. Khi quá hạn, phí tiếp tục tính theo đơn giá cũ (không phạt); Aura Vault liên hệ qua Zalo/điện thoại để thống nhất phương án trước khi xử lý theo hợp đồng. (nội dung prototype)",
      },
    ],
  },
  {
    group: "Bảo hiểm & bồi thường",
    items: [
      {
        q: "Đồ của tôi được bảo hiểm bao nhiêu?",
        a: "Thùng chuẩn có bảo hiểm cơ bản 2 triệu/thùng; gói Sửa nhà căn hộ 15 triệu; gói Sửa nhà phố 50 triệu.",
      },
      {
        q: "Nếu đồ bị hư hoặc mất thì ai chịu trách nhiệm?",
        a: "Aura Vault chịu trách nhiệm trong thời gian lưu kho và vận chuyển. Báo trên App kèm ảnh; chúng tôi đối chiếu ảnh đóng gói, ảnh lên kệ, số seal và biên bản bàn giao để bồi thường theo quy tắc công khai.",
      },
    ],
  },
  {
    group: "Thanh toán & cọc",
    items: [
      {
        q: "Tôi phải trả trước bao nhiêu?",
        a: "Sinh viên: 0đ cọc khi xác thực thẻ SV, chỉ trả tuần thuê đầu + phí ship chiều đi. Hộ sửa nhà: cọc 30% giá trị gói hoặc trả trước tháng đầu; phí chiều về trả sau khi nghiệm thu.",
      },
      {
        q: "Thanh toán bằng cách nào? Có xuất hóa đơn không?",
        a: "Thanh toán qua QR chuyển khoản hoặc ví điện tử ngay trên App. App tự nhắc hạn thanh toán định kỳ và hỗ trợ xuất hóa đơn.",
      },
    ],
  },
];
