/* An toàn, niêm phong, đánh giá — mỗi hàm là 1 hình minh hoạ; xem quy ước trong ./kit.tsx */
import type { ReactNode } from "react";
import { Box, C, CheckBadge, Door, Frame, Hygrometer, Person, Phone, Plant, QR, Rack, Room, Scene, Seal, Shadow, Sparkle, Tag, Window } from "./kit";

/* ------------------------------------------------------------------ */
/* Chi tiết riêng của nhóm hình này                                    */
/* ------------------------------------------------------------------ */

/**
 * Bàn tay cận cảnh (nhìn mu bàn tay), gốc toạ độ = cổ tay, ngón tay chỉ về +x.
 * rotate: xoay quanh cổ tay; mirror: lật ngón cái sang phía dưới/trên.
 */
function Hand({
  x,
  y,
  s = 1,
  rotate = 0,
  mirror = false,
  skin = C.skin2,
  sleeve = C.p700,
  cuff = C.p800,
}: {
  x: number;
  y: number;
  s?: number;
  rotate?: number;
  mirror?: boolean;
  skin?: string;
  sleeve?: string;
  cuff?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s} ${mirror ? -s : s})`}>
      <rect x={-300} y={-14} width={294} height={28} rx={7} fill={sleeve} />
      <rect x={-13} y={-15} width={9} height={30} rx={3} fill={cuff} />
      {/* ngón tay */}
      <rect x={8} y={-11.5} width={29} height={6.4} rx={3.2} fill={skin} />
      <rect x={8} y={-5.6} width={32} height={6.4} rx={3.2} fill={skin} />
      <rect x={8} y={0.3} width={30} height={6.2} rx={3.1} fill={skin} />
      <rect x={8} y={6} width={25} height={5.8} rx={2.9} fill={skin} />
      {/* lòng bàn tay */}
      <rect x={-6} y={-12.5} width={30} height={25} rx={10} fill={skin} />
      <path d="M24,-5.4 H36 M24,0.4 H35 M24,6.2 H31" stroke={C.skin3} strokeWidth={0.9} strokeLinecap="round" opacity={0.7} />
      {/* ngón cái */}
      <rect x={6} y={-20} width={21} height={8} rx={4} transform="rotate(14 6 -16)" fill={skin} />
    </g>
  );
}

/** Ghế sofa nhìn chính diện. x,y = góc dưới-trái (chân ghế chạm sàn). */
function Sofa({ x, y, w = 170, color = C.p300, dark = C.p500 }: { x: number; y: number; w?: number; color?: string; dark?: string }) {
  return (
    <g>
      <Shadow x={x + w / 2} y={y} w={w + 10} />
      <rect x={x + 10} y={y - 76} width={w - 20} height={44} rx={12} fill={dark} />
      <rect x={x + 18} y={y - 70} width={(w - 40) / 2} height={32} rx={9} fill={color} />
      <rect x={x + 22 + (w - 40) / 2} y={y - 70} width={(w - 40) / 2} height={32} rx={9} fill={color} />
      <rect x={x + 8} y={y - 40} width={w - 16} height={26} rx={8} fill={color} />
      <rect x={x} y={y - 54} width={22} height={46} rx={9} fill={dark} />
      <rect x={x + w - 22} y={y - 54} width={22} height={46} rx={9} fill={dark} />
      <rect x={x + 10} y={y - 9} width={6} height={9} rx={2} fill={C.woodDark} />
      <rect x={x + w - 16} y={y - 9} width={6} height={9} rx={2} fill={C.woodDark} />
    </g>
  );
}

/** Một khung hình camera giám sát (cảnh kho thu nhỏ). */
function Feed({ x, y, w, h, n, variant = 0 }: { x: number; y: number; w: number; h: number; n: number; variant?: number }) {
  const cols = variant % 2 === 0 ? [0.12, 0.55] : [0.3, 0.72];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill={C.p800} />
      <rect x={x} y={y + h - 12} width={w} height={12} fill={C.p700} />
      {cols.map((c) => {
        const rx = x + w * c;
        return (
          <g key={c}>
            <rect x={rx} y={y + 8} width={2.5} height={h - 14} fill={C.p500} />
            <rect x={rx + 24} y={y + 8} width={2.5} height={h - 14} fill={C.p500} />
            {[0.42, 0.78].map((ly) => (
              <g key={ly}>
                <rect x={rx + 4} y={y + h * ly - 8} width={8} height={8} fill={C.carton} opacity={0.85} />
                <rect x={rx + 13} y={y + h * ly - 6} width={8} height={6} fill={C.cartonTop} opacity={0.85} />
                <rect x={rx} y={y + h * ly} width={27} height={2} fill={C.a600} />
              </g>
            ))}
          </g>
        );
      })}
      <text x={x + 4} y={y + 9} fontSize={6} fontWeight={800} fill={C.white}>
        {`CAM 0${n}`}
      </text>
      <circle cx={x + w - 6} cy={y + 6} r={2.2} fill={C.red} />
    </g>
  );
}

/** Đầu dò khói gắn trần. */
function SmokeDetector({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 12} y={y} width={24} height={5} rx={1.5} fill={C.white} />
      <ellipse cx={x} cy={y + 6} rx={17} ry={6.5} fill={C.white} stroke={C.n200} strokeWidth={1.2} />
      <path d={`M${x - 8},${y + 6} H${x + 4}`} stroke={C.n200} strokeWidth={1.5} strokeLinecap="round" />
      <circle cx={x + 9} cy={y + 6} r={1.8} fill={C.red} />
    </g>
  );
}

/** Đầu phun nước chữa cháy treo dưới ống. */
function Sprinkler({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 2.5} y={y} width={5} height={8} fill={C.n400} />
      <path d={`M${x - 8},${y + 10} H${x + 8}`} stroke={C.n400} strokeWidth={2.5} strokeLinecap="round" />
      <path d={`M${x - 5},${y + 16} l-3,5 M${x},${y + 17} v6 M${x + 5},${y + 16} l3,5`} stroke={C.p300} strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
}

/** Bong bóng chat (xanh, không logo), đuôi chỉ xuống-trái. */
function ChatBubble({ x, y, w, h = 30, children }: { x: number; y: number; w: number; h?: number; children: ReactNode }) {
  return (
    <g>
      <path d={`M${x + 14},${y + h - 1} L${x + 4},${y + h + 12} L${x + 26},${y + h - 1}Z`} fill={C.info} />
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={C.info} />
      {children}
    </g>
  );
}

/** Kệ ngang chạy tràn khung (thanh dầm). */
function Beam({ y, h = 10 }: { y: number; h?: number }) {
  return <rect x={-1200} y={y} width={2800} height={h} fill={C.a600} />;
}

/* ------------------------------------------------------------------ */
/* An toàn & bảo quản                                                  */
/* ------------------------------------------------------------------ */

/** Khu kho máy lạnh chống ẩm: máy lạnh thổi gió mát, đồng hồ độ ẩm lớn, kệ hồ sơ. */
export function SafeHumidity() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n200} floorY={212} />
      <rect x={-1200} y={150} width={2800} height={57} fill={C.p50} opacity={0.6} />
      {/* máy lạnh */}
      <g>
        <rect x={56} y={22} width={132} height={40} rx={12} fill={C.white} stroke={C.n200} strokeWidth={1.5} />
        <rect x={64} y={50} width={116} height={6} rx={3} fill={C.n200} />
        <rect x={70} y={32} width={40} height={4} rx={2} fill={C.n150} />
        <circle cx={174} cy={34} r={2.6} fill={C.p500} />
      </g>
      {/* luồng gió mát */}
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${80 + i * 28},66 q9,10 0,20 q-9,10 0,20`}
          fill="none"
          stroke={C.p300}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="9 7"
        />
      ))}
      <Sparkle x={200} y={80} s={0.9} color={C.p300} />
      <Sparkle x={48} y={84} s={0.6} color={C.p300} />
      <Hygrometer x={60} y={114} s={2.15} />
      <Tag x={74} y={192} text="Khu chống ẩm" size={7.5} />
      <Rack
        x={222}
        y={218}
        w={136}
        h={190}
        rows={[
          [{ w: 44, h: 32, kind: "teal", label: "Hồ sơ" }, { w: 40, h: 30, kind: "teal", qr: true }, { w: 30, h: 26 }],
          [{ w: 46, h: 32, kind: "teal", label: "Giấy tờ" }, { w: 38, h: 30, qr: true }, { w: 30, h: 28, kind: "teal" }],
          [{ w: 40, h: 30, kind: "teal", qr: true }, { w: 46, h: 32, kind: "teal", label: "Ảnh cũ" }],
        ]}
      />
    </Scene>
  );
}

/** Camera 24/7: màn hình giám sát 4 khung, camera bán cầu trên trần đang ghi. */
export function SafeCamera() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n200} floorY={204} />
      <rect x={-1200} y={-1200} width={2800} height={1214} fill={C.n150} />
      <rect x={-1200} y={12} width={2800} height={3} fill={C.n200} />
      {/* camera bán cầu */}
      <g>
        <rect x={327} y={14} width={12} height={8} fill={C.n400} />
        <rect x={313} y={20} width={40} height={5} rx={2} fill={C.n200} />
        <path d="M315,25 A18,18 0 0 0 351,25Z" fill={C.n900} />
        <circle cx={336} cy={33} r={5} fill={C.p600} />
        <circle cx={337.5} cy={31.5} r={1.6} fill={C.white} />
        <path d="M318,48 L286,120 H380 L350,48Z" fill={C.white} opacity={0.25} />
        <circle cx={300} cy={36} r={3.2} fill={C.red} />
        <text x={286} y={39} textAnchor="end" fontSize={7.5} fontWeight={800} fill={C.red}>
          REC
        </text>
      </g>
      {/* bàn */}
      <Shadow x={175} y={206} w={250} o={0.08} />
      <rect x={60} y={176} width={6} height={30} fill={C.woodDark} />
      <rect x={284} y={176} width={6} height={30} fill={C.woodDark} />
      <rect x={50} y={168} width={250} height={9} rx={2} fill={C.wood} />
      {/* màn hình */}
      <rect x={168} y={156} width={18} height={9} fill={C.n600} />
      <rect x={150} y={163} width={54} height={5} rx={2.5} fill={C.n600} />
      <rect x={84} y={42} width={186} height={116} rx={7} fill={C.n900} />
      <Feed x={91} y={49} w={84} h={50} n={1} />
      <Feed x={179} y={49} w={84} h={50} n={2} variant={1} />
      <Feed x={91} y={103} w={84} h={48} n={3} variant={1} />
      <Feed x={179} y={103} w={84} h={48} n={4} />
      <rect x={214} y={162} width={58} height={6} rx={2} fill={C.n400} />
      <rect x={94} y={156} width={12} height={12} rx={2} fill={C.a500} />
      <Person x={334} y={214} s={0.92} flip pose="point" uniform hair="cap" skin={C.skin2} />
    </Scene>
  );
}

/** Hệ thống PCCC: bình chữa cháy, đầu báo khói, ống phun nước, đèn LỐI THOÁT. */
export function SafeFire() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n200} floorY={206} />
      <rect x={-1200} y={-1200} width={2800} height={1212} fill={C.n150} />
      {/* ống phun nước chữa cháy */}
      {[-40, 60, 160, 260, 360, 460].map((x) => (
        <rect key={x} x={x} y={12} width={3} height={7} fill={C.n400} />
      ))}
      <rect x={-1200} y={18} width={2800} height={6} fill={C.red} />
      <Sprinkler x={112} y={24} />
      <Sprinkler x={302} y={24} />
      <SmokeDetector x={206} y={12} />
      {/* kệ ở mép trái */}
      <Rack
        x={-104}
        y={214}
        w={124}
        h={180}
        rows={[[{ w: 40, h: 30 }, { w: 38, h: 30, kind: "teal" }, { w: 32, h: 26 }], [{ w: 40, h: 32, qr: true }, { w: 40, h: 30 }, { w: 30, h: 26, kind: "teal" }], [{ w: 44, h: 30 }, { w: 40, h: 30, kind: "teal" }]]}
      />
      {/* biển PCCC + bình chữa cháy */}
      <rect x={84} y={70} width={44} height={17} rx={3} fill={C.red} />
      <text x={106} y={82} textAnchor="middle" fontSize={9} fontWeight={800} fill={C.white}>
        PCCC
      </text>
      <g>
        <rect x={100} y={92} width={14} height={12} rx={2} fill={C.n900} />
        <path d="M100,94 L88,90" stroke={C.n900} strokeWidth={3} strokeLinecap="round" />
        <path d="M114,98 C130,104 132,140 124,160" fill="none" stroke={C.n900} strokeWidth={3.2} strokeLinecap="round" />
        <rect x={93} y={102} width={28} height={74} rx={12} fill={C.red} />
        <rect x={97} y={108} width={5} height={58} rx={2.5} fill={C.white} opacity={0.25} />
        <rect x={93} y={126} width={28} height={18} fill={C.white} />
        <rect x={98} y={131} width={18} height={2.5} rx={1} fill={C.red} />
        <rect x={98} y={136} width={12} height={2.5} rx={1} fill={C.n400} />
        <rect x={90} y={150} width={34} height={5} rx={2} fill={C.n600} />
      </g>
      {/* nút báo cháy */}
      <rect x={156} y={110} width={26} height={26} rx={4} fill={C.red} />
      <circle cx={169} cy={123} r={7} fill={C.white} />
      <circle cx={169} cy={123} r={3.5} fill={C.red} />
      {/* cửa thoát hiểm + đèn LỐI THOÁT */}
      <Door x={258} y={100} w={68} h={106} color={C.n400} />
      <rect x={240} y={54} width={104} height={30} rx={4} fill={C.ok} />
      <g stroke={C.white} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M256,66 L252,74 M256,66 L262,70 L266,66 M256,66 L254,72 L260,78 M254,72 L248,76" />
      </g>
      <circle cx={258} cy={61} r={2.6} fill={C.white} />
      <text x={270} y={73} fontSize={11} fontWeight={800} fill={C.white}>
        LỐI THOÁT
      </text>
      {/* mũi tên dẫn lối trên sàn */}
      {[170, 200, 230].map((x) => (
        <path key={x} d={`M${x},213 l9,7 l-9,7`} fill="none" stroke={C.ok} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Scene>
  );
}

/* ------------------------------------------------------------------ */
/* Niêm phong 4 bước                                                   */
/* ------------------------------------------------------------------ */

/** Cận cảnh: tay khoá seal có số in qua chốt nắp thùng nhựa. */
export function SealLock() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n150} floorY={200} />
      {/* thân thùng nhựa */}
      <polygon points="330,120 372,84 372,320 330,360" fill={C.p800} />
      <rect x={40} y={120} width={290} height={240} fill={C.p600} />
      {[72, 112, 258, 298].map((x) => (
        <rect key={x} x={x} y={146} width={7} height={220} rx={3.5} fill={C.p500} opacity={0.55} />
      ))}
      {/* nắp */}
      <polygon points="40,120 82,84 372,84 330,120" fill={C.p500} />
      <polygon points="66,112 96,92 350,92 320,112" fill={C.p300} opacity={0.3} />
      <rect x={34} y={114} width={302} height={16} rx={4} fill={C.p700} />
      {/* chốt khoá */}
      <rect x={166} y={110} width={40} height={18} rx={4} fill={C.p800} />
      <rect x={164} y={126} width={44} height={36} rx={6} fill={C.p800} />
      <circle cx={186} cy={144} r={5.5} fill={C.p900} />
      {/* dây seal + thẻ số */}
      <path d="M186,144 C180,162 184,180 198,190" fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round" />
      <circle cx={186} cy={144} r={7.5} fill="none" stroke={C.p900} strokeWidth={2} />
      <g transform="rotate(-6 250 196)">
        <rect x={190} y={180} width={20} height={26} rx={5} fill={C.red} />
        <rect x={190} y={180} width={20} height={26} rx={5} fill={C.n900} opacity={0.18} />
        <rect x={206} y={178} width={100} height={32} rx={8} fill={C.red} />
        <text x={216} y={190} fontSize={6.5} fontWeight={800} fill={C.white} opacity={0.85} letterSpacing={1}>
          SEAL
        </text>
        <text x={216} y={204.5} fontSize={14} fontWeight={800} fill={C.white} letterSpacing={1}>
          0077310
        </text>
      </g>
      <Hand x={352} y={214} s={1.45} rotate={196} mirror />
      <Tag x={52} y={38} text="Seal riêng từng thùng" size={8} />
      <Sparkle x={290} y={56} s={1} />
      <Sparkle x={316} y={70} s={0.6} color={C.white} />
    </Scene>
  );
}

/** Cận cảnh: tay dán tem mã QR lên mặt thùng. */
export function SealQr() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n150} floorY={210} />
      {/* thùng carton cận cảnh */}
      <polygon points="330,44 364,18 364,320 330,350" fill={C.cartonSide} />
      <polygon points="30,44 64,18 364,18 330,44" fill={C.cartonTop} />
      <rect x={30} y={44} width={300} height={306} fill={C.carton} />
      <polygon points="166,44 200,18 230,18 196,44" fill={C.tape} />
      <rect x={166} y={44} width={30} height={26} fill={C.tape} />
      {/* tem QR */}
      <rect x={100} y={90} width={196} height={106} rx={9} fill="rgba(28,42,42,0.14)" />
      <rect x={95} y={84} width={196} height={106} rx={9} fill={C.white} />
      <QR x={105} y={94} s={86} />
      <text x={199} y={111} fontSize={9} fontWeight={800} fill={C.p700}>
        Aura Vault
      </text>
      <text x={199} y={132} fontSize={11} fontWeight={800} fill={C.n900}>
        AV-BX-00003
      </text>
      <text x={199} y={148} fontSize={8} fontWeight={600} fill={C.n600}>
        Sách vở · Kệ B-02
      </text>
      <rect x={199} y={157} width={76} height={18} rx={9} fill={C.p100} />
      <text x={207} y={169} fontSize={7.5} fontWeight={800} fill={C.p700}>
        Quét để xem đồ
      </text>
      <Hand x={318} y={214} s={1.35} rotate={218} mirror />
      <Sparkle x={306} y={74} s={1} />
      <Sparkle x={80} y={70} s={0.6} color={C.white} />
    </Scene>
  );
}

/** Nhân viên chụp ảnh thùng bằng điện thoại — màn hình hiện khung ngắm. */
export function SealPhoto() {
  const bracket = (d: string) => <path d={d} fill="none" stroke={C.a500} strokeWidth={2.6} strokeLinecap="round" />;
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n150} floorY={184} />
      <Frame x={118} y={50} w={46} h={34} />
      <Tag x={34} y={24} text="Lưu vào Kho của tôi" size={7.5} />
      <Box x={54} y={214} w={104} h={74} label="Đồ mùa đông" qr seal />
      {/* đèn flash */}
      <Sparkle x={176} y={110} s={1.3} color={C.white} />
      <Sparkle x={44} y={128} s={0.8} color={C.a300} />
      <Sparkle x={186} y={140} s={0.6} color={C.a300} />
      {/* tay nhân viên cầm điện thoại */}
      <g transform="rotate(-7 268 124)">
        <rect x={252} y={190} width={44} height={140} rx={10} fill={C.p700} />
        <rect x={250} y={184} width={48} height={12} rx={4} fill={C.p800} />
        <rect x={236} y={146} width={64} height={54} rx={20} fill={C.skin2} />
        <Phone x={220} y={28} w={100} h={184} screen={C.n900}>
          <rect x={0} y={0} width={92} height={128} fill={C.n150} />
          <rect x={0} y={90} width={92} height={38} fill={C.n200} />
          <Box x={24} y={114} w={42} h={32} qr seal />
          {bracket("M12,74 V64 H22")}
          {bracket("M70,64 H80 V74")}
          {bracket("M12,108 V118 H22")}
          {bracket("M70,118 H80 V108")}
          <rect x={4} y={4} width={58} height={14} rx={7} fill="rgba(0,0,0,0.5)" />
          <text x={10} y={13.5} fontSize={6.5} fontWeight={800} fill={C.white}>
            Lúc đóng gói
          </text>
          <rect x={10} y={138} width={16} height={16} rx={3} fill={C.carton} />
          <circle cx={46} cy={146} r={11} fill="none" stroke={C.white} strokeWidth={2} />
          <circle cx={46} cy={146} r={8} fill={C.white} />
        </Phone>
        <rect x={208} y={150} width={26} height={11} rx={5.5} transform="rotate(-28 221 155)" fill={C.skin2} />
        {[112, 126, 140].map((fy) => (
          <rect key={fy} x={308} y={fy} width={20} height={11} rx={5.5} fill={C.skin2} />
        ))}
      </g>
    </Scene>
  );
}

/** Cảm biến độ ẩm gắn trên kệ, gửi số đo lên app. */
export function SealSensor() {
  const arc = (r: number) => {
    const cx = 238;
    const cy = 92;
    const a = Math.PI / 4;
    return `M${cx + r * Math.cos(-a)},${cy + r * Math.sin(-a)} A${r},${r} 0 0 1 ${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  };
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n200} floorY={210} />
      <Rack
        x={34}
        y={216}
        w={150}
        h={186}
        rows={[
          [{ w: 44, h: 32, qr: true }, { w: 40, h: 30, kind: "teal" }, { w: 40, h: 28 }],
          [{ w: 40, h: 30, kind: "teal", qr: true }, { w: 44, h: 32 }, { w: 38, h: 28, kind: "teal" }],
          [{ w: 46, h: 32, qr: true }, { w: 40, h: 30, kind: "teal" }],
        ]}
      />
      {/* cảm biến */}
      <g>
        <rect x={190} y={104} width={14} height={8} rx={2} fill={C.n400} />
        <rect x={228} y={72} width={3} height={18} rx={1.5} fill={C.n600} />
        <circle cx={229.5} cy={71} r={3} fill={C.n600} />
        <rect x={200} y={86} width={38} height={48} rx={8} fill={C.white} stroke={C.n200} strokeWidth={1.5} />
        <rect x={205} y={92} width={28} height={20} rx={3} fill={C.p900} />
        <text x={219} y={106} textAnchor="middle" fontSize={9} fontWeight={800} fill={C.white}>
          55%
        </text>
        <circle cx={219} cy={123} r={2.6} fill={C.ok} />
      </g>
      {[12, 21, 30].map((r) => (
        <path key={r} d={arc(r)} fill="none" stroke={C.p500} strokeWidth={2.6} strokeLinecap="round" opacity={1 - r / 60} />
      ))}
      <Phone x={280} y={42} w={84} h={160}>
        <text x={6} y={10} fontSize={6.5} fontWeight={700} fill={C.n600}>
          Khu B · Kệ 02
        </text>
        <text x={6} y={25} fontSize={7.5} fontWeight={800} fill={C.n900}>
          Độ ẩm
        </text>
        <text x={6} y={50} fontSize={22} fontWeight={800} fill={C.p700}>
          55%
        </text>
        <rect x={42} y={16} width={32} height={12} rx={6} fill={C.okSoft} />
        <text x={58} y={24.6} textAnchor="middle" fontSize={6} fontWeight={800} fill={C.ok}>
          Ổn định
        </text>
        <rect x={4} y={58} width={68} height={48} rx={6} fill={C.p50} />
        <text x={9} y={68} fontSize={5.5} fontWeight={700} fill={C.n600}>
          7 ngày
        </text>
        <path d="M9,92 L18,88 L27,94 L36,86 L45,89 L54,83 L66,86" fill="none" stroke={C.p600} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={66} cy={86} r={2.6} fill={C.a500} />
        <text x={6} y={124} fontSize={10} fontWeight={800} fill={C.n900}>
          26°C
        </text>
        <text x={36} y={124} fontSize={6} fontWeight={700} fill={C.n600}>
          Nhiệt độ
        </text>
      </Phone>
    </Scene>
  );
}

/** Thumbnail vuông: thùng nhựa "Giấy tờ" có seal đỏ trên kệ (đọc rõ ở 112×112). */
export function DocBox() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.p100} baseboard={false} />
      {/* kệ: trụ + tầng trên/dưới (chỉ lộ khi khung vuông) */}
      <rect x={10} y={-400} width={14} height={1000} fill={C.p800} />
      <rect x={376} y={-400} width={14} height={1000} fill={C.p800} />
      <Box x={44} y={8} w={110} h={64} tape={false} />
      <Box x={196} y={8} w={96} h={56} kind="teal" tape={false} />
      <Beam y={8} h={12} />
      <Box x={50} y={392} w={120} h={120} />
      <Box x={210} y={392} w={110} h={112} kind="teal" />
      {/* thùng chính */}
      <Box x={66} y={206} w={236} h={124} kind="teal" depth={48} tape={false} />
      <rect x={62} y={82} width={244} height={12} rx={3} fill={C.p700} />
      <rect x={92} y={120} width={150} height={48} rx={8} fill={C.white} />
      <text x={106} y={154} fontSize={30} fontWeight={800} fill={C.n900}>
        Giấy tờ
      </text>
      <QR x={252} y={160} s={38} />
      <Seal x={178} y={98} s={2.6} />
      <Beam y={206} h={14} />
    </Scene>
  );
}

/* ------------------------------------------------------------------ */
/* Đánh giá khách hàng                                                 */
/* ------------------------------------------------------------------ */

/** Cô Lan (56 tuổi) chỉ cho nhân viên thùng kỷ vật cần niêm phong, tại phòng khách. */
export function TLan() {
  return (
    <Scene>
      <Room wall={C.a50} floor={C.n150} />
      <Window x={30} y={40} w={62} h={74} sky={C.p50} />
      <Frame x={226} y={44} w={50} h={38} />
      <Sofa x={186} y={196} w={176} />
      <Plant x={378} y={202} s={0.85} />
      {/* bàn thấp + thùng */}
      <Shadow x={196} y={222} w={124} o={0.1} />
      <rect x={144} y={204} width={6} height={16} fill={C.woodDark} />
      <rect x={244} y={204} width={6} height={16} fill={C.woodDark} />
      <rect x={136} y={198} width={122} height={7} rx={2} fill={C.wood} />
      <Person x={112} y={234} s={1.18} pose="reach" uniform hair="cap" skin={C.skin2} />
      <Box x={152} y={198} w={78} h={54} label="Kỷ vật" qr seal />
      <CheckBadge x={246} y={126} r={8} />
      <Person x={318} y={216} flip pose="point" hair="greyBun" top={C.a600} bottom={C.n600} />
      <Sparkle x={262} y={110} s={0.7} />
    </Scene>
  );
}

/** Chú Tư (61 tuổi) nhắn tin hỗ trợ trên điện thoại, cạnh thùng giấy tờ nhà đã niêm phong. */
export function TTu() {
  return (
    <Scene>
      <Room wall={C.n100} floor={C.n150} />
      <Window x={36} y={38} w={64} h={76} sky={C.p50} />
      <Frame x={300} y={48} w={46} h={34} />
      <Person x={136} y={214} pose="phone" hair="greyShort" glasses top={C.info} bottom={C.n600} skin={C.skin2}>
        <rect x={2} y={-93} width={13} height={22} rx={2.5} fill={C.n900} />
        <rect x={3.5} y={-91} width={10} height={17} rx={1.5} fill={C.p100} />
      </Person>
      <ChatBubble x={158} y={44} w={116}>
        <text x={172} y={63} fontSize={9} fontWeight={800} fill={C.white}>
          Đã nhận, sẽ gọi lại!
        </text>
      </ChatBubble>
      {/* thùng giấy tờ nhà + bìa hồ sơ */}
      <Box x={222} y={214} w={90} h={62} kind="teal" label="Giấy tờ nhà" qr />
      <Seal x={289} y={171} s={1.5} />
      <g transform="rotate(9 338 214)">
        <rect x={318} y={160} width={42} height={54} rx={3} fill={C.a500} />
        <rect x={318} y={155} width={16} height={8} rx={2} fill={C.a500} />
        <rect x={323} y={152} width={32} height={30} rx={1.5} fill={C.white} />
        <path d="M328,160 H350 M328,166 H346" stroke={C.n200} strokeWidth={2} strokeLinecap="round" />
        <rect x={318} y={170} width={42} height={44} rx={3} fill={C.a300} />
      </g>
      <CheckBadge x={318} y={128} r={8} />
      <Plant x={28} y={204} s={0.75} />
    </Scene>
  );
}
