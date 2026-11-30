import { Building2, GraduationCap, House, Package, type LucideIcon } from "lucide-react";
import { STORAGE_PLANS, type PlanCode } from "@/lib/pricing/config";

/** Tên & mô tả hiển thị theo design (giá luôn lấy từ STORAGE_PLANS). */
export const PLAN_DISPLAY: Record<PlanCode, { name: string; capacity: string; short: string; benefit: string; icon: LucideIcon }> = {
  S: {
    name: "Túi/Nhỏ (S)",
    capacity: "1–2 túi cá nhân hoặc thùng 40×30×30 cm",
    short: "1–2 túi hoặc thùng 40×30×30 cm",
    benefit: "Tem QR, seal niêm phong, xem ảnh trên app",
    icon: Package,
  },
  M: {
    name: "Thùng chuẩn (M)",
    capacity: "Thùng nhựa 60×40×40 cm (~20–25 kg quần áo, sách vở)",
    short: "Thùng nhựa 60×40×40 cm",
    benefit: "Thùng nhựa chống ẩm, bảo hiểm cơ bản 2 triệu/thùng",
    icon: Package,
  },
  COMBO_SV: {
    name: "Combo Sinh viên",
    capacity: "5 thùng M (đủ đồ 1 phòng trọ)",
    short: "5 thùng M – đủ đồ 1 phòng trọ",
    benefit: "Miễn cọc khi xác thực thẻ SV, tặng băng keo & màng bọc",
    icon: GraduationCap,
  },
  RENO_APT: {
    name: "Sửa nhà Căn hộ",
    capacity: "20 thùng M hoặc ~2 m³ (gia dụng nhỏ, kệ, nệm)",
    short: "20 thùng M hoặc ~2 m³",
    benefit: "Khu kho kiểm soát độ ẩm, bảo hiểm 15 triệu, lùi lịch trả không phạt",
    icon: Building2,
  },
  RENO_HOUSE: {
    name: "Sửa nhà Phố (trọn gói)",
    capacity: "50 thùng M hoặc ~5 m³ (tủ, giường, sofa, tủ lạnh, bàn ghế)",
    short: "50 thùng M hoặc ~5 m³",
    benefit: "Khu kho máy lạnh chống ẩm riêng, bảo hiểm 50 triệu, kiểm kê định kỳ",
    icon: House,
  },
};

/** % tiết kiệm của Combo SV so với 5 thùng M lẻ (theo tuần). */
export const COMBO_SAVING_PCT = Math.floor(
  (1 - (STORAGE_PLANS.COMBO_SV.weekPrice ?? 0) / (5 * (STORAGE_PLANS.M.weekPrice ?? 1))) * 100,
);

