/**
 * Bảng giá Aura Vault — nguồn duy nhất, lấy từ PDF "Bài thuyết trình tdtk" (tr.17–19, 23).
 * Mọi con số hiển thị trên web và mọi phép tính giá đều phải đọc từ file này.
 * Các mục ghi "GIẢ ĐỊNH" là chỗ PDF không nêu rõ — chỉnh tại đây nếu nhóm thống nhất khác.
 */

export type Segment = "student" | "renovation";
export type PlanCode = "S" | "M" | "COMBO_SV" | "RENO_APT" | "RENO_HOUSE";
export type DurationUnit = "week" | "month";
export type Packing = "full" | "self";
export type Transport = "pooled" | "express";

export interface StoragePlan {
  code: PlanCode;
  name: string;
  capacity: string;
  /** Số thùng M tương đương (dùng cho vận chuyển, đóng gói, tải xe). */
  boxEquivalent: number;
  weekPrice: number | null;
  monthPrice: number;
  benefits: string;
  insuredValue: number;
  segments: Segment[];
  /** Gói trọn (đơn vị là "gói", không chọn số lượng thùng). */
  isPackage: boolean;
}

export const STORAGE_PLANS: Record<PlanCode, StoragePlan> = {
  S: {
    code: "S",
    name: "Gói Túi / Nhỏ (S)",
    capacity: "1–2 túi cá nhân hoặc thùng 40 × 30 × 30 cm",
    boxEquivalent: 1,
    weekPrice: 25_000,
    monthPrice: 70_000,
    benefits: "Tặng tem QR, niêm phong seal, xem ảnh trên App.",
    insuredValue: 2_000_000,
    segments: ["student", "renovation"],
    isPackage: false,
  },
  M: {
    code: "M",
    name: "Gói Thùng Chuẩn (M)",
    capacity: "Thùng nhựa 60 × 40 × 40 cm (đựng ~20–25 kg quần áo, sách vở)",
    boxEquivalent: 1,
    weekPrice: 40_000,
    monthPrice: 110_000,
    benefits: "Tặng thùng nhựa chống ẩm, bảo hiểm cơ bản 2 triệu/thùng.",
    insuredValue: 2_000_000,
    segments: ["student", "renovation"],
    isPackage: false,
  },
  COMBO_SV: {
    code: "COMBO_SV",
    name: "Gói Combo Sinh Viên",
    capacity: "5 Thùng Chuẩn (M) — đủ đồ 1 phòng trọ sinh viên",
    boxEquivalent: 5,
    weekPrice: 175_000,
    monthPrice: 490_000,
    benefits: "Miễn tiền cọc khi xác thực thẻ SV, tặng băng keo & màng bọc.",
    insuredValue: 10_000_000,
    segments: ["student"],
    isPackage: false,
  },
  RENO_APT: {
    code: "RENO_APT",
    name: "Gói Sửa Nhà Căn Hộ",
    capacity: "20 Thùng Chuẩn hoặc tương đương ~2 m³ (gia dụng nhỏ, kệ, nệm)",
    boxEquivalent: 20,
    weekPrice: null,
    monthPrice: 1_600_000,
    benefits: "Khu kho kiểm soát độ ẩm, bảo hiểm 15 triệu, lùi lịch trả không phạt.",
    insuredValue: 15_000_000,
    segments: ["renovation"],
    isPackage: true,
  },
  RENO_HOUSE: {
    code: "RENO_HOUSE",
    name: "Gói Sửa Nhà Phố (Trọn gói)",
    capacity: "50 Thùng Chuẩn hoặc tương đương ~5 m³ (tủ, giường, sofa, tủ lạnh, bàn ghế)",
    boxEquivalent: 50,
    weekPrice: null,
    monthPrice: 3_500_000,
    benefits: "Khu kho máy lạnh chống ẩm riêng, bảo hiểm 50 triệu, kiểm kê định kỳ.",
    insuredValue: 50_000_000,
    segments: ["renovation"],
    isPackage: true,
  },
};

export const PLAN_ORDER: PlanCode[] = ["S", "M", "COMBO_SV", "RENO_APT", "RENO_HOUSE"];

/** Số thùng M để tự áp dụng Combo SV. */
export const COMBO_SIZE = 5;

export const ADDONS = {
  pooledPerBoxPerLeg: 30_000,
  /** Miễn phí 1 chiều gom chuyến khi gửi từ N thùng và thuê trên 1 tháng. */
  pooledFreeLegMinBoxes: 5,
  /** GIẢ ĐỊNH: tải xe riêng theo số thùng M tương đương. PDF: 250.000–550.000đ/chuyến (500 kg – 1,5 tấn). */
  expressTiers: [
    { maxBoxes: 10, price: 250_000, label: "Xe 500 kg" },
    { maxBoxes: 25, price: 400_000, label: "Xe 1 tấn" },
    { maxBoxes: Number.POSITIVE_INFINITY, price: 550_000, label: "Xe 1,5 tấn" },
  ],
  packingPerBox: 40_000,
  /** GIẢ ĐỊNH: PDF ghi 150.000–300.000đ/món nội thất lớn → chia 2 mức. */
  furnitureMedium: 150_000,
  furnitureLarge: 300_000,
  perFloor: 50_000,
  /** Bốc xếp tính từ tầng 2 trở lên (tầng trệt = 1). */
  floorFreeUpTo: 1,
  partialReturn: 45_000,
} as const;

export const DISCOUNTS = {
  /** Chiết khấu kỳ hạn cho hộ sửa nhà (tính trên phí lưu kho). */
  renovationTerm: [
    { minMonths: 6, rate: 0.15, freeTransport: true },
    { minMonths: 3, rate: 0.1, freeTransport: false },
  ],
  /** Miễn phí nhân công đóng gói cho hợp đồng sửa nhà từ 3 tháng. */
  renovationFreePackingMinMonths: 3,
  /** Nhóm nhà trọ/KTX đặt chung từ 15 thùng giảm 30% phí vận chuyển. */
  groupMinBoxes: 15,
  groupTransportRate: 0.3,
} as const;

export const DEPOSIT = {
  /** Hộ sửa nhà: cọc 30% tổng giá trị gói (PDF có chỗ ghi 30–50%, chọn 30% theo mục Chính sách). */
  renovationRate: 0.3,
  /** GIẢ ĐỊNH: SV chưa xác thực thẻ đặt cọc bằng 1 kỳ phí lưu kho (hoàn lại khi kết thúc). */
  unverifiedStudentPeriods: 1,
} as const;

export const DAYS_PER_UNIT: Record<DurationUnit, number> = { week: 7, month: 30 };

export const UNIT_LABEL: Record<DurationUnit, string> = { week: "tuần", month: "tháng" };

export const SEGMENT_LABEL: Record<Segment, string> = {
  student: "Gửi đồ chuyển trọ",
  renovation: "Gửi đồ sửa nhà",
};

export const TRANSPORT_LABEL: Record<Transport, string> = {
  pooled: "Gom chuyến giá rẻ (chờ 24–48h)",
  express: "Xe riêng / Hỏa tốc (2–4h)",
};

export const PACKING_LABEL: Record<Packing, string> = {
  full: "Đóng gói trọn gói",
  self: "Chỉ thuê thùng tự đóng",
};

/** Bảng dịch vụ gia tăng để hiển thị (tr.18–19). */
export const ADDON_TABLE = [
  {
    name: "Vận chuyển Gom chuyến (Khuyên dùng cho SV)",
    detail: "Xe tải gom đơn cùng khu vực theo khung giờ cố định (chờ tối đa 24–48h)",
    price: "30.000đ / thùng / lượt",
    note: "Miễn phí 1 chiều nếu gửi từ 5 thùng và thuê trên 1 tháng.",
  },
  {
    name: "Vận chuyển Xe riêng / Hỏa tốc",
    detail: "Xe tải chuyên dụng đi thẳng, giao nhận trong vòng 2–4 giờ theo giờ khách chọn",
    price: "250.000đ – 550.000đ / chuyến (tải 500 kg – 1,5 tấn)",
    note: "Phù hợp cho hộ sửa nhà nhiều đồ nội thất hoặc SV cần gấp.",
  },
  {
    name: "Dịch vụ Đóng gói trọn gói",
    detail: "Nhân viên mang thùng, màng PE, xốp nổ, băng keo đến tận nhà phân loại & bọc lót",
    price: "40.000đ / thùng (đồ cá nhân) · 150.000đ – 300.000đ / món (nội thất lớn)",
    note: "Miễn phí nhân công đóng gói cho hợp đồng sửa nhà từ 3 tháng trở lên.",
  },
  {
    name: "Bốc xếp & Thang nâng",
    detail: "Khuân vác lầu cao không thang máy hoặc hẻm sâu",
    price: "50.000đ / tầng (từ tầng 2 trở lên)",
    note: "Báo giá trọn gói 1 lần trước khi làm, cam kết không phát sinh.",
  },
  {
    name: "Rút đồ lẻ giữa chừng",
    detail: "Khách cần lấy gấp 1–2 thùng tài liệu, quần áo trong lúc đang gửi kho",
    price: "45.000đ / lượt giao",
    note: "Áp dụng giao nội thành TP.HCM trong vòng 24h.",
  },
] as const;

/** Chính sách cọc & ưu đãi (tr.19). */
export const POLICY_LINES = {
  deposit: [
    "Sinh viên: 0đ tiền cọc khi xác thực thẻ sinh viên/CCCD trên App — chỉ thanh toán trước tuần thuê đầu tiên + phí ship chiều đi.",
    "Hộ xây/sửa nhà: đặt cọc 30% tổng giá trị gói hoặc thanh toán trước tháng đầu tiên; phí chiều về chỉ thanh toán sau khi đồ được giao lại và khách nghiệm thu nguyên vẹn.",
  ],
  promotions: [
    "Chiết khấu kỳ hạn: gửi từ 3 tháng giảm 10%, từ 6 tháng giảm 15% + miễn phí vận chuyển 2 chiều.",
    "Gom nhóm nhà trọ/KTX: nhóm sinh viên cùng dãy trọ đặt chung từ 15 thùng trở lên được giảm 30% phí vận chuyển.",
    "Phí gia hạn linh hoạt: công trình trễ tiến độ hoặc chưa tìm được trọ mới, hệ thống tự động tính tiếp theo đơn giá tuần/tháng ban đầu — không phạt phí trễ hạn.",
  ],
} as const;
