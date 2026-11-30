import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Camera,
  Droplets,
  FileText,
  Flame,
  GraduationCap,
  House,
  Lock,
  MapPin,
  Package,
  Play,
  QrCode,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  Video,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { ImagePlaceholder, SectionHeading } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { Chip, Container, CtaBanner, PageHero, ZaloButton } from "@/components/marketing/primitives";
import { CommitmentStrip } from "@/components/marketing/sections";
import { COMPENSATION_RULES, INSURANCE_TABLE, SAFETY_FEATURES, SEAL_STEPS } from "@/lib/content";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "An toàn & Bảo quản",
  description: "Kho kiểm soát độ ẩm, camera 24/7, seal niêm phong + mã QR, ảnh từng thùng, bảo hiểm theo gói và quy tắc bồi thường công khai.",
};

const SAFETY_ICONS: LucideIcon[] = [Warehouse, Droplets, Video, Flame];
const SEAL_ICONS: LucideIcon[] = [Lock, QrCode, Camera, Droplets];
const INSURANCE_ICONS: Record<string, LucideIcon> = { S: Package, M: Package, COMBO_SV: GraduationCap, RENO_APT: Building2, RENO_HOUSE: House };
const RULE_ICONS: LucideIcon[] = [Camera, FileText, ShieldCheck, ShieldCheck];

export default function SafetyPage() {
  return (
    <>
      {/* HERO */}
      <section className="pt-5 pb-10 md:pt-10 md:pb-16">
        <Container className="grid items-center gap-8 lg:grid-cols-[1fr_minmax(0,590px)] lg:gap-12">
          <PageHero
            crumb="An toàn & Bảo quản"
            title="Đồ của bạn được giữ kỹ – và bạn nhìn thấy được"
            description="Kho kiểm soát độ ẩm, camera 24/7, seal niêm phong và ảnh từng kiện. Mức bảo hiểm và quy tắc bồi thường đều công khai – biết rõ ai chịu trách nhiệm."
          >
            <div className="flex flex-wrap gap-2">
              <Chip icon={Lock}>Seal + mã QR</Chip>
              <Chip icon={Droplets}>Kho chống ẩm</Chip>
              <Chip icon={ShieldCheck}>Bảo hiểm đến 50 triệu</Chip>
            </div>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <ZaloButton />
              <Link href="/bang-gia" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Xem bảng giá
                <ArrowRight aria-hidden />
              </Link>
            </div>
          </PageHero>
          <div
            role="img"
            aria-label="Video tham quan kho Aura Vault"
            className="relative flex h-[200px] flex-col items-center justify-center gap-3.5 overflow-hidden rounded-[24px] bg-primary-800 p-4 text-center [background-image:repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0_2px,transparent_2px_16px)] md:h-[420px]"
          >
            <span className="inline-flex min-h-14 items-center gap-3 rounded-full bg-white py-2 pr-6 pl-2 text-lg font-extrabold text-primary-800 shadow-xl md:min-h-16 md:pr-[26px] md:pl-3">
              <span className="grid size-10 place-items-center rounded-full bg-accent-500 text-on-accent">
                <Play aria-hidden className="size-5" />
              </span>
              Xem video tham quan kho
            </span>
            <span className="max-w-[420px] text-[15px] font-semibold text-primary-100">Video kho: lối vào, kệ cao, khu máy lạnh, PCCC, camera</span>
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-sm font-bold text-white">
              <MapPin aria-hidden className="size-4 text-accent-300" />
              {SITE.address.replace(", TP. Hồ Chí Minh", ", TP.HCM")}
            </span>
          </div>
        </Container>
      </section>

      <CommitmentStrip />

      {/* KHO BÃI */}
      <section className="py-12 md:py-24">
        <Container>
          <SectionHeading
            eyebrow="Kho bãi"
            eyebrowIcon={Warehouse}
            title="Bên trong kho Aura Vault"
            description="Ảnh thực tế từng khu kho – không phải ảnh minh họa chung chung."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 lg:grid-cols-4 lg:gap-5">
            {SAFETY_FEATURES.map((f, i) => {
              const Icon = SAFETY_ICONS[i];
              return (
                <article key={f.title} className="flex flex-col gap-3 rounded-[20px] border border-neutral-200 bg-white p-3.5">
                  <ImagePlaceholder caption={f.photo} tone="stone" icon={Icon} className="h-[150px] rounded-[14px] md:h-[180px]" />
                  <div className="flex flex-col gap-1.5 px-1 pb-2">
                    <h3 className="flex items-center gap-2 text-lg font-extrabold md:text-xl">
                      <Icon aria-hidden className="size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
                      {f.title}
                    </h3>
                    <p className="text-base leading-relaxed text-neutral-600">{f.body}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* NIÊM PHONG */}
      <section className="bg-primary-50 py-12 md:py-24">
        <Container>
          <SectionHeading
            eyebrow="Niêm phong"
            eyebrowIcon={Lock}
            title="Quy trình niêm phong 4 bước"
            description="Thực hiện ngay tại nhà bạn, trước mặt bạn. Mỗi bước đều để lại bằng chứng trên app."
          />
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 lg:grid-cols-4 lg:gap-5">
            {SEAL_STEPS.map((s, i) => {
              const Icon = SEAL_ICONS[i];
              return (
                <li key={s.title} className="relative flex flex-col gap-3 rounded-[20px] border border-neutral-200 bg-white p-3.5">
                  <ImagePlaceholder caption={s.photo} tone="teal" icon={Icon} className="h-[140px] rounded-[14px] md:h-[170px]" />
                  <div className="flex flex-col gap-2 px-1 pb-2">
                    <span className="w-fit rounded-full bg-accent-100 px-2.5 py-0.5 text-sm font-bold text-accent-800">Bước {i + 1}</span>
                    <h3 className="flex items-start gap-2 text-lg leading-snug font-extrabold md:text-xl">
                      <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
                      {s.title}
                    </h3>
                    <p className="text-base leading-relaxed text-neutral-600">{s.body}</p>
                  </div>
                  {i < SEAL_STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute top-[85px] -right-[18px] z-10 hidden size-6 place-items-center rounded-full bg-accent-500 text-on-accent lg:grid"
                    >
                      <ArrowRight className="size-3.5" strokeWidth={2.5} />
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="mt-6 flex flex-col gap-4 rounded-[20px] border-2 border-dashed border-primary-300 p-4 md:flex-row md:items-center md:justify-between md:gap-8 md:p-6">
            <div className="flex max-w-[480px] flex-col gap-2">
              <h3 className="text-lg font-extrabold md:text-xl">Kết quả bạn thấy trên app</h3>
              <p className="text-base leading-relaxed text-neutral-600">
                Mỗi thùng có mã QR, số seal, vị trí kệ, ảnh và trạng thái – cập nhật mỗi lần thùng được di chuyển.
              </p>
            </div>
            <div className="flex gap-3 rounded-2xl border border-neutral-200 bg-white p-3 md:w-[620px] md:max-w-[50%]">
              <ImagePlaceholder caption="Ảnh thùng giấy tờ lúc lên kệ" tone="stone" className="size-[92px] shrink-0 rounded-xl p-1.5 text-xs md:size-[112px]" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-neutral-600">AV-GV-0151</p>
                    <p className="text-lg leading-tight font-extrabold">Giấy tờ nhà đất</p>
                  </div>
                  <QrCode aria-hidden className="size-10 shrink-0" strokeWidth={1.5} />
                </div>
                <p className="text-sm text-neutral-600">Sổ hồng, hợp đồng mua bán, hóa đơn</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-success-800/15 bg-success-100 px-2.5 py-0.5 text-sm font-bold text-success-800">
                    <Warehouse aria-hidden className="size-3.5" /> Đã nhập kho
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm text-neutral-600">
                    <Lock aria-hidden className="size-3.5" /> SEAL 0042903
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* BẢO HIỂM */}
      <section id="bao-hiem" className="scroll-mt-24 pt-12 md:pt-24">
        <Container>
          <SectionHeading eyebrow="Bảo hiểm" eyebrowIcon={ShieldCheck} title="Mức bảo hiểm theo gói" description="Bảo hiểm đã gồm trong giá lưu kho, không thu thêm." />
          <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_360px] lg:gap-6">
            <div className="overflow-hidden rounded-[20px] border border-neutral-200 bg-white">
              <table className="w-full text-left">
                <caption className="sr-only">Mức bảo hiểm theo gói</caption>
                <thead className="hidden md:table-header-group">
                  <tr className="bg-primary-50 text-[15px] font-extrabold text-primary-800">
                    <th className="px-4 py-3.5">Gói</th>
                    <th className="px-4 py-3.5">Mức bảo hiểm</th>
                    <th className="px-4 py-3.5">Đi kèm</th>
                  </tr>
                </thead>
                <tbody>
                  {INSURANCE_TABLE.map((r, i) => {
                    const Icon = INSURANCE_ICONS[r.code];
                    const pending = "pending" in r && r.pending;
                    return (
                      <tr key={r.code} className={cn("grid grid-cols-[1fr_auto] gap-x-3 p-4 md:table-row md:p-0", i > 0 && "border-t border-neutral-200")}>
                        <th scope="row" className="font-normal md:w-[32%] md:p-4">
                          <span className="flex gap-2.5">
                            <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
                            <span className="flex flex-col">
                              <span className="text-[17px] leading-snug font-extrabold">{r.plan}</span>
                              <span className="text-sm text-neutral-600 md:hidden">{r.note}</span>
                            </span>
                          </span>
                        </th>
                        <td className="text-right max-md:max-w-[150px] md:p-4 md:text-left">
                          <span className={cn("font-extrabold", pending ? "text-[15px] font-semibold text-neutral-600" : "text-lg text-primary-700")}>{r.value}</span>
                        </td>
                        <td className="hidden p-4 text-[15px] text-neutral-600 md:table-cell">{r.note}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col justify-center gap-3 rounded-[24px] bg-primary-700 p-6 text-white md:p-7">
              <span className="grid size-11 place-items-center rounded-xl bg-white/12 text-accent-300" aria-hidden>
                <UserRound className="size-6" strokeWidth={1.75} />
              </span>
              <h3 className="text-xl font-extrabold">Ai chịu trách nhiệm?</h3>
              <p className="text-base leading-relaxed text-primary-100">
                Aura Vault chịu trách nhiệm với đồ của bạn trong suốt thời gian vận chuyển và lưu kho – từ lúc dán seal tại nhà đến lúc bạn ký nghiệm thu khi nhận
                lại.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* BỒI THƯỜNG */}
      <section className="pt-12 md:pt-20">
        <Container>
          <SectionHeading
            eyebrow="Bồi thường"
            eyebrowIcon={FileText}
            title="Quy tắc bồi thường công khai"
            description="Áp dụng giống nhau cho mọi khách hàng khi đồ bị hư hỏng hoặc mất mát."
          />
          <ol className="mt-8 grid gap-4 md:grid-cols-2">
            {COMPENSATION_RULES.map((r, i) => {
              const Icon = RULE_ICONS[i];
              return (
                <li key={r.title} className="flex gap-4 rounded-[20px] border border-neutral-200 bg-white p-5 md:p-6">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-700 text-lg font-extrabold text-white">{i + 1}</span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="flex items-center gap-2 text-lg font-extrabold">
                      <Icon aria-hidden className="size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
                      {r.title}
                    </h3>
                    <p className="text-base leading-relaxed text-neutral-600">{r.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-5 flex gap-3 rounded-2xl bg-accent-100 p-4 text-base leading-relaxed text-warning-800 md:px-5">
            <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" strokeWidth={1.75} />
            <span>
              <b>Không áp dụng bồi thường</b> cho đồ thuộc danh mục cấm gửi. Tiền mặt, vàng bạc, trang sức giá trị cao: khuyến nghị không gửi.{" "}
              <Link href="/hoi-dap#do-cam-gui" className="font-bold text-warning-800 underline underline-offset-2">
                Xem danh mục đồ cấm gửi
              </Link>
            </span>
          </p>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}
