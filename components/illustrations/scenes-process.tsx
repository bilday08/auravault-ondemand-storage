/* Quy trình, phân khúc, đánh giá — mỗi hàm là 1 hình minh hoạ; xem quy ước trong ./kit.tsx */
import type { ReactNode } from "react";
import { Box, C, CheckBadge, Door, Frame, Person, Phone, Plant, Rack, Room, Scene, Shadow, Sparkle, Tag, Truck, Window } from "./kit";

/* ------------------------------------------------------------------ */
/* Chi tiết riêng của nhóm hình này                                    */
/* ------------------------------------------------------------------ */

/** Màng PE phủ ngoài một vật (khung bo góc trong mờ + vệt sáng). */
function Film({ x, y, w, h, r = 12 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={C.film} stroke={C.p300} strokeWidth={1.2} />
      <path
        d={`M${x + 6},${y + h * 0.22} Q${x + w / 2},${y + h * 0.12} ${x + w - 6},${y + h * 0.26} M${x + 4},${y + h * 0.55} Q${x + w / 2},${y + h * 0.45} ${x + w - 4},${y + h * 0.6} M${x + 8},${y + h * 0.86} Q${x + w / 2},${y + h * 0.78} ${x + w - 8},${y + h * 0.88}`}
        fill="none"
        stroke={C.white}
        strokeWidth={2}
        opacity={0.85}
      />
    </g>
  );
}

/** Sofa (y = mặt sàn). */
function Sofa({ x, y, w = 110, color = C.a500, dark = C.a600, wrapped = true }: { x: number; y: number; w?: number; color?: string; dark?: string; wrapped?: boolean }) {
  return (
    <g>
      <Shadow x={x + w / 2} y={y + 1} w={w * 0.95} />
      <rect x={x + 10} y={y - 52} width={w - 20} height={30} rx={9} fill={color} />
      <rect x={x + 6} y={y - 28} width={w - 12} height={22} rx={6} fill={color} />
      <rect x={x + 10} y={y - 30} width={(w - 20) / 2 - 2} height={6} rx={3} fill={dark} opacity={0.35} />
      <rect x={x + w / 2 + 1} y={y - 30} width={(w - 20) / 2 - 2} height={6} rx={3} fill={dark} opacity={0.35} />
      <rect x={x} y={y - 38} width={16} height={34} rx={7} fill={dark} />
      <rect x={x + w - 16} y={y - 38} width={16} height={34} rx={7} fill={dark} />
      <rect x={x + 8} y={y - 6} width={5} height={6} fill={C.woodDark} />
      <rect x={x + w - 13} y={y - 6} width={5} height={6} fill={C.woodDark} />
      {wrapped && <Film x={x - 4} y={y - 58} w={w + 8} h={56} r={14} />}
    </g>
  );
}

/** Tủ áo gỗ 2 cánh (y = mặt sàn); wrap = tỉ lệ phần dưới đã bọc màng. */
function Wardrobe({ x, y, w = 72, h = 140, wrap = 0 }: { x: number; y: number; w?: number; h?: number; wrap?: number }) {
  const top = y - h;
  return (
    <g>
      <Shadow x={x + w / 2} y={y + 1} w={w * 1.05} />
      <rect x={x - 3} y={top - 6} width={w + 6} height={8} rx={2} fill={C.woodDark} />
      <rect x={x} y={top} width={w} height={h - 6} fill={C.wood} />
      <rect x={x + 5} y={top + 6} width={w / 2 - 7} height={h - 22} rx={2} fill="rgba(255,255,255,0.1)" />
      <rect x={x + w / 2 + 2} y={top + 6} width={w / 2 - 7} height={h - 22} rx={2} fill="rgba(255,255,255,0.1)" />
      <rect x={x + w / 2 - 0.75} y={top} width={1.5} height={h - 6} fill={C.woodDark} />
      <rect x={x + w / 2 - 6} y={top + h * 0.42} width={2.5} height={14} rx={1} fill={C.a300} />
      <rect x={x + w / 2 + 3.5} y={top + h * 0.42} width={2.5} height={14} rx={1} fill={C.a300} />
      <rect x={x + 4} y={y - 6} width={6} height={6} fill={C.woodDark} />
      <rect x={x + w - 10} y={y - 6} width={6} height={6} fill={C.woodDark} />
      {wrap > 0 && <Film x={x - 5} y={y - h * wrap - 2} w={w + 10} h={h * wrap} r={6} />}
    </g>
  );
}

/** Cuộn màng PE dựng đứng (x,y = tâm đáy). */
function FilmRoll({ x, y, h = 38 }: { x: number; y: number; h?: number }) {
  return (
    <g>
      <rect x={x - 3} y={y - h - 6} width={6} height={h + 12} rx={2} fill={C.cartonSide} />
      <rect x={x - 9} y={y - h} width={18} height={h} fill={C.p100} />
      <rect x={x - 9} y={y - h} width={6} height={h} fill={C.white} opacity={0.6} />
      <ellipse cx={x} cy={y - h} rx={9} ry={3} fill={C.p200} />
      <ellipse cx={x} cy={y - h} rx={3} ry={1.2} fill={C.cartonSide} />
      <ellipse cx={x} cy={y} rx={9} ry={3} fill={C.p300} />
    </g>
  );
}

/** Thang chữ A (x = đỉnh, y = mặt sàn). */
function Ladder({ x, y, h = 112, spread = 26 }: { x: number; y: number; h?: number; spread?: number }) {
  const top = y - h;
  const rungs = [0.28, 0.5, 0.72, 0.92];
  return (
    <g stroke={C.n400} strokeLinecap="round">
      <path d={`M${x},${top} L${x - spread},${y}`} strokeWidth={5} />
      <path d={`M${x + 6},${top} L${x + spread + 4},${y}`} strokeWidth={5} />
      {rungs.map((t) => (
        <path key={t} d={`M${x - spread * t + 1},${top + h * t} L${x + 6 + (spread - 2) * t - 1},${top + h * t}`} strokeWidth={3} />
      ))}
      <rect x={x - 5} y={top - 5} width={16} height={7} rx={2} fill={C.n400} stroke="none" />
    </g>
  );
}

/** Thùng sơn (x = tâm, y = đáy). */
function PaintBucket({ x, y, color = C.p500 }: { x: number; y: number; color?: string }) {
  return (
    <g>
      <Shadow x={x} y={y + 1} w={30} />
      <path d={`M${x - 13},${y - 26} L${x - 11},${y} H${x + 11} L${x + 13},${y - 26}Z`} fill={C.white} />
      <rect x={x - 12.5} y={y - 18} width={25} height={8} fill={color} />
      <ellipse cx={x} cy={y - 26} rx={13} ry={3.5} fill={color} />
      <path d={`M${x + 6},${y - 26} q2,6 0,10 q-2,-3 0,-10z`} fill={color} />
      <path d={`M${x - 12},${y - 26} Q${x},${y - 46} ${x + 12},${y - 26}`} fill="none" stroke={C.n400} strokeWidth={1.5} />
    </g>
  );
}

/** Khung giường trống (y = mặt sàn). */
function BedFrame({ x, y, w = 120 }: { x: number; y: number; w?: number }) {
  return (
    <g>
      <Shadow x={x + w / 2} y={y + 1} w={w} />
      <rect x={x} y={y - 64} width={10} height={64} rx={2} fill={C.woodDark} />
      <rect x={x + w - 8} y={y - 40} width={8} height={40} rx={2} fill={C.woodDark} />
      <rect x={x} y={y - 34} width={w} height={9} rx={2} fill={C.wood} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={x + 14 + i * ((w - 26) / 7)} y={y - 37} width={(w - 26) / 7 - 4} height={4} rx={1} fill={C.cartonTop} />
      ))}
      <rect x={x + 4} y={y - 60} width={2} height={22} fill="rgba(255,255,255,0.2)" />
    </g>
  );
}

/** Thẻ nổi (callout) nền trắng có bóng. */
function Card({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x + 2} y={y + 4} width={w} height={h} rx={10} fill="rgba(28,42,42,0.12)" />
      <rect x={x} y={y} width={w} height={h} rx={10} fill={C.white} />
      <g transform={`translate(${x} ${y})`}>{children}</g>
    </g>
  );
}

/** Nét chữ ký tay. */
function Signature({ x, y, s = 1, color = C.p700 }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0,10 C4,-4 9,-4 7,8 C6,14 12,0 15,4 C17,7 14,12 19,6 C23,1 25,9 29,5 C32,2 34,7 38,3"
      fill="none"
      stroke={color}
      strokeWidth={2 / s}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Tia quét QR từ điện thoại (px,py) tới vùng (tx, ty1..ty2). */
function ScanBeam({ px, py, tx, ty1, ty2 }: { px: number; py: number; tx: number; ty1: number; ty2: number }) {
  return (
    <g>
      <polygon points={`${px},${py - 3} ${px},${py + 3} ${tx},${ty2} ${tx},${ty1}`} fill={C.a300} opacity={0.45} />
      <path d={`M${tx},${ty1} L${tx},${ty2}`} stroke={C.a500} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

/** Khung ngoặc vuông nhấn mạnh (vùng được quét). */
function Brackets({ x, y, s, color = C.a500 }: { x: number; y: number; s: number; color?: string }) {
  const l = s * 0.3;
  return (
    <path
      d={`M${x},${y + l} V${y} H${x + l} M${x + s - l},${y} H${x + s} V${y + l} M${x + s},${y + s - l} V${y + s} H${x + s - l} M${x + l},${y + s} H${x} V${y + s - l}`}
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  );
}

/** Điện thoại nhỏ cầm trên tay (vẽ trong toạ độ cục bộ của Person). */
function HandPhone({ x, y, w = 11, h = 18 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2.2} fill={C.n900} />
      <rect x={x + 1.4} y={y + 1.6} width={w - 2.8} height={h - 3.4} rx={1.2} fill={C.p300} />
    </g>
  );
}

/** Mặt tiền nhà phố (x = mép trái, y = mặt đất). */
function TownHouse({ x, y, w = 150, h = 186 }: { x: number; y: number; w?: number; h?: number }) {
  const top = y - h;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={C.a100} />
      <rect x={x - 6} y={top - 10} width={w + 12} height={12} rx={2} fill={C.p700} />
      <rect x={x} y={top + 2} width={w} height={4} fill="rgba(0,0,0,0.06)" />
      {/* tầng 1: cửa sổ + ban công */}
      <Window x={x + 26} y={top + 18} w={w - 52} h={44} sky={C.p100} />
      <rect x={x - 4} y={top + 76} width={w + 8} height={6} rx={1} fill={C.n200} />
      <g stroke={C.p800} strokeWidth={2}>
        <path d={`M${x + 4},${top + 62} H${x + w - 4}`} strokeWidth={3} />
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M${x + 8 + i * ((w - 16) / 10)},${top + 62} V${top + 76}`} />
        ))}
      </g>
      <Plant x={x + 18} y={top + 76} s={0.45} />
      {/* biển số nhà */}
      <rect x={x + w - 30} y={top + 92} width={22} height={13} rx={2} fill={C.info} />
      <text x={x + w - 19} y={top + 101.5} textAnchor="middle" fontSize={7.5} fontWeight={800} fill={C.white}>
        24
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Hình                                                                */
/* ------------------------------------------------------------------ */

/** Trang chủ: kệ kho cao, khô ráo; nhân viên quét mã QR thùng bằng điện thoại. */
export function HomeShelves() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n200} floorY={210} />
      {/* biển khu kho */}
      <g>
        <rect x={286} y={30} width={62} height={22} rx={5} fill={C.p700} />
        <text x={317} y={45} textAnchor="middle" fontSize={10} fontWeight={800} fill={C.white}>
          KHU B
        </text>
      </g>
      <path d="M-200,226 H600" stroke={C.a500} strokeWidth={3} strokeDasharray="10 8" />
      <Rack
        x={62}
        y={216}
        w={150}
        h={196}
        rows={[
          [{ w: 50, h: 42, qr: true, label: "B-01" }, { w: 42, h: 40, kind: "teal", qr: true }, { w: 36, h: 34 }],
          [{ w: 44, h: 40, kind: "teal", qr: true }, { w: 50, h: 44, qr: true, seal: true }, { w: 34, h: 32, kind: "teal" }],
          [{ w: 48, h: 40, qr: true }, { w: 40, h: 36, kind: "teal", qr: true }, { w: 36, h: 32 }],
        ]}
      />
      <ScanBeam px={246} py={127} tx={166} ty1={120} ty2={140} />
      <Brackets x={148} y={120} s={20} />
      <Person x={292} y={220} flip pose="point" uniform hair="cap" skin={C.skin2}>
        <HandPhone x={37} y={-103} />
      </Person>
      <Tag x={228} y={64} text="Đã quét · Kệ B-02" size={7.5} />
      <Sparkle x={178} y={108} s={0.7} />
    </Scene>
  );
}

/** Phân khúc sửa nhà: phòng khách đang sơn sửa, sofa & tủ đã bọc màng PE, thùng xếp gọn. */
export function SegRenovation() {
  return (
    <Scene>
      <Room wall={C.n150} floor={C.n200} />
      {/* phần tường đã sơn mới (mép lăn sơn) */}
      <path d="M232,-1200 H1600 V191 H232 Q226,170 234,150 Q240,128 230,108 Q224,86 234,62 Q240,40 230,20 Z" fill={C.p50} />
      {/* bạt phủ sàn */}
      <path d="M150,198 L380,198 L392,222 L140,222Z" fill={C.n100} />
      <Sofa x={30} y={204} w={112} />
      <Box x={152} y={214} w={52} h={40} label="Bếp" />
      <Box x={158} y={174} w={44} h={34} seal />
      <Ladder x={252} y={210} h={118} />
      <PaintBucket x={292} y={212} />
      <Wardrobe x={306} y={206} w={58} h={128} wrap={0.98} />
      <Tag x={58} y={112} text="Đồ đã bọc màng PE" color={C.white} fg={C.p800} size={7.5} />
    </Scene>
  );
}

/** Phân khúc sinh viên: dọn phòng trọ, khung giường trống, 5 thùng, đeo balo chuẩn bị đi. */
export function SegStudent() {
  return (
    <Scene>
      <Room wall={C.a100} floor={C.n150} />
      <rect x={-1200} y={170} width={2800} height={21} fill={C.a50} />
      <Window x={44} y={36} w={78} h={74} sky={C.p100} />
      <Frame x={150} y={46} w={36} h={28} />
      <BedFrame x={30} y={208} w={118} />
      <Box x={162} y={216} w={44} h={34} qr />
      <Box x={212} y={216} w={44} h={34} qr />
      <Box x={262} y={216} w={44} h={34} qr />
      <Box x={186} y={182} w={44} h={34} qr label="SV" />
      <Box x={236} y={182} w={44} h={34} qr />
      <Tag x={180} y={118} text="Combo SV · 5 thùng" size={7.5} />
      {/* balo phía sau lưng */}
      <rect x={321} y={124} width={38} height={42} rx={9} fill={C.p700} />
      <Person x={340} y={216} flip pose="hold" hair="short" skin={C.skin2} top={C.a500} bottom={C.n600}>
        <path d="M-9,-92 L-10,-64 M9,-92 L10,-64" stroke={C.p800} strokeWidth={3} strokeLinecap="round" />
      </Person>
    </Scene>
  );
}

/** Bước 1 – Đặt lịch: tay cầm điện thoại, màn hình chọn số thùng, ngày & khung giờ. */
export function StepBooking() {
  const days = Array.from({ length: 21 }, (_, i) => i);
  return (
    <Scene>
      <Room wall={C.p100} floorY={2000} baseboard={false} />
      <circle cx={92} cy={70} r={46} fill={C.p200} opacity={0.6} />
      <circle cx={320} cy={182} r={58} fill={C.p200} opacity={0.6} />
      {/* tay (phía sau điện thoại) */}
      <path d="M340,330 L262,206" stroke={C.a300} strokeWidth={42} strokeLinecap="round" />
      <ellipse cx={244} cy={192} rx={30} ry={24} fill={C.skin2} />
      {[118, 136, 154].map((fy) => (
        <rect key={fy} x={136} y={fy} width={22} height={13} rx={6.5} fill={C.skin2} />
      ))}
      <Phone x={148} y={22} w={104} h={200}>
        <text x={8} y={8} fontSize={8.5} fontWeight={800} fill={C.n900}>
          Đặt lịch lấy đồ
        </text>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={8 + i * 21} y={13} width={18} height={3} rx={1.5} fill={i < 3 ? C.p700 : C.n200} />
        ))}
        {/* số thùng */}
        <rect x={6} y={22} width={84} height={28} rx={6} fill={C.p50} />
        <text x={11} y={32} fontSize={6} fontWeight={600} fill={C.n600}>
          Số thùng
        </text>
        <text x={11} y={44} fontSize={9.5} fontWeight={800} fill={C.n900}>
          8 thùng
        </text>
        <circle cx={63} cy={36} r={7} fill={C.white} stroke={C.p300} />
        <path d="M60,36 h6" stroke={C.p700} strokeWidth={1.6} strokeLinecap="round" />
        <circle cx={80} cy={36} r={7} fill={C.p700} />
        <path d="M77,36 h6 M80,33 v6" stroke={C.white} strokeWidth={1.6} strokeLinecap="round" />
        {/* lịch */}
        <rect x={6} y={56} width={84} height={56} rx={6} fill={C.white} stroke={C.n200} />
        <text x={11} y={66} fontSize={6.5} fontWeight={800} fill={C.n900}>
          Tháng 12
        </text>
        {days.map((i) => {
          const cx = 14 + (i % 7) * 11.3;
          const cy = 76 + Math.floor(i / 7) * 11.5;
          return i === 9 ? (
            <g key={i}>
              <circle cx={cx} cy={cy} r={5.6} fill={C.p700} />
              <text x={cx} y={cy + 2} textAnchor="middle" fontSize={5.2} fontWeight={800} fill={C.white}>
                12
              </text>
            </g>
          ) : (
            <circle key={i} cx={cx} cy={cy} r={3.2} fill={i < 3 ? C.n100 : C.n150} />
          );
        })}
        {/* khung giờ */}
        <rect x={6} y={118} width={40} height={14} rx={7} fill={C.p700} />
        <text x={26} y={127.5} textAnchor="middle" fontSize={6.2} fontWeight={800} fill={C.white}>
          8–10h
        </text>
        <rect x={50} y={118} width={40} height={14} rx={7} fill={C.white} stroke={C.n200} />
        <text x={70} y={127.5} textAnchor="middle" fontSize={6.2} fontWeight={700} fill={C.n600}>
          14–16h
        </text>
        <rect x={6} y={146} width={84} height={22} rx={6} fill={C.a500} />
        <text x={48} y={160} textAnchor="middle" fontSize={8} fontWeight={800} fill={C.n900}>
          Đặt lịch
        </text>
      </Phone>
      {/* ngón cái phía trước */}
      <path d="M262,206 Q252,180 248,160" stroke={C.skin2} strokeWidth={13} strokeLinecap="round" fill="none" />
      <g>
        <rect x={38} y={124} width={86} height={22} rx={11} fill={C.okSoft} />
        <CheckBadge x={52} y={135} r={6.5} />
        <text x={63} y={138.5} fontSize={8} fontWeight={800} fill={C.ok}>
          Không phí ẩn
        </text>
      </g>
      <Box x={60} y={204} w={40} h={30} kind="teal" qr />
      <Sparkle x={300} y={66} s={1} />
      <Sparkle x={124} y={44} s={0.6} color={C.p500} />
    </Scene>
  );
}

/** Bước 2 – Đóng gói tận nhà: nhân viên quấn màng PE quanh tủ áo; thùng đã niêm phong bên cạnh. */
export function StepPacking() {
  return (
    <Scene>
      <Room wall={C.n150} floor={C.n200} />
      <Window x={40} y={40} w={70} h={78} sky={C.p50} />
      <Plant x={374} y={202} s={0.9} />
      <Box x={44} y={214} w={62} h={46} label="Quần áo" qr />
      <Box x={52} y={168} w={48} h={34} kind="teal" seal />
      <Wardrobe x={150} y={206} w={78} h={146} wrap={0.62} />
      {/* màng PE kéo từ cuộn sang tủ */}
      <polygon points="228,116 252,126 252,160 228,170" fill={C.film} stroke={C.p300} strokeWidth={1} />
      <Person x={290} y={216} flip pose="reach" uniform hair="cap" skin={C.skin3} />
      <FilmRoll x={252} y={162} h={40} />
      <Tag x={150} y={30} text="Bọc màng PE" color={C.white} fg={C.p800} size={7.5} />
      <Sparkle x={140} y={96} s={0.7} />
    </Scene>
  );
}

/** Bước 3 – Theo dõi qua app: màn hình "Kho của tôi" với ảnh từng thùng và độ ẩm kho. */
export function StepApp() {
  const tiles = [
    { x: 6, y: 62, tint: C.p100, kind: "carton" as const },
    { x: 53, y: 62, tint: C.a100, kind: "teal" as const },
    { x: 6, y: 102, tint: C.n150, kind: "carton" as const },
    { x: 53, y: 102, tint: C.p100, kind: "carton" as const },
    { x: 6, y: 142, tint: C.a100, kind: "teal" as const },
    { x: 53, y: 142, tint: C.n150, kind: "carton" as const },
  ];
  return (
    <Scene>
      <Room wall={C.p100} floorY={2000} baseboard={false} />
      <circle cx={310} cy={70} r={52} fill={C.p200} opacity={0.6} />
      <circle cx={84} cy={190} r={50} fill={C.p200} opacity={0.6} />
      {/* ảnh polaroid nổi */}
      <g transform="rotate(-9 82 150)">
        <rect x={50} y={110} width={66} height={78} rx={5} fill={C.white} />
        <rect x={56} y={116} width={54} height={46} rx={3} fill={C.a100} />
        <Box x={66} y={156} w={30} h={24} qr />
        <text x={83} y={177} textAnchor="middle" fontSize={6.2} fontWeight={800} fill={C.n600}>
          Lúc lên kệ
        </text>
      </g>
      <Phone x={146} y={18} w={110} h={206} rotate={-5}>
        <text x={8} y={8} fontSize={9.5} fontWeight={800} fill={C.n900}>
          Kho của tôi
        </text>
        <text x={8} y={18} fontSize={6} fontWeight={600} fill={C.n600}>
          8 thùng đang gửi
        </text>
        <rect x={6} y={24} width={90} height={32} rx={6} fill={C.p700} />
        <path d="M15,32 c0,0 -5,6 -5,9 a5,5 0 0 0 10,0 c0,-3 -5,-9 -5,-9z" fill={C.p300} />
        <text x={25} y={35} fontSize={5.8} fontWeight={600} fill={C.p200}>
          Độ ẩm kho
        </text>
        <text x={25} y={49} fontSize={11} fontWeight={800} fill={C.white}>
          55%
        </text>
        <text x={64} y={49} fontSize={8.5} fontWeight={800} fill={C.white}>
          26°C
        </text>
        {tiles.map((t, i) => (
          <g key={i}>
            <rect x={t.x} y={t.y} width={43} height={36} rx={5} fill={t.tint} />
            <Box x={t.x + 10} y={t.y + 31} w={20} h={15} kind={t.kind} depth={5} />
            <circle cx={t.x + 37} cy={t.y + 6} r={3} fill={C.ok} />
          </g>
        ))}
      </Phone>
      <g>
        <rect x={262} y={52} width={92} height={24} rx={12} fill={C.white} />
        <CheckBadge x={276} y={64} r={7} />
        <text x={288} y={67.5} fontSize={8} fontWeight={800} fill={C.ok}>
          Đã nhập kho
        </text>
      </g>
      <Sparkle x={290} y={108} s={0.9} />
      <Sparkle x={126} y={40} s={0.6} color={C.p500} />
    </Scene>
  );
}

/** Bước 4 – Giao trả: xe Aura Vault đỗ trước nhà phố, nhân viên trao thùng, khách kiểm tra seal. */
export function StepDelivery() {
  return (
    <Scene>
      <Room wall={C.p50} floor={C.n200} floorY={200} baseboard={false} />
      <rect x={-1200} y={200} width={2800} height={6} fill={C.n150} />
      <TownHouse x={232} y={200} w={150} h={180} />
      <Door x={278} y={118} w={54} h={82} color={C.p600} />
      <Truck x={42} y={216} s={0.8} />
      <Person x={184} y={216} pose="reach" uniform hair="cap" skin={C.skin2} />
      <Person x={262} y={216} flip pose="hold" hair="long" skin={C.skin1} top={C.a500} bottom={C.n600} />
      <Box x={206} y={162} w={38} h={30} seal qr />
      <CheckBadge x={240} y={112} r={9} />
      <Sparkle x={258} y={92} s={0.7} />
    </Scene>
  );
}

/** Đánh giá anh Hùng: ký biên bản điện tử trên điện thoại nhân viên cầm. */
export function THung() {
  return (
    <Scene>
      <Room wall={C.n100} floor={C.n150} />
      <Window x={300} y={30} w={64} h={62} sky={C.p50} />
      <Sofa x={268} y={204} w={112} color={C.p500} dark={C.p600} />
      <Card x={36} y={26} w={92} h={58}>
        <text x={8} y={13} fontSize={7} fontWeight={800} fill={C.n900}>
          Biên bản bàn giao
        </text>
        <rect x={8} y={18} width={76} height={26} rx={4} fill={C.p50} />
        <Signature x={18} y={24} s={1.1} />
        <rect x={8} y={48} width={40} height={4} rx={2} fill={C.n200} />
        <CheckBadge x={80} y={47} r={6} />
      </Card>
      <Person x={128} y={216} pose="reach" uniform hair="cap" skin={C.skin2} />
      <Phone x={152} y={108} w={40} h={70} rotate={8}>
        <rect x={3} y={6} width={26} height={30} rx={3} fill={C.p50} />
        <Signature x={6} y={14} s={0.5} />
        <rect x={5} y={42} width={22} height={7} rx={3} fill={C.a500} />
      </Phone>
      <Person x={236} y={216} flip pose="point" hair="short" glasses skin={C.skin3} top={C.a300} bottom={C.n600} />
      <Sparkle x={210} y={100} s={0.7} />
    </Scene>
  );
}

/** Đánh giá Minh: nhân viên giao lại 1 thùng tài liệu tận cửa nhà. */
export function TMinh() {
  return (
    <Scene>
      <Room wall={C.a100} floor={C.n200} floorY={200} />
      <rect x={-1200} y={200} width={2800} height={6} fill={C.n150} />
      <Truck x={-36} y={218} s={0.85} />
      {/* khung cửa mở */}
      <rect x={254} y={70} width={72} height={130} rx={3} fill={C.white} />
      <rect x={260} y={76} width={60} height={124} fill={C.p800} />
      <rect x={260} y={76} width={14} height={124} fill={C.wood} />
      <Plant x={350} y={204} s={0.85} />
      <Person x={296} y={216} flip pose="hold" hair="side" skin={C.skin1} top={C.p300} bottom={C.denim} />
      <Person x={196} y={216} pose="reach" uniform hair="cap" skin={C.skin3} />
      <Box x={222} y={162} w={48} h={32} kind="teal" label="Tài liệu" seal />
      <Tag x={168} y={56} text="Giao trong 24h" size={7.5} />
    </Scene>
  );
}

/** Đánh giá Thảo: nhóm sinh viên bàn giao nhiều thùng tại hành lang dãy trọ, nhân viên quét QR. */
export function TThao() {
  return (
    <Scene>
      <Room wall={C.a100} floor={C.n150} />
      <rect x={-1200} y={170} width={2800} height={21} fill={C.a50} />
      <Door x={30} y={80} w={48} h={116} color={C.p600} number="P.105" />
      <Door x={318} y={80} w={48} h={116} color={C.p600} number="P.106" />
      {/* chồng thùng */}
      <Box x={92} y={216} w={30} h={24} kind="teal" qr />
      <Box x={128} y={216} w={34} h={28} qr />
      <Box x={166} y={216} w={34} h={28} qr />
      <Box x={204} y={216} w={34} h={28} qr />
      <Box x={242} y={216} w={34} h={28} kind="teal" qr />
      <Box x={146} y={188} w={34} h={28} qr />
      <Box x={184} y={188} w={34} h={28} qr />
      <Box x={222} y={188} w={34} h={28} qr />
      <Box x={164} y={160} w={34} h={28} qr />
      <Box x={202} y={160} w={34} h={28} kind="teal" qr />
      <Box x={182} y={132} w={34} h={28} qr label="16" />
      <Tag x={92} y={64} text="16 thùng · nhóm trọ" size={7.5} />
      <Person x={52} y={218} s={0.88} pose="wave" hair="ponytail" skin={C.skin1} top={C.a500} bottom={C.denim} />
      <Person x={90} y={220} s={0.84} pose="stand" hair="short" skin={C.skin2} top={C.p300} bottom={C.n600} />
      <ScanBeam px={286} py={140} tx={232} ty1={160} ty2={176} />
      <Person x={322} y={220} s={0.9} flip pose="point" uniform hair="cap" skin={C.skin2}>
        <HandPhone x={37} y={-103} />
      </Person>
      <Person x={364} y={220} s={0.86} flip pose="stand" hair="long" skin={C.skin1} top={C.a300} bottom={C.n600} skirt />
    </Scene>
  );
}
