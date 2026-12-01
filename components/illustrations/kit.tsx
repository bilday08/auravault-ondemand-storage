/**
 * Bộ chi tiết vẽ minh hoạ (SVG phẳng) dùng chung cho mọi hình trên website.
 *
 * Quy ước để mọi hình đồng bộ:
 * - Khung vẽ 400×240 (`<Scene>`), preserveAspectRatio "meet": hình không bao giờ bị cắt;
 *   khung rộng/hẹp hơn sẽ lộ thêm nền tường/sàn (được vẽ tràn ra ngoài khung 400×240).
 *   → Giữ chủ thể chính trong vùng x 40–360, y 20–225.
 * - Màu lấy từ token của design system (biến CSS) — xem `C`.
 * - Người: `<Person>` gốc toạ độ ở giữa hai bàn chân, cao ~120 khi s=1.
 * - Thùng: `<Box>` x,y là góc dưới-trái mặt trước; mặt trên/mặt bên vẽ lệch phải-lên.
 */
import type { ReactNode } from "react";

export const C = {
  p50: "var(--color-primary-50)",
  p100: "var(--color-primary-100)",
  p200: "var(--color-primary-200)",
  p300: "var(--color-primary-300)",
  p500: "var(--color-primary-500)",
  p600: "var(--color-primary-600)",
  p700: "var(--color-primary-700)",
  p800: "var(--color-primary-800)",
  p900: "var(--color-primary-900)",
  a50: "var(--color-accent-50)",
  a100: "var(--color-accent-100)",
  a300: "var(--color-accent-300)",
  a500: "var(--color-accent-500)",
  a600: "var(--color-accent-600)",
  a800: "var(--color-accent-800)",
  white: "#ffffff",
  n50: "var(--color-neutral-50)",
  n100: "var(--color-neutral-100)",
  n150: "var(--color-neutral-150)",
  n200: "var(--color-neutral-200)",
  n400: "var(--color-neutral-400)",
  n600: "var(--color-neutral-600)",
  n900: "var(--color-neutral-900)",
  ok: "var(--color-success-700)",
  okSoft: "var(--color-success-100)",
  red: "var(--color-danger-700)",
  redSoft: "var(--color-danger-100)",
  info: "var(--color-info-700)",
  // Màu "vật liệu" (không có trong token): thùng carton, gỗ, da người, tóc.
  carton: "#d9a764",
  cartonTop: "#e9bf84",
  cartonSide: "#c08b4c",
  tape: "#f3d9a8",
  wood: "#b98654",
  woodDark: "#8f6236",
  film: "rgba(214, 236, 233, 0.75)",
  skin1: "#f2c7a5",
  skin2: "#e0a983",
  skin3: "#c98e68",
  hairDark: "#2b2523",
  hairBrown: "#5a3a28",
  hairGrey: "#b9b4ad",
  denim: "#3d5a80",
  shoe: "#2f3433",
} as const;

/* ------------------------------------------------------------------ */
/* Khung & nền                                                         */
/* ------------------------------------------------------------------ */

export function Scene({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
      focusable="false"
      className={className ?? "block size-full"}
    >
      {children}
    </svg>
  );
}

/** Tường + sàn tràn rộng ra ngoài khung (để khung rộng/hẹp đều liền mạch). */
export function Room({
  wall = C.n100,
  floor = C.n200,
  floorY = 196,
  baseboard = true,
}: {
  wall?: string;
  floor?: string;
  floorY?: number;
  baseboard?: boolean;
}) {
  return (
    <g>
      <rect x={-1200} y={-1200} width={2800} height={1200 + floorY} fill={wall} />
      <rect x={-1200} y={floorY} width={2800} height={1400} fill={floor} />
      {baseboard && <rect x={-1200} y={floorY - 5} width={2800} height={5} fill="rgba(0,0,0,0.06)" />}
    </g>
  );
}

/** Bóng đổ elip dưới chân vật thể. */
export function Shadow({ x, y, w, o = 0.12 }: { x: number; y: number; w: number; o?: number }) {
  return <ellipse cx={x} cy={y} rx={w / 2} ry={Math.max(3, w * 0.07)} fill={`rgba(28,42,42,${o})`} />;
}

export function Window({ x, y, w = 70, h = 80, sky = C.p100 }: { x: number; y: number; w?: number; h?: number; sky?: string }) {
  return (
    <g>
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={4} fill={C.white} />
      <rect x={x} y={y} width={w} height={h} rx={2} fill={sky} />
      <path d={`M${x + w * 0.15},${y + h} l${w * 0.35},-${h * 0.5} l${w * 0.25},${h * 0.3} l${w * 0.25},-${h * 0.15} v${h * 0.35}z`} fill={C.p200} />
      <rect x={x + w / 2 - 1.5} y={y} width={3} height={h} fill={C.white} />
      <rect x={x} y={y + h / 2 - 1.5} width={w} height={3} fill={C.white} />
    </g>
  );
}

export function Door({ x, y, w = 58, h = 120, color = C.wood, number }: { x: number; y: number; w?: number; h?: number; color?: string; number?: string }) {
  return (
    <g>
      <rect x={x - 5} y={y - 5} width={w + 10} height={h + 5} rx={3} fill={C.white} />
      <rect x={x} y={y} width={w} height={h} rx={2} fill={color} />
      <rect x={x + 8} y={y + 10} width={w - 16} height={h * 0.35} rx={2} fill="rgba(255,255,255,0.12)" />
      <rect x={x + 8} y={y + h * 0.52} width={w - 16} height={h * 0.4} rx={2} fill="rgba(255,255,255,0.12)" />
      <circle cx={x + w - 9} cy={y + h * 0.55} r={3} fill={C.a300} />
      {number && (
        <g>
          <rect x={x + w / 2 - 13} y={y - 22} width={26} height={14} rx={3} fill={C.p700} />
          <text x={x + w / 2} y={y - 12} textAnchor="middle" fontSize={9} fontWeight={800} fill={C.white}>
            {number}
          </text>
        </g>
      )}
    </g>
  );
}

export function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0,-30 C-14,-40 -20,-58 -12,-66 C-4,-58 -2,-44 0,-30Z" fill={C.p500} />
      <path d="M0,-30 C12,-42 22,-52 18,-64 C6,-58 2,-46 0,-30Z" fill={C.p600} />
      <path d="M0,-28 C-2,-46 2,-64 8,-74 C10,-60 6,-44 0,-28Z" fill={C.p700} />
      <path d="M-11,-30 h22 l-3,30 h-16z" fill={C.a600} />
      <rect x={-12} y={-32} width={24} height={5} rx={1.5} fill={C.a500} />
    </g>
  );
}

export function Frame({ x, y, w = 44, h = 34 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill={C.woodDark} />
      <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill={C.a100} />
      <circle cx={x + w * 0.68} cy={y + h * 0.38} r={h * 0.12} fill={C.a500} />
      <path d={`M${x + 4},${y + h - 4} l${w * 0.3},-${h * 0.35} l${w * 0.2},${h * 0.2} l${w * 0.15},-${h * 0.12} l${w * 0.25},${h * 0.27}z`} fill={C.p500} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Thùng, QR, seal                                                     */
/* ------------------------------------------------------------------ */

const QR_BITS = [
  "1110101", "1010010", "1110111", "0011010", "1101011", "0100110", "1011101",
];

/** Mã QR giả lập (hoa văn cố định, có 3 ô định vị). */
export function QR({ x, y, s = 14, bg = C.white, fg = C.n900 }: { x: number; y: number; s?: number; bg?: string; fg?: string }) {
  const u = s / 9;
  const cells: ReactNode[] = [];
  QR_BITS.forEach((row, r) =>
    row.split("").forEach((b, c) => {
      const inFinder = (r < 3 && c < 3) || (r < 3 && c > 3) || (r > 3 && c < 3);
      if (b === "1" && !inFinder) cells.push(<rect key={`${r}-${c}`} x={x + u + c * u} y={y + u + r * u} width={u} height={u} fill={fg} />);
    }),
  );
  const finder = (fx: number, fy: number) => (
    <g key={`${fx}-${fy}`}>
      <rect x={fx} y={fy} width={u * 3} height={u * 3} fill={fg} />
      <rect x={fx + u * 0.75} y={fy + u * 0.75} width={u * 1.5} height={u * 1.5} fill={bg} />
    </g>
  );
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.08} fill={bg} />
      {cells}
      {finder(x + u, y + u)}
      {finder(x + u * 5, y + u)}
      {finder(x + u, y + u * 5)}
    </g>
  );
}

/** Seal niêm phong: thẻ có số + dây khoá. */
export function Seal({ x, y, s = 1, color = C.red, text }: { x: number; y: number; s?: number; color?: string; text?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0,0 C-6,-6 -6,-14 0,-16" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <rect x={-2} y={-2} width={text ? 30 : 16} height={10} rx={2.5} fill={color} />
      <circle cx={2} cy={3} r={1.6} fill={C.white} />
      {text && (
        <text x={6} y={5.8} fontSize={6} fontWeight={800} fill={C.white} letterSpacing={0.2}>
          {text}
        </text>
      )}
    </g>
  );
}

type BoxKind = "carton" | "teal" | "amber";
const BOX_COLORS: Record<BoxKind, { front: string; top: string; side: string }> = {
  carton: { front: C.carton, top: C.cartonTop, side: C.cartonSide },
  teal: { front: C.p600, top: C.p500, side: C.p800 },
  amber: { front: C.a500, top: C.a300, side: C.a600 },
};

/**
 * Thùng 3/4. x,y = góc dưới-trái mặt trước.
 * label: chữ trên nhãn trắng; qr/seal: hiện tem QR / seal; tape: băng keo trên nắp (carton).
 */
export function Box({
  x,
  y,
  w = 50,
  h = 40,
  kind = "carton",
  label,
  qr = false,
  seal = false,
  tape = true,
  depth,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  kind?: BoxKind;
  label?: string;
  qr?: boolean;
  seal?: boolean;
  tape?: boolean;
  depth?: number;
}) {
  const col = BOX_COLORS[kind];
  const d = depth ?? Math.round(w * 0.2);
  const dy = d * 0.6;
  const top = y - h;
  const qrS = Math.min(14, h * 0.38, w * 0.3);
  return (
    <g>
      <polygon points={`${x + w},${y} ${x + w},${top} ${x + w + d},${top - dy} ${x + w + d},${y - dy}`} fill={col.side} />
      <polygon points={`${x},${top} ${x + d},${top - dy} ${x + w + d},${top - dy} ${x + w},${top}`} fill={col.top} />
      <rect x={x} y={top} width={w} height={h} fill={col.front} />
      {kind === "teal" && <rect x={x - 1.5} y={top} width={w + 1.5} height={4} fill={C.p700} />}
      {kind === "carton" && tape && (
        <>
          <polygon points={`${x + w * 0.42},${top} ${x + w * 0.42 + d},${top - dy} ${x + w * 0.58 + d},${top - dy} ${x + w * 0.58},${top}`} fill={C.tape} />
          <rect x={x + w * 0.42} y={top} width={w * 0.16} height={Math.min(10, h * 0.25)} fill={C.tape} />
        </>
      )}
      {label && (
        <g>
          <rect x={x + 4} y={top + h * 0.42} width={Math.min(w - 8 - (qr ? qrS + 3 : 0), label.length * 4.6 + 8)} height={11} rx={2} fill={C.white} />
          <text x={x + 8} y={top + h * 0.42 + 8} fontSize={7} fontWeight={800} fill={C.n900}>
            {label}
          </text>
        </g>
      )}
      {qr && <QR x={x + w - qrS - 4} y={y - qrS - 4} s={qrS} />}
      {seal && <Seal x={x + w * 0.5} y={top + 4} s={0.8} />}
    </g>
  );
}

/** Kệ kho: 2 trụ + các tầng; `rows[i]` là danh sách thùng trên tầng i (từ dưới lên). */
export function Rack({
  x,
  y,
  w = 150,
  h = 170,
  levels = 3,
  rows = [],
  upright = C.p800,
  beam = C.a600,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  levels?: number;
  rows?: { w?: number; h?: number; kind?: BoxKind; label?: string; qr?: boolean; seal?: boolean }[][];
  upright?: string;
  beam?: string;
}) {
  const gap = h / levels;
  const beams = Array.from({ length: levels }, (_, i) => y - 10 - i * gap);
  return (
    <g>
      {/* trụ sau */}
      <rect x={x + 12} y={y - h - 8} width={4} height={h + 8 - 8} fill={upright} opacity={0.5} />
      <rect x={x + w + 8} y={y - h - 8} width={4} height={h + 8 - 8} fill={upright} opacity={0.5} />
      {beams.map((by, i) => {
        let cx = x + 8;
        return (
          <g key={i}>
            {(rows[i] ?? []).map((b, j) => {
              const bw = b.w ?? 36;
              const el = <Box key={j} x={cx} y={by} w={bw} h={b.h ?? 28} kind={b.kind} label={b.label} qr={b.qr} seal={b.seal} />;
              cx += bw + 6;
              return el;
            })}
            <rect x={x} y={by} width={w + 8} height={5} rx={1} fill={beam} />
          </g>
        );
      })}
      <rect x={x - 3} y={y - h - 10} width={6} height={h + 10} rx={1.5} fill={upright} />
      <rect x={x + w + 5} y={y - h - 10} width={6} height={h + 10} rx={1.5} fill={upright} />
      <rect x={x - 6} y={y - 3} width={12} height={3} fill={C.n900} opacity={0.4} />
      <rect x={x + w + 2} y={y - 3} width={12} height={3} fill={C.n900} opacity={0.4} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Người                                                               */
/* ------------------------------------------------------------------ */

type Hair = "short" | "side" | "long" | "bun" | "greyBun" | "greyShort" | "cap" | "ponytail" | "bald";
type Pose = "stand" | "hold" | "reach" | "phone" | "wave" | "point" | "carry";

const ARMS: Record<Pose, [string, string]> = {
  // [tay trái (phía sau), tay phải (phía trước)] — toạ độ cục bộ, vai ở y≈-86
  stand: ["M-13,-86 L-18,-58", "M13,-86 L18,-58"],
  hold: ["M-13,-86 L-16,-70 L-4,-62", "M13,-86 L16,-70 L6,-62"],
  reach: ["M-13,-86 L2,-70 L16,-66", "M13,-86 L24,-72 L34,-66"],
  phone: ["M-13,-86 L-18,-58", "M13,-86 L18,-70 L8,-80"],
  wave: ["M-13,-86 L-18,-58", "M13,-86 L24,-100 L26,-116"],
  point: ["M-13,-86 L-18,-58", "M13,-86 L30,-88 L42,-92"],
  carry: ["M-13,-86 L-10,-74 L2,-82", "M13,-86 L18,-74 L14,-84"],
};

const HAND: Record<Pose, [number, number, number, number]> = {
  stand: [-18, -58, 18, -58],
  hold: [-4, -62, 6, -62],
  reach: [16, -66, 34, -66],
  phone: [-18, -58, 8, -80],
  wave: [-18, -58, 26, -116],
  point: [-18, -58, 42, -92],
  carry: [2, -82, 14, -84],
};

function HairShape({ hair, color }: { hair: Hair; color: string }) {
  switch (hair) {
    case "short":
    case "greyShort":
      return <path d="M-12.5,-103 A12.5,12.5 0 0 1 12.5,-103 Q12,-110 4,-111 Q-4,-106 -12.5,-103Z" fill={color} />;
    case "side":
      return <path d="M-12.8,-101 A12.8,12.8 0 0 1 12.8,-103 Q8,-112 -2,-109 Q-8,-104 -11,-96Z" fill={color} />;
    case "long":
      return (
        <path
          d="M-13,-104 A13,13 0 0 1 13,-104 L14,-86 Q10,-82 8,-88 L9,-100 Q2,-110 -9,-102 L-8,-88 Q-11,-82 -14,-86Z"
          fill={color}
        />
      );
    case "ponytail":
      return (
        <g fill={color}>
          <path d="M-12.5,-103 A12.5,12.5 0 0 1 12.5,-103 Q8,-111 -2,-110 Q-8,-107 -12.5,-103Z" />
          <path d="M-11,-108 Q-24,-104 -20,-86 Q-16,-96 -10,-100Z" />
        </g>
      );
    case "bun":
    case "greyBun":
      return (
        <g fill={color}>
          <circle cx={-4} cy={-119} r={6} />
          <path d="M-12.5,-102 A12.5,12.5 0 0 1 12.5,-102 Q10,-108 0,-109 Q-9,-108 -12.5,-102Z" />
        </g>
      );
    case "cap":
      return (
        <g>
          <path d="M-12.5,-104 A12.5,12.5 0 0 1 12.5,-104Z" fill={C.p700} />
          <path d="M6,-105 Q16,-106 20,-102 L6,-102Z" fill={C.p800} />
          <circle cx={0} cy={-112} r={2.4} fill={C.a500} />
        </g>
      );
    case "bald":
      return null;
  }
}

/**
 * Người phẳng, gốc toạ độ = giữa hai bàn chân.
 * uniform: áo đồng phục Aura Vault (teal + logo hổ phách); flip: quay sang trái.
 */
export function Person({
  x,
  y,
  s = 1,
  skin = C.skin1,
  hair = "short",
  hairColor,
  top = C.a500,
  bottom = C.denim,
  pose = "stand",
  uniform = false,
  flip = false,
  skirt = false,
  glasses = false,
  children,
}: {
  x: number;
  y: number;
  s?: number;
  skin?: string;
  hair?: Hair;
  hairColor?: string;
  top?: string;
  bottom?: string;
  pose?: Pose;
  uniform?: boolean;
  flip?: boolean;
  skirt?: boolean;
  glasses?: boolean;
  /** Vật cầm trên tay (vẽ theo toạ độ cục bộ, sau thân, trước tay phải). */
  children?: ReactNode;
}) {
  const shirt = uniform ? C.p700 : top;
  const hc = hairColor ?? (hair === "greyBun" || hair === "greyShort" ? C.hairGrey : C.hairDark);
  const [back, front] = ARMS[pose];
  const [hx1, hy1, hx2, hy2] = HAND[pose];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={0} rx={18} ry={3.2} fill="rgba(28,42,42,0.12)" />
      {/* tay sau */}
      <path d={back} fill="none" stroke={shirt} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx1} cy={hy1} r={4.2} fill={skin} />
      {/* chân */}
      {skirt ? (
        <>
          <rect x={-8} y={-30} width={6} height={28} rx={3} fill={skin} />
          <rect x={2} y={-30} width={6} height={28} rx={3} fill={skin} />
          <path d="M-15,-56 H15 L18,-26 H-18Z" fill={bottom} />
        </>
      ) : (
        <>
          <rect x={-10} y={-56} width={9} height={54} rx={4} fill={bottom} />
          <rect x={1} y={-56} width={9} height={54} rx={4} fill={bottom} />
        </>
      )}
      <ellipse cx={-6} cy={-2} rx={6.5} ry={3} fill={C.shoe} />
      <ellipse cx={7} cy={-2} rx={6.5} ry={3} fill={C.shoe} />
      {/* thân */}
      <rect x={-15} y={-93} width={30} height={42} rx={11} fill={shirt} />
      {uniform && (
        <>
          <rect x={4} y={-84} width={6} height={6} rx={1.5} fill={C.a500} />
          <rect x={-15} y={-60} width={30} height={4} fill={C.p800} />
        </>
      )}
      {/* cổ + đầu */}
      <rect x={-3.5} y={-96} width={7} height={6} fill={skin} />
      <circle cx={0} cy={-104} r={12} fill={skin} />
      {hair === "long" && null}
      <HairShape hair={hair} color={hc} />
      <circle cx={4.5} cy={-104} r={1.4} fill={C.n900} />
      <circle cx={-3.5} cy={-104} r={1.4} fill={C.n900} />
      <path d="M-1,-99 Q1.5,-97 4,-99" fill="none" stroke={C.n900} strokeWidth={1.1} strokeLinecap="round" />
      {glasses && (
        <g fill="none" stroke={C.n900} strokeWidth={0.9}>
          <circle cx={4.5} cy={-104} r={3.2} />
          <circle cx={-3.5} cy={-104} r={3.2} />
          <path d="M-0.3,-104 H1.3" />
        </g>
      )}
      {children}
      {/* tay trước */}
      <path d={front} fill="none" stroke={shirt} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx2} cy={hy2} r={4.2} fill={skin} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Đồ vật                                                              */
/* ------------------------------------------------------------------ */

/** Điện thoại; children vẽ trong màn hình theo toạ độ (0,0) = góc trên-trái màn hình. */
export function Phone({
  x,
  y,
  w = 70,
  h = 136,
  rotate = 0,
  screen = C.white,
  children,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  rotate?: number;
  screen?: string;
  children?: ReactNode;
}) {
  return (
    <g transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x + 3} y={y + 5} width={w} height={h} rx={w * 0.16} fill="rgba(28,42,42,0.15)" />
      <rect x={x} y={y} width={w} height={h} rx={w * 0.16} fill={C.n900} />
      <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={w * 0.11} fill={screen} />
      <rect x={x + w / 2 - 9} y={y + 7} width={18} height={4} rx={2} fill={C.n900} />
      <g transform={`translate(${x + 4} ${y + 14})`}>{children}</g>
    </g>
  );
}

/** Xe tải nhỏ Aura Vault (đầu xe bên phải). x,y = điểm chạm đất bánh sau. */
export function Truck({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={45} cy={2} rx={70} ry={5} fill="rgba(28,42,42,0.12)" />
      <rect x={-22} y={-74} width={100} height={62} rx={6} fill={C.white} stroke={C.n200} strokeWidth={1.5} />
      <rect x={-22} y={-30} width={100} height={8} fill={C.p700} />
      {/* logo */}
      <rect x={-6} y={-62} width={18} height={18} rx={5} fill={C.p700} />
      <path d="M3,-58 l6,3.4 v6.8 l-6,3.4 l-6,-3.4 v-6.8z" fill="none" stroke={C.white} strokeWidth={1.6} strokeLinejoin="round" />
      <text x={17} y={-49} fontSize={10} fontWeight={800} fill={C.p700}>
        Aura Vault
      </text>
      <path d="M78,-56 H100 Q108,-56 112,-46 L118,-30 V-12 H78Z" fill={C.p600} />
      <path d="M84,-50 H99 Q104,-50 107,-42 L110,-34 H84Z" fill={C.p100} />
      <rect x={112} y={-24} width={8} height={5} rx={1.5} fill={C.a300} />
      <rect x={-24} y={-14} width={146} height={6} rx={3} fill={C.n900} opacity={0.85} />
      {[0, 96].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-6} r={11} fill={C.n900} />
          <circle cx={cx} cy={-6} r={4.5} fill={C.n200} />
        </g>
      ))}
    </g>
  );
}

/** Bảng điện tử nhỏ hiện nhiệt độ/độ ẩm. */
export function Hygrometer({ x, y, s = 1, temp = "26°C", hum = "55%" }: { x: number; y: number; s?: number; temp?: string; hum?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={0} y={0} width={54} height={36} rx={7} fill={C.white} stroke={C.n200} strokeWidth={1.5} />
      <rect x={4} y={4} width={46} height={28} rx={4} fill={C.p900} />
      <path d="M11,11 c0,0 -4,5 -4,7.5 a4,4 0 0 0 8,0 c0,-2.5 -4,-7.5 -4,-7.5z" fill={C.p300} />
      <text x={19} y={18} fontSize={9} fontWeight={800} fill={C.white}>
        {hum}
      </text>
      <text x={19} y={28} fontSize={7} fontWeight={700} fill={C.p300}>
        {temp}
      </text>
      <circle cx={46} cy={9} r={1.8} fill="#4ade80" />
    </g>
  );
}

/** Huy hiệu tròn có dấu tích (xác nhận/an toàn). */
export function CheckBadge({ x, y, r = 12, color = C.ok }: { x: number; y: number; r?: number; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 3} fill={C.white} />
      <circle cx={x} cy={y} r={r} fill={color} />
      <path d={`M${x - r * 0.42},${y} l${r * 0.3},${r * 0.32} l${r * 0.55},-${r * 0.62}`} fill="none" stroke={C.white} strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Bong bóng thoại/nhãn nhỏ nổi. */
export function Tag({ x, y, text, color = C.p700, fg = C.white, size = 8 }: { x: number; y: number; text: string; color?: string; fg?: string; size?: number }) {
  const w = text.length * size * 0.58 + 14;
  return (
    <g>
      <rect x={x} y={y} width={w} height={size + 9} rx={(size + 9) / 2} fill={color} />
      <text x={x + 7} y={y + size + 2.5} fontSize={size} fontWeight={800} fill={fg}>
        {text}
      </text>
    </g>
  );
}

/** Cuộn màng PE/băng keo nhỏ. */
export function TapeRoll({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={10} ry={4} fill={C.cartonSide} />
      <rect x={-10} y={-8} width={20} height={8} fill={C.tape} />
      <ellipse cx={0} cy={-8} rx={10} ry={4} fill={C.cartonTop} />
      <ellipse cx={0} cy={-8} rx={4.5} ry={1.8} fill={C.cartonSide} />
    </g>
  );
}

/** Lấp lánh trang trí. */
export function Sparkle({ x, y, s = 1, color = C.a500 }: { x: number; y: number; s?: number; color?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,-7 Q1,-1 7,0 Q1,1 0,7 Q-1,1 -7,0 Q-1,-1 0,-7Z" fill={color} />;
}
