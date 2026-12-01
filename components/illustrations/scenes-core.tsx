import { Box, C, CheckBadge, Door, Frame, Hygrometer, Person, Plant, QR, Rack, Room, Scene, Seal, Shadow, Sparkle, Tag, TapeRoll, Window } from "./kit";

/** Trang chủ: nhân viên Aura Vault đóng gói, dán seal tại nhà khách (khách lớn tuổi đứng xem). */
export function HomePacking() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n150} />
      <Window x={34} y={42} w={72} h={82} sky={C.p50} />
      <Frame x={292} y={52} w={48} h={36} />
      <Plant x={376} y={200} s={0.9} />
      {/* ghế bành đã bọc màng PE */}
      <g>
        <Shadow x={92} y={204} w={70} />
        <rect x={58} y={150} width={66} height={44} rx={10} fill={C.a300} />
        <rect x={52} y={162} width={16} height={34} rx={7} fill={C.a500} />
        <rect x={114} y={162} width={16} height={34} rx={7} fill={C.a500} />
        <rect x={50} y={140} width={82} height={60} rx={14} fill={C.film} stroke={C.p300} strokeWidth={1.2} />
        <path d="M56,152 Q90,146 126,156 M54,174 Q92,166 128,178 M58,192 Q90,186 124,194" fill="none" stroke={C.white} strokeWidth={2} opacity={0.8} />
      </g>
      <TapeRoll x={150} y={212} s={0.9} />
      <Person x={178} y={214} pose="reach" uniform hair="cap" skin={C.skin2} />
      <Box x={206} y={216} w={66} h={46} label="Sách vở" qr />
      <Box x={212} y={170} w={54} h={38} seal />
      <CheckBadge x={286} y={128} r={9} />
      <Person x={330} y={214} s={0.96} flip hair="greyBun" top={C.a300} bottom={C.n600} pose="hold" />
      <Sparkle x={300} y={108} s={0.8} />
    </Scene>
  );
}

/** An toàn: kệ kho cao, khô ráo — thùng đặt trên kệ, không chạm sàn. */
export function SafeShelves() {
  return (
    <Scene>
      <Room wall={C.p100} floor={C.n200} floorY={210} />
      {/* đèn trần */}
      {[60, 200, 340].map((x) => (
        <g key={x}>
          <rect x={x - 26} y={4} width={52} height={6} rx={3} fill={C.white} />
          <path d={`M${x - 24},10 L${x - 44},60 H${x + 44} L${x + 24},10Z`} fill="rgba(255,255,255,0.35)" />
        </g>
      ))}
      <Rack
        x={36}
        y={216}
        w={128}
        h={186}
        rows={[
          [{ w: 40, h: 32, label: "A1", qr: true }, { w: 36, h: 32, kind: "teal" }, { w: 32, h: 26 }],
          [{ w: 36, h: 30, kind: "teal", qr: true }, { w: 40, h: 34, qr: true }, { w: 30, h: 26 }],
          [{ w: 44, h: 32, qr: true }, { w: 36, h: 28, kind: "teal" }],
        ]}
      />
      <Rack
        x={236}
        y={216}
        w={128}
        h={186}
        rows={[
          [{ w: 36, h: 30, kind: "teal" }, { w: 42, h: 34, qr: true }, { w: 30, h: 26, kind: "teal" }],
          [{ w: 40, h: 32, qr: true }, { w: 34, h: 30 }, { w: 32, h: 28, kind: "teal", qr: true }],
          [{ w: 36, h: 28 }, { w: 44, h: 32, qr: true }],
        ]}
      />
      {/* lối đi */}
      <path d="M186,216 L176,260 M214,216 L224,260" stroke={C.a500} strokeWidth={3} strokeDasharray="8 7" />
      <Hygrometer x={173} y={58} s={1} />
      <Tag x={168} y={104} text="Cách sàn 15cm" color={C.white} fg={C.p800} size={7} />
    </Scene>
  );
}

/** Đánh giá Linh: 5 thùng chuẩn dán mã QR trước cửa phòng trọ. */
export function TLinh() {
  return (
    <Scene>
      <Room wall={C.a100} floor={C.n150} />
      {/* gạch ốp chân tường */}
      <rect x={-1200} y={170} width={2800} height={21} fill={C.a50} />
      <Door x={52} y={74} w={60} h={122} color={C.p600} number="P.204" />
      <Plant x={30} y={200} s={0.75} />
      <Box x={138} y={214} w={46} h={34} qr label="SV" />
      <Box x={190} y={214} w={46} h={34} qr />
      <Box x={242} y={214} w={46} h={34} qr />
      <Box x={162} y={178} w={46} h={34} qr />
      <Box x={214} y={178} w={46} h={34} qr />
      <Tag x={164} y={112} text="5 thùng · đã dán QR" size={7.5} />
      <Person x={330} y={214} flip pose="wave" hair="ponytail" skin={C.skin1} top={C.p300} bottom={C.denim} />
      <Sparkle x={300} y={92} s={0.9} />
      <Sparkle x={128} y={130} s={0.6} color={C.p500} />
    </Scene>
  );
}

/* Ảnh thu nhỏ vuông (56px) cho mockup "Kho của tôi": chủ thể lớn, chiếm gần hết khung. */

/** Thùng sách vở trên kệ. */
export function ThumbBooks() {
  return (
    <Scene>
      <rect x={-400} y={-400} width={1200} height={1040} fill={C.p100} />
      <rect x={-400} y={226} width={1200} height={20} fill={C.a600} />
      {/* sách nhô lên khỏi thùng */}
      <rect x={120} y={10} width={34} height={80} rx={4} fill={C.p600} />
      <rect x={158} y={0} width={30} height={90} rx={4} fill={C.a500} />
      <rect x={192} y={18} width={38} height={72} rx={4} fill={C.red} />
      <rect x={234} y={6} width={30} height={84} rx={4} fill={C.p800} />
      <Box x={70} y={226} w={240} h={140} depth={40} tape={false} />
      <rect x={94} y={120} width={130} height={48} rx={8} fill={C.white} />
      <text x={159} y={154} textAnchor="middle" fontSize={30} fontWeight={800} fill={C.n900}>
        Sách
      </text>
      <QR x={236} y={170} s={46} />
    </Scene>
  );
}

/** Tủ lạnh đã bọc màng PE. */
export function ThumbFridge() {
  return (
    <Scene>
      <rect x={-400} y={-400} width={1200} height={1040} fill={C.a100} />
      <rect x={-400} y={262} width={1200} height={400} fill={C.n200} />
      <ellipse cx={200} cy={266} rx={110} ry={10} fill="rgba(28,42,42,0.15)" />
      <rect x={110} y={-50} width={180} height={312} rx={18} fill={C.white} stroke={C.n200} strokeWidth={4} />
      <rect x={110} y={54} width={180} height={6} fill={C.n200} />
      <rect x={258} y={-10} width={10} height={44} rx={5} fill={C.n400} />
      <rect x={258} y={84} width={10} height={70} rx={5} fill={C.n400} />
      {/* màng PE */}
      <rect x={98} y={-62} width={204} height={330} rx={26} fill={C.film} stroke={C.p300} strokeWidth={3} />
      <path d="M104,10 Q200,-6 296,16 M104,120 Q200,100 296,126 M104,220 Q200,204 296,228" fill="none" stroke={C.white} strokeWidth={7} opacity={0.85} />
      <Seal x={150} y={150} s={3.2} />
    </Scene>
  );
}
