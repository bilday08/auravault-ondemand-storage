const nf = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

/** 1760000 → "1.760.000đ" */
export function formatVnd(amount: number) {
  return `${nf.format(Math.round(amount))}đ`;
}
