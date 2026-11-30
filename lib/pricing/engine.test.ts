import { describe, expect, it } from "vitest";
import { computeQuote, quoteExtension, quotePartialReturn, expressTripPrice } from "./engine";
import { formatVnd } from "./format";

describe("formatVnd", () => {
  it("định dạng tiền Việt", () => {
    expect(formatVnd(1_760_000)).toBe("1.760.000đ");
    expect(formatVnd(0)).toBe("0đ");
  });
});

describe("Kịch bản mẫu PDF 3.2.3 — 8 thùng, 2 tháng, cần đóng gói", () => {
  const q = computeQuote({
    segment: "renovation",
    plan: "M",
    quantity: 8,
    durationUnit: "month",
    durationQty: 2,
    packing: "full",
    transport: "pooled",
  });

  it("tính đúng từng khoản", () => {
    expect(q.storageNet).toBe(1_760_000);
    expect(q.packingFee).toBe(320_000);
    expect(q.transportOut).toBe(0); // ≥5 thùng & trên 1 tháng → miễn chiều đi
    expect(q.transportBack).toBe(240_000);
    expect(q.total).toBe(2_320_000);
  });

  it("trả trước tháng đầu", () => {
    expect(q.dueNow).toBe(1_200_000);
    expect(q.dueLater).toBe(1_120_000);
  });

  it("cọc 30%", () => {
    const d = computeQuote({ ...q.input, renovationPayment: "deposit30" });
    expect(d.dueNow).toBe(696_000);
    expect(d.dueNow + d.dueLater).toBe(2_320_000);
  });
});

describe("Sinh viên chuyển trọ", () => {
  it("tự áp dụng Combo SV cho 5 thùng M theo tuần", () => {
    const q = computeQuote({
      segment: "student",
      plan: "M",
      quantity: 5,
      durationUnit: "week",
      durationQty: 2,
      packing: "self",
      transport: "pooled",
      studentVerified: true,
    });
    expect(q.storageNet).toBe(350_000);
    expect(q.transportOut).toBe(150_000); // 2 tuần → không được miễn
    expect(q.transportBack).toBe(150_000);
    expect(q.total).toBe(650_000);
    expect(q.dueNow).toBe(325_000); // tuần đầu + ship chiều đi
    expect(q.refundableDeposit).toBe(0);
  });

  it("7 thùng = 1 combo + 2 thùng lẻ", () => {
    const q = computeQuote({
      segment: "student",
      plan: "M",
      quantity: 7,
      durationUnit: "week",
      durationQty: 1,
      packing: "self",
      transport: "pooled",
    });
    expect(q.storageNet).toBe(175_000 + 2 * 40_000);
  });

  it("chưa xác thực thẻ SV → cọc 1 kỳ, hoàn lại", () => {
    const q = computeQuote({
      segment: "student",
      plan: "S",
      quantity: 2,
      durationUnit: "week",
      durationQty: 1,
      packing: "self",
      transport: "pooled",
    });
    expect(q.refundableDeposit).toBe(50_000);
  });

  it("nhóm trọ ≥15 thùng giảm 30% phí vận chuyển", () => {
    const q = computeQuote({
      segment: "student",
      plan: "M",
      quantity: 15,
      durationUnit: "week",
      durationQty: 2,
      packing: "self",
      transport: "pooled",
      groupBooking: true,
    });
    expect(q.storageNet).toBe(3 * 175_000 * 2);
    expect(q.transportOut).toBe(315_000);
    expect(q.transportBack).toBe(315_000);
  });

  it("gửi trên 4 tuần và ≥5 thùng → miễn chiều đi", () => {
    const q = computeQuote({
      segment: "student",
      plan: "M",
      quantity: 5,
      durationUnit: "week",
      durationQty: 5,
      packing: "self",
      transport: "pooled",
    });
    expect(q.transportOut).toBe(0);
  });
});

describe("Hộ sửa nhà", () => {
  it("Căn hộ 3 tháng: giảm 10%, miễn công đóng gói, miễn chiều đi", () => {
    const q = computeQuote({
      segment: "renovation",
      plan: "RENO_APT",
      quantity: 1,
      durationUnit: "month",
      durationQty: 3,
      packing: "full",
      transport: "pooled",
      largeFurniture: 2,
    });
    expect(q.storageGross).toBe(4_800_000);
    expect(q.storageNet).toBe(4_320_000);
    expect(q.packingFee).toBe(0);
    expect(q.transportOut).toBe(0);
    expect(q.transportBack).toBe(600_000);
    expect(q.total).toBe(4_920_000);
  });

  it("Nhà phố 6 tháng xe riêng: giảm 15% + miễn vận chuyển 2 chiều", () => {
    const q = computeQuote({
      segment: "renovation",
      plan: "RENO_HOUSE",
      quantity: 1,
      durationUnit: "month",
      durationQty: 6,
      packing: "full",
      transport: "express",
    });
    expect(q.storageNet).toBe(17_850_000);
    expect(q.transportOut).toBe(0);
    expect(q.transportBack).toBe(0);
    expect(q.total).toBe(17_850_000);
  });

  it("gói sửa nhà luôn tính theo tháng", () => {
    const q = computeQuote({
      segment: "renovation",
      plan: "RENO_APT",
      quantity: 3,
      durationUnit: "week",
      durationQty: 1,
      packing: "self",
      transport: "pooled",
    });
    expect(q.input.durationUnit).toBe("month");
    expect(q.input.quantity).toBe(1);
  });

  it("nội thất dưới 3 tháng tính phí bọc lót", () => {
    const q = computeQuote({
      segment: "renovation",
      plan: "RENO_APT",
      quantity: 1,
      durationUnit: "month",
      durationQty: 1,
      packing: "full",
      transport: "pooled",
      mediumFurniture: 1,
      largeFurniture: 1,
    });
    expect(q.packingFee).toBe(20 * 40_000 + 150_000 + 300_000);
  });
});

describe("Phụ phí", () => {
  it("bốc xếp tầng 4 = 150.000đ mỗi chiều", () => {
    const q = computeQuote({
      segment: "student",
      plan: "M",
      quantity: 2,
      durationUnit: "week",
      durationQty: 1,
      packing: "self",
      transport: "pooled",
      floors: 4,
    });
    expect(q.transportOut).toBe(60_000 + 150_000);
    expect(q.transportBack).toBe(60_000 + 150_000);
  });

  it("bậc giá xe riêng theo tải", () => {
    expect(expressTripPrice(8).price).toBe(250_000);
    expect(expressTripPrice(20).price).toBe(400_000);
    expect(expressTripPrice(50).price).toBe(550_000);
  });

  it("rút đồ lẻ 45.000đ/lượt", () => {
    expect(quotePartialReturn({ boxes: 1, mode: "standard" }).total).toBe(45_000);
    expect(quotePartialReturn({ boxes: 2, mode: "express" }).total).toBe(250_000);
  });

  it("gia hạn theo đơn giá cũ, không phạt", () => {
    expect(quoteExtension(880_000, 1)).toBe(880_000);
  });
});
