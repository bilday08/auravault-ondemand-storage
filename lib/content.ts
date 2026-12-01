/** Nội dung website — bám theo PDF (tr.13–22) và bản design Claude Design đã duyệt. */

import { ADDONS } from "@/lib/pricing/config";
import { formatVnd } from "@/lib/pricing/format";
import type { ArtKey } from "@/components/illustrations";

/** Khóa hình minh hoạ (kiểm tra kiểu với danh mục trong components/illustrations). */
const art = <K extends ArtKey>(k: K) => k;

const POOLED = formatVnd(ADDONS.pooledPerBoxPerLeg);
const PARTIAL = formatVnd(ADDONS.partialReturn);

export const HOW_IT_WORKS = [
  {
    title: "Đặt lịch",
    body: "Chọn số thùng, thời gian gửi, khung giờ lấy đồ trên web, app hoặc qua Zalo. Giá hiện ngay.",
    detail: "Chọn số thùng, thời gian gửi và khung giờ lấy đồ trên web, app hoặc nhắn Zalo. Giá và tổng chi phí hiện ngay.",
    photo: "Minh họa: chọn số thùng và ngày lấy trên điện thoại",
    art: art("step-booking"),
    tags: ["Web · App · Zalo", "Giá hiện ngay"],
  },
  {
    title: "Đóng gói & bốc xếp tận nhà",
    body: "Nhân viên mang thùng chuẩn, màng PE, xốp nổ đến tận nơi; dán seal và mã QR cho từng thùng.",
    detail: "Nhân viên mang thùng chuẩn, màng PE, xốp nổ đến tận nơi; khóa seal, dán mã QR và chụp ảnh từng kiện.",
    photo: "Minh họa: nhân viên bọc lót nội thất, dán seal tại nhà",
    art: art("step-packing"),
    tags: ["Seal + mã QR", "Ký biên bản điện tử"],
  },
  {
    title: "Lưu kho & theo dõi qua app",
    body: "Thùng cất trong kho kiểm soát độ ẩm. Xem ảnh từng thùng, danh sách đồ và độ ẩm kho bất cứ lúc nào.",
    detail: "Thùng cất trên kệ trong kho kiểm soát độ ẩm, camera 24/7. Mở app là thấy ảnh, vị trí kệ, độ ẩm kho.",
    photo: "Minh họa: màn hình Kho của tôi với ảnh từng thùng",
    art: art("step-app"),
    tags: ["Kho chống ẩm", "Camera 24/7"],
  },
  {
    title: "Giao trả đúng hẹn",
    body: "Đặt giao lại từng thùng hoặc lấy hết, kiểm tra seal rồi mới trả phí chiều về.",
    detail: "Đặt giao lại từng thùng hoặc lấy hết. Kiểm tra seal nguyên vẹn rồi mới thanh toán phần còn lại.",
    photo: "Minh họa: giao thùng về nhà, khách kiểm tra seal",
    art: art("step-delivery"),
    tags: ["Giao lại ≤ 24 giờ"],
    highlight: "Dời lịch nếu công trình trễ",
  },
];

export const SEGMENTS = [
  {
    key: "renovation" as const,
    title: "Gói Xây/Sửa nhà",
    subtitle: "Dài hạn, trọn gói",
    who: "Hộ gia đình sửa nhà, xây nhà – đồ nhiều, nội thất cồng kềnh, có giấy tờ và kỷ vật cần giữ kỹ.",
    points: [
      "20–50 thùng hoặc ~2–5 m³: tủ, giường, sofa, tủ lạnh",
      "Nhân viên bọc lót, đóng gói, bốc xếp tận nhà",
      "Gửi từ 3 tháng giảm 10%, từ 6 tháng giảm 15%",
      "Công trình trễ – gia hạn theo tháng, không phạt",
    ],
    fromLabel: "Gói Căn hộ từ",
    photo: "Ảnh phòng khách đang sửa, đồ đã được bọc lót",
    art: art("seg-renovation"),
  },
  {
    key: "student" as const,
    title: "Gói Sinh viên chuyển trọ",
    subtitle: "Ngắn hạn, theo tuần",
    who: "Sinh viên, người trẻ – ngày trả phòng cũ và nhận phòng mới lệch nhau vài ngày đến vài tuần.",
    points: [
      "Tính theo từng thùng, thuê theo tuần",
      "Miễn cọc khi xác thực thẻ sinh viên",
      `Gom chuyến giá rẻ ${POOLED}/thùng/lượt`,
      "Nhóm trọ từ 15 thùng giảm 30% phí vận chuyển",
    ],
    fromLabel: "Chỉ từ",
    photo: "Ảnh sinh viên bàn giao 5 thùng tại phòng trọ",
    art: art("seg-student"),
  },
];

export const VAULT_FEATURES = [
  { title: "Ảnh từng thùng, từng món", body: "Chụp lúc đóng gói tại nhà và lúc xếp lên kệ." },
  { title: "Mã QR + số seal riêng", body: "Quét là biết thùng của ai, chứa gì, đang ở kệ nào." },
  { title: "Độ ẩm & nhiệt độ khu kho", body: "Xem chỉ số môi trường khu kho đang giữ đồ của bạn." },
  { title: "Gia hạn, dời lịch 1 chạm", body: "Tính tiếp theo đơn giá cũ – không phạt trễ hạn." },
];

export const SAFETY_FEATURES = [
  { title: "Kệ cao, khô ráo", body: "Thùng đặt trên kệ, không chạm sàn, tránh ẩm và va đập.", photo: "Ảnh kệ kho cao, thùng không chạm sàn", art: art("safe-shelves") },
  {
    title: "Kiểm soát độ ẩm",
    body: "Cảm biến độ ẩm từng khu; khu máy lạnh chống ẩm riêng cho giấy tờ và gói Sửa nhà Phố.",
    photo: "Ảnh khu kho máy lạnh chống ẩm",
    art: art("safe-humidity"),
  },
  { title: "Camera 24/7", body: "Giám sát liên tục toàn bộ khu kho và lối ra vào.", photo: "Ảnh màn hình camera giám sát kho", art: art("safe-camera") },
  { title: "Hệ thống PCCC", body: "Đầu báo khói, bình chữa cháy và lối thoát hiểm trong khu kho.", photo: "Ảnh hệ thống PCCC trong kho", art: art("safe-fire") },
];

export const SEAL_STEPS = [
  {
    title: "Khóa seal niêm phong",
    body: "Mỗi thùng được khóa bằng seal có số riêng ngay tại nhà bạn. Seal còn nguyên = thùng chưa bị mở.",
    photo: "Ảnh khóa seal có số in trên nắp thùng",
    art: art("seal-lock"),
  },
  { title: "Tem mã QR", body: "Dán tem QR định danh – quét là biết thùng của ai, chứa gì, đang ở kệ nào.", photo: "Ảnh tem QR dán cạnh thùng", art: art("seal-qr") },
  { title: "Chụp ảnh từng kiện", body: "Chụp lúc đóng gói tại nhà và lúc xếp lên kệ, lưu trong mục Kho của tôi.", photo: "Ảnh nhân viên chụp thùng bằng điện thoại", art: art("seal-photo") },
  { title: "Cảm biến độ ẩm", body: "Theo dõi nhiệt độ, độ ẩm khu kho đang chứa đồ của bạn ngay trên app.", photo: "Ảnh cảm biến độ ẩm gắn trên kệ", art: art("seal-sensor") },
];

/** Mức bảo hiểm theo gói (PDF tr.18). Gói S chưa có số liệu trong PDF → placeholder. */
export const INSURANCE_TABLE = [
  { code: "S", plan: "Túi/Nhỏ (S)", value: "[Mức bảo hiểm – đang cập nhật]", note: "Tem QR, seal niêm phong, xem ảnh trên app", pending: true },
  { code: "M", plan: "Thùng chuẩn (M)", value: "2 triệu/thùng", note: "Bảo hiểm cơ bản, thùng nhựa chống ẩm" },
  { code: "COMBO_SV", plan: "Combo Sinh viên (5 thùng M)", value: "2 triệu/thùng", note: "Áp dụng như Thùng chuẩn (M) cho từng thùng trong combo" },
  { code: "RENO_APT", plan: "Sửa nhà Căn hộ", value: "15 triệu/gói", note: "Khu kho kiểm soát độ ẩm, lùi lịch trả không phạt" },
  { code: "RENO_HOUSE", plan: "Sửa nhà Phố (trọn gói)", value: "50 triệu/gói", note: "Khu kho máy lạnh chống ẩm riêng, kiểm kê định kỳ" },
] as const;

export const COMPENSATION_RULES = [
  {
    title: "Báo ngay khi phát hiện",
    body: "Báo hư hỏng/mất mát trên app (Hỗ trợ → Khiếu nại / Yêu cầu bồi thường) hoặc qua Zalo, kèm ảnh hiện trạng. Khi nhận lại đồ, hãy kiểm tra seal trước khi ký nghiệm thu.",
  },
  {
    title: "Đối chiếu bằng chứng",
    body: "Aura Vault đối chiếu ảnh lúc đóng gói, ảnh lúc lên kệ, số seal và biên bản bàn giao điện tử đã ký – bạn xem được cùng lúc trên app.",
  },
  {
    title: "Bồi thường theo mức bảo hiểm",
    body: "Lỗi do Aura Vault: bồi thường theo giá trị thiệt hại, tối đa bằng mức bảo hiểm của gói. Thời hạn xử lý: [số ngày làm việc].",
  },
  { title: "Chưa nguyên vẹn, chưa trả phí", body: "Phí chiều về chỉ thu sau khi bạn nghiệm thu đồ nguyên vẹn." },
];

export const FLOWS = {
  renovation: {
    title: "Hộ xây/sửa nhà",
    subtitle: "Trọn gói, dài hạn",
    steps: [
      {
        stage: "Báo giá & Đặt lịch",
        body: "Đặt qua web, Zalo hoặc app. Có nội thất lớn (tủ, giường, tủ lạnh), nhân viên khảo sát qua video call hoặc đến tận nơi để chốt giá trọn gói.",
        tag: "Khảo sát qua video call",
      },
      {
        stage: "Thanh toán lần 1",
        body: "Thanh toán phí đóng gói + vận chuyển chiều đi + tháng lưu kho đầu (hoặc đặt cọc 30% giá trị gói).",
        tag: "Cọc 30% hoặc trả tháng đầu",
      },
      {
        stage: "Đóng gói & Bàn giao",
        body: "Đội ngũ bọc lót nội thất, đóng thùng, dán seal + mã QR, chụp ảnh từng món lên app; bạn ký biên bản điện tử.",
        tag: "Ảnh từng món + biên bản điện tử",
      },
      {
        stage: "Trong thời gian lưu kho",
        body: "Trả phí kho hằng tháng. Công trình kéo dài thì bấm gia hạn theo tháng – tính theo đơn giá cũ, không phạt.",
        tag: "Gia hạn theo tháng",
      },
      {
        stage: "Trả đồ & Nghiệm thu",
        body: "Đặt lịch trả trước 24–48h, xe chở về tận nhà. Kiểm tra nguyên vẹn rồi mới thanh toán phần còn lại.",
        tag: "Nghiệm thu rồi mới trả",
      },
    ],
  },
  student: {
    title: "Sinh viên chuyển trọ",
    subtitle: "Ngắn hạn, tiết kiệm",
    steps: [
      {
        stage: "Báo giá & Đặt lịch",
        body: "Thao tác 100% trên app: chọn 5–10 thùng, ngày lấy và khung giờ gom chuyến.",
        tag: "100% trên điện thoại",
      },
      {
        stage: "Thanh toán lần 1",
        body: "Miễn cọc khi xác thực thẻ sinh viên. Chỉ trả trước phí ship chiều đi + tuần thuê đầu.",
        tag: "Cọc 0đ với thẻ SV",
      },
      {
        stage: "Đóng gói & Bàn giao",
        body: "Nhân viên đến nhận thùng (hoặc giao thùng rỗng trước 1–2 ngày để bạn tự gói), quét QR, chụp ảnh xác nhận.",
        tag: "Quét QR + chụp ảnh tại chỗ",
      },
      {
        stage: "Trong thời gian lưu kho",
        body: "Tự động gia hạn theo tuần nếu chưa báo ngày nhận. Thanh toán bằng ví điện tử hoặc QR banking.",
        tag: "Tự gia hạn theo tuần",
      },
      {
        stage: "Trả đồ & Nghiệm thu",
        body: "Có trọ mới thì nhập địa chỉ, đặt giao lại trong 24h. Kiểm tra seal, trả phí chiều về và đánh giá.",
        tag: "Giao lại trong 24h",
      },
    ],
  },
};

export const FLEX_CASES = [
  {
    title: "Công trình trễ tiến độ?",
    body: "Bấm gia hạn trên app hoặc nhắn Zalo – tính tiếp theo đơn giá tháng ban đầu, không phạt trễ hạn. Gói Sửa nhà Căn hộ được lùi lịch trả không phạt.",
  },
  {
    title: "Có trọ mới bất ngờ?",
    body: "Nhập địa chỉ mới trên app, đặt giao lại trong 24h. Chưa có trọ thì hệ thống tự gia hạn theo tuần.",
  },
  {
    title: "Cần lấy gấp vài món?",
    body: `Rút đồ lẻ 1–2 thùng giữa chừng: ${PARTIAL}/lượt giao, giao nội thành TP.HCM trong 24h.`,
  },
];

/** Đánh giá minh họa cho prototype (footer có ghi chú). */
export const TESTIMONIALS = [
  {
    segment: "renovation" as const,
    name: "Cô Lan, 56 tuổi",
    context: "Gò Vấp · Sửa mái và nền nhà, gửi 3 tháng",
    quote: "Thợ làm trễ gần một tháng mà cô chỉ bấm gia hạn là xong, không bị phạt. Nhân viên tới gói đồ kỹ lắm, cô khỏi phải khiêng.",
    rating: 5,
    photo: "Ảnh bàn giao: nhân viên dán seal thùng tại nhà cô Lan",
    art: art("t-lan"),
    image: { src: "/images/danh-gia/co-lan.jpg", position: "50% 35%" },
  },
  {
    segment: "renovation" as const,
    name: "Anh Hùng, 48 tuổi",
    context: "Thủ Đức · Xây thêm tầng, gửi gói Sửa nhà Phố",
    quote: "Lần trước gửi nhà người quen, sofa bị mốc. Giờ đồ để kho có máy lạnh, mở điện thoại là thấy ảnh từng món với độ ẩm kho.",
    rating: 5,
    photo: "Ảnh bàn giao: nhân viên cho anh Hùng xem ảnh từng thùng trên máy tính bảng",
    art: art("t-hung"),
    image: { src: "/images/danh-gia/anh-hung.jpg", position: "50% 40%" },
  },
  {
    segment: "student" as const,
    name: "Linh, 21 tuổi",
    context: "Bình Thạnh · Sinh viên chuyển trọ, gửi 2 tuần",
    quote: "Trả phòng cũ mà phòng mới chưa nhận, gửi 5 thùng có 175.000đ một tuần, còn được miễn cọc vì có thẻ sinh viên.",
    rating: 5,
    photo: "Ảnh bàn giao: nhân viên nhận thùng dán mã QR của Linh tại dãy trọ",
    art: art("t-linh"),
    image: { src: "/images/danh-gia/linh.jpg", position: "72% 40%" },
  },
  {
    segment: "renovation" as const,
    name: "Chú Tư, 61 tuổi",
    context: "Quận 7 · Sửa bếp và phòng khách, gửi gói Căn hộ",
    quote: "Chú không rành điện thoại, nhắn Zalo là có người gọi lại hướng dẫn từng bước. Giấy tờ nhà được để thùng riêng, niêm phong kỹ.",
    rating: 5,
    photo: "Ảnh bàn giao: nhân viên hướng dẫn chú Tư dùng điện thoại, thùng giấy tờ nhà niêm phong riêng",
    art: art("t-tu"),
    image: { src: "/images/danh-gia/chu-tu.jpg", position: "50% 30%" },
  },
  {
    segment: "student" as const,
    name: "Minh, 22 tuổi",
    context: "Thủ Đức · Sinh viên chuyển trọ gần trường, gửi 3 tuần",
    quote: "Cần lấy gấp thùng giấy tờ giữa chừng, đặt rút đồ lẻ buổi sáng thì chiều đã có người giao tới.",
    rating: 4,
    photo: "Ảnh bàn giao: nhân viên giao lại 1 thùng giấy tờ cho Minh tại phòng trọ",
    art: art("t-minh"),
    image: { src: "/images/danh-gia/minh.jpg", position: "50% 25%" },
  },
  {
    segment: "student" as const,
    name: "Thảo, 20 tuổi",
    context: "Gò Vấp · Sinh viên về quê nghỉ hè, gửi 6 tuần",
    quote: "Cả dãy trọ đặt chung 16 thùng nên được giảm phí vận chuyển. Tụi mình tự gói trước, nhân viên tới quét QR là xong.",
    rating: 5,
    photo: "Ảnh bàn giao: nhân viên quét mã QR các thùng của nhóm Thảo tại dãy trọ",
    art: art("t-thao"),
    image: { src: "/images/danh-gia/thao.jpg", position: "88% 35%" },
  },
];

export const SEGMENT_TAG = { renovation: "Chủ nhà sửa nhà", student: "Sinh viên chuyển trọ" } as const;

/** FAQ rút gọn trên trang chủ. */
export const HOME_FAQ = [
  {
    q: "Công trình trễ tiến độ thì sao?",
    a: "Bấm “Gia hạn” trên app hoặc nhắn Zalo. Hệ thống tính tiếp theo đơn giá tuần/tháng ban đầu, không phạt phí trễ hạn.",
  },
  {
    q: "Đồ của tôi được bảo hiểm bao nhiêu?",
    a: "Thùng chuẩn (M) có bảo hiểm cơ bản 2 triệu/thùng; gói Sửa nhà Căn hộ 15 triệu; gói Sửa nhà Phố (trọn gói) 50 triệu.",
  },
  {
    q: "Giấy tờ nhà đất, kỷ vật có gửi được không?",
    a: "Được. Nên để thùng riêng, niêm phong seal và ký bàn giao trên app. Thùng giấy tờ được ưu tiên xếp ở khu máy lạnh chống ẩm.",
  },
  {
    q: "Tôi phải trả trước bao nhiêu?",
    a: "Sinh viên: 0đ cọc khi xác thực thẻ SV, chỉ trả tuần thuê đầu + phí ship chiều đi. Hộ sửa nhà: cọc 30% tổng giá trị gói hoặc trả trước tháng đầu; phí chiều về trả sau khi nghiệm thu nguyên vẹn.",
  },
];

export const FAQ_GROUPS = [
  {
    id: "do-cam-gui",
    group: "Đồ cấm gửi",
    icon: "ban",
    items: [
      {
        q: "Những đồ nào không được gửi?",
        a: "Không nhận: chất cháy nổ, gas, xăng dầu, hóa chất; vũ khí và hàng cấm theo quy định pháp luật; thực phẩm tươi sống, đồ dễ hư hỏng; động vật, cây sống. Tiền mặt, vàng bạc và trang sức giá trị cao: khuyến nghị không gửi.",
      },
      {
        q: "Giấy tờ quan trọng như sổ hồng có gửi được không?",
        a: "Được. Nên gửi trong thùng riêng, niêm phong seal và ký bàn giao trên app. Thùng giấy tờ được ưu tiên xếp ở khu máy lạnh chống ẩm; người lạ không mở được thùng đã niêm phong.",
      },
    ],
  },
  {
    id: "gia-han",
    group: "Gia hạn",
    icon: "rotate",
    items: [
      {
        q: "Công trình trễ tiến độ thì gia hạn thế nào?",
        a: "Bấm “Gia hạn” trên app hoặc nhắn Zalo. Hệ thống tính tiếp theo đơn giá tuần/tháng ban đầu, không phạt phí trễ hạn.",
      },
      {
        q: "Sinh viên chưa tìm được trọ mới thì sao?",
        a: "Hệ thống tự động gia hạn theo tuần nếu bạn chưa báo ngày nhận lại, vẫn theo đơn giá tuần ban đầu.",
      },
    ],
  },
  {
    id: "doi-lich",
    group: "Dời lịch",
    icon: "calendar",
    items: [
      {
        q: "Tôi muốn lùi ngày trả đồ?",
        a: "Đổi ngày nhận lại ngay trên app hoặc nhắn Zalo, đặt lịch trả trước 24–48h để điều xe. Phí lưu kho tính tiếp theo đơn giá tuần/tháng ban đầu, không phạt trễ hạn; riêng gói Sửa nhà Căn hộ được lùi lịch trả không phạt.",
      },
      {
        q: "Tôi muốn lấy 1–2 thùng giữa chừng?",
        a: `Dùng “Rút đồ lẻ” trên app: chọn thùng cần lấy, giao nội thành TP.HCM trong 24h với phí ${PARTIAL}/lượt giao, không cần rút toàn bộ kho.`,
      },
    ],
  },
  {
    id: "qua-han",
    group: "Ngừng trả phí / quá hạn",
    icon: "alert",
    items: [
      {
        q: "Muốn kết thúc sớm thì làm thế nào?",
        a: "Đặt lịch trả toàn bộ đồ trên app trước 24–48h. Phí chiều về chỉ thanh toán sau khi bạn nghiệm thu đồ nguyên vẹn.",
      },
      {
        q: "Nếu quá hạn mà chưa thanh toán?",
        a: "App nhắc trước khi hết hạn và nhắc hạn thanh toán định kỳ. Khi quá hạn, phí tiếp tục tính theo đơn giá ban đầu, không phạt trễ hạn; Aura Vault liên hệ qua Zalo/điện thoại để thống nhất phương án trước khi xử lý theo hợp đồng.",
      },
    ],
  },
  {
    id: "bao-hiem",
    group: "Bảo hiểm & bồi thường",
    icon: "shield",
    items: [
      {
        q: "Đồ của tôi được bảo hiểm bao nhiêu?",
        a: "Thùng chuẩn (M) có bảo hiểm cơ bản 2 triệu/thùng; gói Sửa nhà Căn hộ 15 triệu; gói Sửa nhà Phố (trọn gói) 50 triệu.",
      },
      {
        q: "Nếu đồ bị hư hoặc mất thì ai chịu trách nhiệm?",
        a: "Aura Vault chịu trách nhiệm trong thời gian lưu kho và vận chuyển. Báo trên app hoặc Zalo kèm ảnh; chúng tôi đối chiếu ảnh lúc đóng gói, ảnh lúc lên kệ, số seal và biên bản bàn giao để bồi thường theo quy tắc công khai.",
      },
    ],
  },
  {
    id: "thanh-toan",
    group: "Thanh toán & cọc",
    icon: "wallet",
    items: [
      {
        q: "Tôi phải trả trước bao nhiêu?",
        a: "Sinh viên: 0đ cọc khi xác thực thẻ SV/CCCD trên app, chỉ trả trước tuần thuê đầu + phí ship chiều đi. Hộ xây/sửa nhà: cọc 30% tổng giá trị gói hoặc trả trước tháng đầu; phí chiều về chỉ trả sau khi đồ được giao lại và nghiệm thu nguyên vẹn.",
      },
      {
        q: "Thanh toán bằng cách nào?",
        a: "Thanh toán qua ví điện tử hoặc QR chuyển khoản ngân hàng ngay trên app; app tự nhắc hạn thanh toán định kỳ.",
      },
    ],
  },
] as const;
