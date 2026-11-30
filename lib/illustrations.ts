/** Ảnh minh họa SVG cho dữ liệu demo (thay cho ảnh chụp thật). */

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

/** Mô phỏng 1 ảnh chụp thùng: lúc đóng gói tại nhà (nền sàn gỗ) hoặc lúc lên kệ (nền kho). */
export function boxPhotoSvg(opts: { label: string; code: string; stage: "packing" | "shelf"; fragile?: boolean }) {
  const atHome = opts.stage === "packing";
  const bg = atHome ? "#EADBC8" : "#D9DEE2";
  const floor = atHome ? "#C9A97E" : "#9AA5AD";
  const caption = atHome ? "Lúc đóng gói tại nhà" : "Lúc lên kệ trong kho";
  const shelves = atHome
    ? ""
    : `<rect x="40" y="70" width="720" height="10" fill="#6B7780"/><rect x="40" y="330" width="720" height="10" fill="#6B7780"/>
       <rect x="40" y="70" width="12" height="400" fill="#56616A"/><rect x="748" y="70" width="12" height="400" fill="#56616A"/>`;
  const fragile = opts.fragile
    ? `<g transform="translate(470 250)"><rect width="120" height="34" rx="6" fill="#DC2626"/><text x="60" y="23" font-size="18" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">DỄ VỠ</text></g>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <rect width="800" height="600" fill="${bg}"/>
  <rect y="470" width="800" height="130" fill="${floor}"/>
  ${shelves}
  <g transform="translate(210 170)">
    <rect width="380" height="290" rx="10" fill="#1E6F6A"/>
    <rect y="0" width="380" height="54" rx="10" fill="#0F5E5B"/>
    <rect x="20" y="80" width="220" height="70" rx="6" fill="#FFFFFF"/>
    <text x="34" y="112" font-size="22" font-family="Arial" font-weight="700" fill="#1F2937">${esc(opts.label).slice(0, 22)}</text>
    <text x="34" y="138" font-size="16" font-family="Arial" fill="#4B5563">${esc(opts.code)}</text>
    <rect x="270" y="80" width="90" height="90" fill="#FFFFFF"/>
    <g fill="#111827">
      <rect x="278" y="88" width="24" height="24"/><rect x="328" y="88" width="24" height="24"/><rect x="278" y="138" width="24" height="24"/>
      <rect x="310" y="120" width="10" height="10"/><rect x="330" y="140" width="12" height="12"/><rect x="312" y="96" width="8" height="8"/>
    </g>
    <rect x="20" y="230" width="140" height="30" rx="4" fill="#F59E0B"/>
    <text x="90" y="251" font-size="15" font-family="Arial" font-weight="700" fill="#1F2937" text-anchor="middle">SEAL ✓</text>
  </g>
  ${fragile}
  <rect x="0" y="545" width="800" height="55" fill="rgba(17,24,39,0.72)"/>
  <text x="24" y="580" font-size="22" font-family="Arial" fill="#FFFFFF">${caption} · Ảnh minh họa (prototype)</text>
</svg>`;
}

export function signatureSvg(name: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" width="400" height="160">
  <rect width="400" height="160" fill="#FFFFFF"/>
  <path d="M30 110 C60 40, 90 140, 120 80 S170 40, 190 100 S240 130, 260 70 S320 60, 370 95" fill="none" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
  <text x="30" y="148" font-size="14" font-family="Arial" fill="#6B7280">${esc(name)}</text>
</svg>`;
}
