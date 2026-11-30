import {
  ADDONS,
  COMBO_SIZE,
  DAYS_PER_UNIT,
  DEPOSIT,
  DISCOUNTS,
  STORAGE_PLANS,
  UNIT_LABEL,
  type DurationUnit,
  type Packing,
  type PlanCode,
  type Segment,
  type Transport,
} from "./config";
import { formatVnd } from "./format";

export interface QuoteInput {
  segment: Segment;
  plan: PlanCode;
  /** Số thùng (S, M), số combo (COMBO_SV). Gói sửa nhà luôn tính 1 gói. */
  quantity: number;
  durationUnit: DurationUnit;
  durationQty: number;
  packing: Packing;
  /** Chỉ áp dụng cho gói sửa nhà (nội thất nằm trong thể tích gói). */
  mediumFurniture?: number;
  largeFurniture?: number;
  /** Tầng của địa chỉ lấy/giao khi không có thang máy (1 = tầng trệt). */
  floors?: number;
  transport: Transport;
  groupBooking?: boolean;
  studentVerified?: boolean;
  renovationPayment?: "first_period" | "deposit30";
}

export type LineGroup = "storage" | "packing" | "transport_out" | "transport_back" | "discount";

export interface QuoteLine {
  key: string;
  group: LineGroup;
  label: string;
  detail?: string;
  amount: number;
  /** true nếu khoản này được miễn (amount = 0) — để UI hiển thị "Miễn phí". */
  waived?: boolean;
}

export interface Quote {
  input: NormalizedInput;
  lines: QuoteLine[];
  boxCount: number;
  storageGross: number;
  storageDiscount: number;
  storageNet: number;
  /** Phí lưu kho mỗi kỳ (sau chiết khấu) — dùng khi gia hạn. */
  storagePerPeriod: number;
  packingFee: number;
  transportOut: number;
  transportBack: number;
  total: number;
  /** Tiền cọc hoàn lại (SV chưa xác thực). Không nằm trong total. */
  refundableDeposit: number;
  dueNow: number;
  dueLater: number;
  dueNowLines: { label: string; amount: number }[];
  durationDays: number;
  notes: string[];
}

export type NormalizedInput = Required<QuoteInput>;

export function normalizeInput(input: QuoteInput): NormalizedInput {
  const plan = STORAGE_PLANS[input.plan];
  let durationUnit = input.durationUnit;
  if (plan.weekPrice === null || input.segment === "renovation") durationUnit = "month";
  return {
    segment: input.segment,
    plan: input.plan,
    quantity: plan.isPackage ? 1 : clampInt(input.quantity, 1, 200),
    durationUnit,
    durationQty: clampInt(input.durationQty, 1, durationUnit === "week" ? 52 : 24),
    packing: input.packing,
    mediumFurniture: plan.isPackage ? clampInt(input.mediumFurniture ?? 0, 0, 50) : 0,
    largeFurniture: plan.isPackage ? clampInt(input.largeFurniture ?? 0, 0, 50) : 0,
    floors: clampInt(input.floors ?? 1, 1, 40),
    transport: input.transport,
    groupBooking: input.segment === "student" ? Boolean(input.groupBooking) : false,
    studentVerified: Boolean(input.studentVerified),
    renovationPayment: input.renovationPayment ?? "first_period",
  };
}

function clampInt(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/** Tổng số thùng M tương đương. */
export function boxCountOf(plan: PlanCode, quantity: number) {
  const p = STORAGE_PLANS[plan];
  return p.isPackage ? p.boxEquivalent : p.boxEquivalent * quantity;
}

/** Tháng tương đương để xét điều kiện chiết khấu / miễn phí. */
function monthsOf(unit: DurationUnit, qty: number) {
  return unit === "month" ? qty : (qty * 7) / 30;
}

export function expressTripPrice(loadBoxes: number) {
  const tier = ADDONS.expressTiers.find((t) => loadBoxes <= t.maxBoxes) ?? ADDONS.expressTiers.at(-1)!;
  return { price: tier.price, label: tier.label };
}

export function floorFee(floors: number) {
  return Math.max(0, floors - ADDONS.floorFreeUpTo) * ADDONS.perFloor;
}

export function computeQuote(raw: QuoteInput): Quote {
  const input = normalizeInput(raw);
  const plan = STORAGE_PLANS[input.plan];
  const unit = input.durationUnit;
  const unitLabel = UNIT_LABEL[unit];
  const lines: QuoteLine[] = [];
  const notes: string[] = [];

  const boxCount = boxCountOf(input.plan, input.quantity);
  const months = monthsOf(unit, input.durationQty);

  // ---- 1. Phí lưu kho ----
  let perPeriodGross = 0;
  const unitPrice = (code: PlanCode) =>
    unit === "week" ? (STORAGE_PLANS[code].weekPrice as number) : STORAGE_PLANS[code].monthPrice;

  if (input.plan === "M" && input.segment === "student" && input.quantity >= COMBO_SIZE) {
    // Tự áp dụng Combo SV cho mỗi 5 thùng M.
    const combos = Math.floor(input.quantity / COMBO_SIZE);
    const rest = input.quantity % COMBO_SIZE;
    const comboAmount = combos * unitPrice("COMBO_SV") * input.durationQty;
    lines.push({
      key: "storage_combo",
      group: "storage",
      label: `Combo Sinh Viên (5 thùng M) × ${combos}`,
      detail: `${formatVnd(unitPrice("COMBO_SV"))}/${unitLabel} × ${input.durationQty} ${unitLabel}`,
      amount: comboAmount,
    });
    perPeriodGross += combos * unitPrice("COMBO_SV");
    if (rest > 0) {
      lines.push({
        key: "storage_rest",
        group: "storage",
        label: `Thùng Chuẩn (M) × ${rest}`,
        detail: `${formatVnd(unitPrice("M"))}/${unitLabel} × ${input.durationQty} ${unitLabel}`,
        amount: rest * unitPrice("M") * input.durationQty,
      });
      perPeriodGross += rest * unitPrice("M");
    }
    notes.push("Đã tự áp dụng giá Combo Sinh Viên cho mỗi 5 thùng chuẩn.");
  } else {
    const qtyLabel = plan.isPackage ? "" : ` × ${input.quantity}`;
    perPeriodGross = unitPrice(input.plan) * input.quantity;
    lines.push({
      key: "storage",
      group: "storage",
      label: `${plan.name}${qtyLabel}`,
      detail: `${formatVnd(unitPrice(input.plan))}/${unitLabel} × ${input.durationQty} ${unitLabel}`,
      amount: perPeriodGross * input.durationQty,
    });
  }
  const storageGross = perPeriodGross * input.durationQty;

  // ---- 2. Chiết khấu kỳ hạn (hộ sửa nhà) ----
  let storageDiscount = 0;
  let freeTransportBothWays = false;
  if (input.segment === "renovation") {
    const tier = DISCOUNTS.renovationTerm.find((t) => months >= t.minMonths);
    if (tier) {
      storageDiscount = Math.round(storageGross * tier.rate);
      freeTransportBothWays = tier.freeTransport;
      lines.push({
        key: "discount_term",
        group: "discount",
        label: `Chiết khấu kỳ hạn ${Math.round(tier.rate * 100)}% (gửi từ ${tier.minMonths} tháng)`,
        amount: -storageDiscount,
      });
    }
  }
  const storageNet = storageGross - storageDiscount;
  const storagePerPeriod = Math.round(storageNet / input.durationQty);

  // ---- 3. Đóng gói ----
  let packingFee = 0;
  if (input.packing === "full") {
    const freePacking =
      input.segment === "renovation" && months >= DISCOUNTS.renovationFreePackingMinMonths;
    const boxPart = boxCount * ADDONS.packingPerBox;
    const furniturePart =
      input.mediumFurniture * ADDONS.furnitureMedium + input.largeFurniture * ADDONS.furnitureLarge;
    packingFee = freePacking ? 0 : boxPart + furniturePart;
    lines.push({
      key: "packing_boxes",
      group: "packing",
      label: `Đóng gói trọn gói × ${boxCount} thùng`,
      detail: `${formatVnd(ADDONS.packingPerBox)}/thùng`,
      amount: freePacking ? 0 : boxPart,
      waived: freePacking,
    });
    if (input.mediumFurniture + input.largeFurniture > 0) {
      lines.push({
        key: "packing_furniture",
        group: "packing",
        label: `Bọc lót nội thất (${input.mediumFurniture} món vừa, ${input.largeFurniture} món lớn)`,
        detail: `${formatVnd(ADDONS.furnitureMedium)} / ${formatVnd(ADDONS.furnitureLarge)} mỗi món`,
        amount: freePacking ? 0 : furniturePart,
        waived: freePacking,
      });
    }
    if (freePacking) notes.push("Miễn phí nhân công đóng gói cho hợp đồng sửa nhà từ 3 tháng.");
  } else {
    lines.push({
      key: "packing_self",
      group: "packing",
      label: "Tự đóng gói — giao thùng rỗng trước 1–3 ngày",
      amount: 0,
      waived: true,
    });
  }

  // ---- 4. Vận chuyển 2 chiều ----
  const legBase = (() => {
    if (input.transport === "pooled") {
      return {
        amount: boxCount * ADDONS.pooledPerBoxPerLeg,
        detail: `${formatVnd(ADDONS.pooledPerBoxPerLeg)}/thùng/lượt × ${boxCount} thùng`,
      };
    }
    const trip = expressTripPrice(boxCount);
    return { amount: trip.price, detail: `${trip.label} — ${formatVnd(trip.price)}/chuyến` };
  })();

  const groupDiscount = input.groupBooking && boxCount >= DISCOUNTS.groupMinBoxes;
  const applyGroup = (amount: number) =>
    groupDiscount ? Math.round(amount * (1 - DISCOUNTS.groupTransportRate)) : amount;

  const pooledFreeLeg =
    input.transport === "pooled" && boxCount >= ADDONS.pooledFreeLegMinBoxes && months > 1;

  const floorsPerLeg = floorFee(input.floors);

  const outWaived = freeTransportBothWays || pooledFreeLeg;
  const backWaived = freeTransportBothWays;
  const outTransport = outWaived ? 0 : applyGroup(legBase.amount);
  const backTransport = backWaived ? 0 : applyGroup(legBase.amount);

  const legDetail = groupDiscount ? `${legBase.detail}, giảm 30% nhóm trọ` : legBase.detail;
  lines.push({
    key: "transport_out",
    group: "transport_out",
    label: "Vận chuyển chiều đi (lấy đồ)",
    detail: legDetail,
    amount: outTransport,
    waived: outWaived,
  });
  if (floorsPerLeg > 0) {
    lines.push({
      key: "floors_out",
      group: "transport_out",
      label: `Bốc xếp tầng ${input.floors} (không thang máy) — chiều đi`,
      detail: `${formatVnd(ADDONS.perFloor)}/tầng từ tầng 2`,
      amount: floorsPerLeg,
    });
  }
  lines.push({
    key: "transport_back",
    group: "transport_back",
    label: "Vận chuyển chiều về (giao trả)",
    detail: legDetail,
    amount: backTransport,
    waived: backWaived,
  });
  if (floorsPerLeg > 0) {
    lines.push({
      key: "floors_back",
      group: "transport_back",
      label: `Bốc xếp tầng ${input.floors} (không thang máy) — chiều về`,
      detail: `${formatVnd(ADDONS.perFloor)}/tầng từ tầng 2`,
      amount: floorsPerLeg,
    });
  }
  if (freeTransportBothWays) notes.push("Gửi từ 6 tháng: miễn phí vận chuyển 2 chiều.");
  else if (pooledFreeLeg) notes.push("Gửi từ 5 thùng và trên 1 tháng: miễn phí gom chuyến chiều đi.");
  if (groupDiscount) notes.push("Nhóm trọ/KTX từ 15 thùng: giảm 30% phí vận chuyển.");

  const transportOut = outTransport + floorsPerLeg;
  const transportBack = backTransport + floorsPerLeg;
  const total = storageNet + packingFee + transportOut + transportBack;

  // ---- 5. Lịch thanh toán ----
  let dueNow = 0;
  let refundableDeposit = 0;
  const dueNowLines: { label: string; amount: number }[] = [];

  if (input.segment === "student") {
    dueNowLines.push({ label: `Phí lưu kho ${unitLabel} đầu tiên`, amount: storagePerPeriod });
    if (packingFee > 0) dueNowLines.push({ label: "Phí đóng gói", amount: packingFee });
    dueNowLines.push({ label: "Phí vận chuyển chiều đi", amount: transportOut });
    dueNow = storagePerPeriod + packingFee + transportOut;
    if (!input.studentVerified) {
      refundableDeposit = storagePerPeriod * DEPOSIT.unverifiedStudentPeriods;
      notes.push("Xác thực thẻ sinh viên/CCCD để được miễn tiền cọc.");
    }
  } else if (input.renovationPayment === "deposit30") {
    dueNow = Math.round(total * DEPOSIT.renovationRate);
    dueNowLines.push({ label: "Đặt cọc 30% tổng giá trị gói", amount: dueNow });
  } else {
    dueNowLines.push({ label: "Phí lưu kho tháng đầu tiên", amount: storagePerPeriod });
    if (packingFee > 0) dueNowLines.push({ label: "Phí đóng gói", amount: packingFee });
    dueNowLines.push({ label: "Phí vận chuyển chiều đi", amount: transportOut });
    dueNow = storagePerPeriod + packingFee + transportOut;
  }
  const dueLater = total - dueNow;

  return {
    input,
    lines,
    boxCount,
    storageGross,
    storageDiscount,
    storageNet,
    storagePerPeriod,
    packingFee,
    transportOut,
    transportBack,
    total,
    refundableDeposit,
    dueNow,
    dueLater,
    dueNowLines,
    durationDays: DAYS_PER_UNIT[unit] * input.durationQty,
    notes,
  };
}

/** Rút đồ lẻ giữa chừng (tr.19): 45.000đ/lượt giao trong 24h, hoặc xe riêng/hỏa tốc. */
export function quotePartialReturn(opts: { boxes: number; mode: "standard" | "express"; floors?: number }) {
  const floorsFee = floorFee(opts.floors ?? 1);
  const base = opts.mode === "standard" ? ADDONS.partialReturn : expressTripPrice(opts.boxes).price;
  return { base, floorsFee, total: base + floorsFee };
}

/** Gia hạn: tính tiếp theo đơn giá kỳ ban đầu, không phạt trễ hạn. */
export function quoteExtension(storagePerPeriod: number, periods: number) {
  return Math.max(0, Math.round(storagePerPeriod * periods));
}
