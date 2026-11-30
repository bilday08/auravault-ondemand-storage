import type { ReactNode } from "react";
import { Building2, Check, CircleCheck, GraduationCap, House, Info, Package, PackageOpen, Percent, RotateCcw, Truck, Users, Wallet, Zap, type LucideIcon } from "lucide-react";
import { ADDONS, DISCOUNTS, PLAN_ORDER, STORAGE_PLANS, type Segment } from "@/lib/pricing/config";
import { formatVnd } from "@/lib/pricing/format";
import { cn } from "@/lib/utils";
import { COMBO_SAVING_PCT, PLAN_DISPLAY } from "./plan-display";

function ViewingBadge() {
  return (
    <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-primary-700 px-2 py-0.5 align-middle text-[13px] font-bold text-white">
      <Check aria-hidden className="size-3" strokeWidth={3} /> Đang xem
    </span>
  );
}

function SavingBadge() {
  return <span className="inline-flex w-fit rounded-full bg-accent-100 px-2.5 py-0.5 text-sm font-bold text-accent-800">Tiết kiệm {COMBO_SAVING_PCT}%</span>;
}

/** Bảng giá lưu kho 5 gói; cột/ hàng của nhóm khách đang xem được tô nền. */
export function StoragePriceTable({ highlight }: { highlight?: Segment }) {
  return (
    <>
      {/* Desktop / tablet */}
      <div className="hidden overflow-hidden rounded-[20px] border border-neutral-200 bg-white md:block">
        <table className="w-full text-left">
          <caption className="caption-bottom border-t border-neutral-200 p-4 text-left text-[15px] text-neutral-600">
            Giá đã gồm tem QR + seal niêm phong cho từng thùng. Cột tô nền là nhóm khách đang xem.
          </caption>
          <thead>
            <tr className="bg-neutral-100 text-[15px] leading-snug font-extrabold text-primary-800">
              <th className="px-4 py-3.5">Gói · kích thước / sức chứa · quyền lợi</th>
              <th className={cn("w-40 px-4 py-3.5", highlight === "student" && "bg-primary-100")}>
                Ngắn hạn <span className="font-semibold">(chuyển trọ)</span>
                {highlight === "student" && <ViewingBadge />}
              </th>
              <th className={cn("w-[170px] px-4 py-3.5", highlight === "renovation" && "bg-primary-100")}>
                Dài hạn <span className="font-semibold">(sửa nhà)</span>
                {highlight === "renovation" && <ViewingBadge />}
              </th>
            </tr>
          </thead>
          <tbody>
            {PLAN_ORDER.map((code) => {
              const p = STORAGE_PLANS[code];
              const d = PLAN_DISPLAY[code];
              const Icon = d.icon;
              return (
                <tr key={code} className="border-t border-neutral-200 align-top">
                  <th scope="row" className="p-4 font-normal">
                    <span className="flex gap-3">
                      <Icon aria-hidden className="mt-1 size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
                      <span className="flex flex-col gap-1">
                        <span className="text-lg font-extrabold text-neutral-900">{d.name}</span>
                        <span className="text-[15px] text-neutral-600">{d.capacity}</span>
                        <span className="flex gap-1.5 text-[15px]">
                          <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success-700" />
                          {d.benefit}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className={cn("p-4", highlight === "student" && "bg-primary-50")}>
                    {p.weekPrice ? (
                      <span className="flex flex-col gap-1.5">
                        <span className="text-[19px] font-extrabold text-primary-700 tabular-nums">{formatVnd(p.weekPrice)}/tuần</span>
                        {code === "COMBO_SV" && <SavingBadge />}
                      </span>
                    ) : (
                      <span className="text-[15px] text-neutral-600">— Không áp dụng</span>
                    )}
                  </td>
                  <td className={cn("p-4", highlight === "renovation" && "bg-primary-50")}>
                    <span className="text-[19px] font-extrabold text-primary-700 tabular-nums">{formatVnd(p.monthPrice)}/tháng</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: thẻ từng gói */}
      <div className="flex flex-col gap-3 md:hidden">
        <p className="flex gap-2 text-[15px] leading-snug text-neutral-600">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-700" />
          <span>
            <b className="text-neutral-900">Ngắn hạn</b> = chuyển trọ, tính theo tuần · <b className="text-neutral-900">Dài hạn</b> = sửa nhà, tính theo tháng. Nền xanh là
            nhóm bạn đang xem.
          </span>
        </p>
        {PLAN_ORDER.map((code) => {
          const p = STORAGE_PLANS[code];
          const d = PLAN_DISPLAY[code];
          const Icon = d.icon;
          const rows = [
            { key: "student" as const, label: "Ngắn hạn", value: p.weekPrice ? `${formatVnd(p.weekPrice)}/tuần` : null },
            { key: "renovation" as const, label: "Dài hạn", value: `${formatVnd(p.monthPrice)}/tháng` },
          ];
          return (
            <article key={code} className="flex flex-col gap-3 rounded-[20px] border border-neutral-200 bg-white p-4">
              <div className="flex gap-2.5">
                <Icon aria-hidden className="mt-1 size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
                <div className="flex flex-col gap-0.5">
                  <h3 className="flex flex-wrap items-center gap-2 text-lg font-extrabold">
                    {d.name}
                    {code === "COMBO_SV" && <SavingBadge />}
                  </h3>
                  <p className="text-[15px] leading-snug text-neutral-600">{d.capacity}</p>
                </div>
              </div>
              {rows.map((r) => (
                <div
                  key={r.key}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3 py-2.5",
                    highlight === r.key ? "border-primary-300 bg-primary-50" : "border-transparent bg-neutral-50",
                  )}
                >
                  <span className="text-[15px] font-semibold text-neutral-600">{r.label}</span>
                  {r.value ? (
                    <span className="text-lg font-extrabold text-primary-700 tabular-nums">{r.value}</span>
                  ) : (
                    <span className="text-[15px] text-neutral-600">Không áp dụng</span>
                  )}
                </div>
              ))}
              <p className="flex gap-1.5 text-[15px] leading-snug text-neutral-600">
                <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success-700" />
                {d.benefit}
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}

const minTrip = Math.min(...ADDONS.expressTiers.map((t) => t.price));
const maxTrip = Math.max(...ADDONS.expressTiers.map((t) => t.price));

const ADDON_ROWS: { icon: LucideIcon; name: string; badge?: string; detail: string; price: ReactNode; note: string }[] = [
  {
    icon: Truck,
    name: "Vận chuyển Gom chuyến",
    badge: "Khuyên dùng cho SV",
    detail: "Xe gom đơn cùng khu theo khung giờ cố định, chờ tối đa 24–48h",
    price: `${formatVnd(ADDONS.pooledPerBoxPerLeg)}/thùng/lượt`,
    note: `Miễn phí 1 chiều nếu gửi từ ${ADDONS.pooledFreeLegMinBoxes} thùng và thuê trên 1 tháng`,
  },
  {
    icon: Zap,
    name: "Vận chuyển Xe riêng / Hỏa tốc",
    detail: "Xe đi thẳng, giao nhận trong 2–4 giờ theo giờ khách chọn",
    price: (
      <>
        {formatVnd(minTrip)} – {formatVnd(maxTrip)}/chuyến
        <span className="block text-[15px] font-semibold text-neutral-600">(tải 500 kg – 1,5 tấn)</span>
      </>
    ),
    note: "Cho hộ sửa nhà nhiều nội thất hoặc SV cần gấp",
  },
  {
    icon: Package,
    name: "Đóng gói trọn gói",
    detail: "Nhân viên mang thùng, màng PE, xốp nổ, băng keo đến tận nhà phân loại & bọc lót",
    price: (
      <>
        {formatVnd(ADDONS.packingPerBox)}/thùng (đồ cá nhân)
        <span className="block">
          {formatVnd(ADDONS.furnitureMedium)} – {formatVnd(ADDONS.furnitureLarge)}/món (nội thất lớn)
        </span>
      </>
    ),
    note: `Miễn phí nhân công đóng gói cho hợp đồng sửa nhà từ ${DISCOUNTS.renovationFreePackingMinMonths} tháng`,
  },
  {
    icon: Building2,
    name: "Bốc xếp & Thang nâng",
    detail: "Lầu cao không thang máy hoặc hẻm sâu",
    price: `${formatVnd(ADDONS.perFloor)}/tầng (từ tầng 2)`,
    note: "Báo giá trọn gói 1 lần, cam kết không phát sinh",
  },
  {
    icon: PackageOpen,
    name: "Rút đồ lẻ giữa chừng",
    detail: "Lấy gấp 1–2 thùng tài liệu, quần áo khi đang gửi",
    price: `${formatVnd(ADDONS.partialReturn)}/lượt giao`,
    note: "Giao nội thành TP.HCM trong 24h",
  },
];

export function AddonPriceTable() {
  return (
    <>
      <div className="hidden overflow-hidden rounded-[20px] border border-neutral-200 bg-white md:block">
        <table className="w-full text-left">
          <caption className="sr-only">Bảng dịch vụ gia tăng</caption>
          <thead>
            <tr className="bg-neutral-100 text-[15px] leading-snug font-extrabold text-primary-800">
              <th className="px-4 py-3.5">Dịch vụ</th>
              <th className="px-4 py-3.5">Đơn giá</th>
              <th className="px-4 py-3.5">Ưu đãi / lưu ý</th>
            </tr>
          </thead>
          <tbody>
            {ADDON_ROWS.map((r) => (
              <tr key={r.name} className="border-t border-neutral-200 align-top">
                <th scope="row" className="w-[38%] p-4 font-normal">
                  <span className="flex gap-2.5">
                    <r.icon aria-hidden className="mt-1 size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
                    <span className="flex flex-col gap-1">
                      <span className="text-[17px] font-extrabold text-neutral-900">{r.name}</span>
                      {r.badge && <span className="w-fit rounded-full bg-primary-100 px-2.5 py-0.5 text-sm font-bold text-primary-800">{r.badge}</span>}
                      <span className="text-[15px] text-neutral-600">{r.detail}</span>
                    </span>
                  </span>
                </th>
                <td className="w-[30%] p-4 text-[17px] font-extrabold text-primary-700">{r.price}</td>
                <td className="p-4 text-[15px]">
                  <span className="flex gap-2">
                    <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success-700" />
                    {r.note}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {ADDON_ROWS.map((r) => (
          <article key={r.name} className="flex flex-col gap-2 rounded-[20px] border border-neutral-200 bg-white p-4">
            <h3 className="flex items-start gap-2.5 text-lg leading-snug font-extrabold">
              <r.icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
              {r.name}
            </h3>
            {r.badge && <span className="w-fit rounded-full bg-primary-100 px-2.5 py-0.5 text-sm font-bold text-primary-800">{r.badge}</span>}
            <p className="text-[15px] leading-snug text-neutral-600">{r.detail}</p>
            <p className="text-lg font-extrabold text-primary-700">{r.price}</p>
            <p className="flex gap-2 rounded-xl bg-success-100 px-3 py-2.5 text-[15px] font-semibold text-success-800">
              <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
              {r.note}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

function PolicyItem({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-primary-700" aria-hidden>
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <div>
        <p className="text-[17px] font-extrabold">{title}</p>
        <p className="text-base leading-[1.55]">{children}</p>
      </div>
    </li>
  );
}

export function PolicyCards() {
  const [t6, t3] = DISCOUNTS.renovationTerm;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-[20px] border border-primary-200 bg-primary-50 p-5 md:p-6">
        <h3 className="flex items-center gap-2.5 text-xl font-extrabold">
          <Wallet aria-hidden className="size-5 text-primary-700" strokeWidth={1.75} /> Chính sách cọc
        </h3>
        <ul className="flex flex-col gap-4">
          <PolicyItem icon={GraduationCap} title="Sinh viên">
            <b>0đ cọc</b> khi xác thực thẻ SV/CCCD trên app; chỉ trả trước tuần thuê đầu + phí ship chiều đi.
          </PolicyItem>
          <PolicyItem icon={House} title="Hộ xây/sửa nhà">
            <b>Cọc 30%</b> tổng giá trị gói hoặc trả trước tháng đầu; phí chiều về chỉ trả sau khi đồ được giao lại và khách nghiệm thu nguyên vẹn.
          </PolicyItem>
        </ul>
      </div>
      <div className="flex flex-col gap-4 rounded-[20px] border border-accent-300 bg-accent-50 p-5 md:p-6">
        <h3 className="flex items-center gap-2.5 text-xl font-extrabold">
          <Percent aria-hidden className="size-5 text-accent-800" strokeWidth={1.75} /> Ưu đãi
        </h3>
        <ul className="flex flex-col gap-4">
          <PolicyItem icon={Percent} title="Chiết khấu kỳ hạn">
            Gửi từ {t3.minMonths} tháng <b>giảm {Math.round(t3.rate * 100)}%</b>; từ {t6.minMonths} tháng <b>giảm {Math.round(t6.rate * 100)}%</b> + miễn phí vận chuyển 2
            chiều.
          </PolicyItem>
          <PolicyItem icon={Users} title="Nhóm nhà trọ/KTX">
            Đặt chung từ {DISCOUNTS.groupMinBoxes} thùng: <b>giảm {Math.round(DISCOUNTS.groupTransportRate * 100)}% phí vận chuyển</b>.
          </PolicyItem>
          <PolicyItem icon={RotateCcw} title="Gia hạn linh hoạt">
            Tự động tính tiếp theo đơn giá tuần/tháng ban đầu, <b>không phạt trễ hạn</b>.
          </PolicyItem>
        </ul>
      </div>
    </div>
  );
}
