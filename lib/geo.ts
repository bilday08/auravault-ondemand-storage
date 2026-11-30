/** Toạ độ gần đúng để mô phỏng tracking xe (prototype). */
export const WAREHOUSE: [number, number] = [10.8506, 106.7719]; // Kho Aura Vault (Thủ Đức – minh họa)

const DISTRICT_COORDS: Record<string, [number, number]> = {
  "Quận 1": [10.7756, 106.7004],
  "Quận 3": [10.7843, 106.6844],
  "Quận 4": [10.7578, 106.7013],
  "Quận 5": [10.7540, 106.6634],
  "Quận 6": [10.7480, 106.6352],
  "Quận 7": [10.7340, 106.7215],
  "Quận 8": [10.7240, 106.6286],
  "Quận 10": [10.7731, 106.6676],
  "Quận 11": [10.7630, 106.6500],
  "Quận 12": [10.8671, 106.6413],
  "Bình Thạnh": [10.8106, 106.7091],
  "Gò Vấp": [10.8387, 106.6653],
  "Phú Nhuận": [10.7990, 106.6800],
  "Tân Bình": [10.8015, 106.6527],
  "Tân Phú": [10.7900, 106.6280],
  "Bình Tân": [10.7652, 106.6039],
  "Thủ Đức": [10.8231, 106.7543],
  "Nhà Bè": [10.6950, 106.7390],
  "Bình Chánh": [10.6870, 106.5930],
  "Hóc Môn": [10.8890, 106.5950],
};

export function districtCoord(district: string): [number, number] {
  return DISTRICT_COORDS[district] ?? [10.7769, 106.7009];
}

/** Tuyến đi mô phỏng: kho → 2 điểm trung gian → địa chỉ khách. */
export function simulatedRoute(from: [number, number], to: [number, number]): [number, number][] {
  const mid1: [number, number] = [from[0] + (to[0] - from[0]) * 0.35 + 0.006, from[1] + (to[1] - from[1]) * 0.3 - 0.004];
  const mid2: [number, number] = [from[0] + (to[0] - from[0]) * 0.7 - 0.004, from[1] + (to[1] - from[1]) * 0.75 + 0.005];
  return [from, mid1, mid2, to];
}

export function pointAlong(route: [number, number][], t: number): [number, number] {
  const clamped = Math.min(1, Math.max(0, t));
  const segs = route.length - 1;
  const pos = clamped * segs;
  const i = Math.min(segs - 1, Math.floor(pos));
  const f = pos - i;
  const [a, b] = [route[i], route[i + 1]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

/** Thời gian mô phỏng 1 chuyến xe (phút) — ngắn để demo được trong buổi thuyết trình. */
export const SIMULATED_TRIP_MINUTES = 10;
