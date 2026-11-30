export const SITE = {
  name: "Aura Vault",
  tagline: "Kho riêng trong điện thoại",
  vision: "Biến việc cất giữ đồ đạc thành dịch vụ tin cậy, nhìn thấy được và không tốn công",
  zaloUrl: process.env.NEXT_PUBLIC_ZALO_URL || "https://zalo.me/0900000000",
  hotline: process.env.NEXT_PUBLIC_HOTLINE || "1900 xxxx",
  address: "[Địa chỉ kho], TP. Hồ Chí Minh",
  email: "[email liên hệ]",
};

export const NAV = [
  { href: "/bang-gia", label: "Bảng giá" },
  { href: "/an-toan", label: "An toàn" },
  { href: "/quy-trinh", label: "Quy trình" },
  { href: "/hoi-dap", label: "Hỏi đáp" },
];

/** Cam kết dịch vụ (tr.16, tr.23). */
export const COMMITMENTS = [
  { value: "≥ 99%", label: "Thùng trả về nguyên vẹn" },
  { value: "≤ 24 giờ", label: "Giao lại kể từ lúc đặt" },
  { value: "50 triệu", label: "Bảo hiểm tối đa theo gói" },
  { value: "24/7", label: "Camera & kho chống ẩm" },
];

export const DISTRICTS = [
  "Quận 1", "Quận 3", "Quận 4", "Quận 5", "Quận 6", "Quận 7", "Quận 8", "Quận 10", "Quận 11", "Quận 12",
  "Bình Thạnh", "Gò Vấp", "Phú Nhuận", "Tân Bình", "Tân Phú", "Bình Tân", "Thủ Đức", "Nhà Bè", "Bình Chánh", "Hóc Môn",
];

export const PICKUP_SLOTS = ["08:00 – 10:00", "10:00 – 12:00", "13:30 – 15:30", "15:30 – 17:30", "18:00 – 20:00"];
