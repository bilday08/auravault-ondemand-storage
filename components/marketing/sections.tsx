import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  ChevronDown,
  CircleCheck,
  Clock,
  Droplets,
  GraduationCap,
  House,
  Package,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Star,
  Thermometer,
  Truck,
  Video,
  Warehouse,
} from "lucide-react";
import { Illustration, type ArtKey } from "@/components/illustrations";
import { buttonVariants } from "@/components/ui/button";
import { COMMITMENTS } from "@/lib/site";
import { HOW_IT_WORKS, SEGMENT_TAG, SEGMENTS, TESTIMONIALS, VAULT_FEATURES } from "@/lib/content";
import { STORAGE_PLANS } from "@/lib/pricing/config";
import { formatVnd } from "@/lib/pricing/format";
import { cn } from "@/lib/utils";

export const STEP_ICONS = [Calendar, Package, Smartphone, Truck];

/** "Cách hoạt động" — 4 thẻ ngang (desktop) / timeline dọc (mobile). */
export function HowItWorks({ className }: { className?: string }) {
  return (
    <ol className={cn("grid gap-0 md:grid-cols-4 md:gap-5", className)}>
      {HOW_IT_WORKS.map((s, i) => {
        const Icon = STEP_ICONS[i];
        const last = i === HOW_IT_WORKS.length - 1;
        return (
          <li
            key={s.title}
            className="relative flex gap-4 pb-7 md:flex-col md:gap-3.5 md:rounded-[20px] md:border md:border-neutral-200 md:bg-white md:p-6 md:pb-6"
          >
            {/* Đường nối timeline (mobile) */}
            {!last && <span aria-hidden className="absolute top-[52px] bottom-0 left-[25px] border-l-2 border-dashed border-primary-300 md:hidden" />}
            <div className="flex shrink-0 items-start justify-between md:w-full">
              <span className="relative grid size-[52px] place-items-center rounded-full bg-primary-700 text-[22px] font-extrabold text-white">{i + 1}</span>
              <span className="hidden size-[52px] place-items-center rounded-2xl bg-primary-100 text-primary-700 md:grid" aria-hidden>
                <Icon className="size-6" strokeWidth={1.75} />
              </span>
            </div>
            <div className="flex flex-col gap-2 pt-2 md:gap-3.5 md:pt-0">
              <h3 className="flex items-start gap-2 text-[19px] leading-snug font-extrabold md:text-[21px]">
                <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-700 md:hidden" strokeWidth={1.75} />
                {s.title}
              </h3>
              <p className="text-base leading-[1.6] text-neutral-600">{s.body}</p>
              {last && (
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent-100 px-3 py-1.5 text-[15px] leading-snug font-bold text-accent-800">
                  <RotateCcw aria-hidden className="size-4 shrink-0" />
                  Công trình trễ? Hỗ trợ dời lịch, không phạt
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const COMMIT_ICONS = [CircleCheck, Clock, ShieldCheck, Video];

/** Dải cam kết full-width nền teal. */
export function CommitmentStrip() {
  return (
    <section aria-label="Cam kết dịch vụ" className="bg-primary-700">
      <ul className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-4 gap-y-6 px-5 py-8 md:flex md:gap-8 md:px-12">
        {COMMITMENTS.map((c, i) => {
          const Icon = COMMIT_ICONS[i];
          return (
            <li key={c.label} className="flex flex-col gap-3 md:flex-1 md:flex-row md:items-center md:gap-3.5">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/12 text-accent-300 md:size-14" aria-hidden>
                <Icon className="size-6" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-2xl leading-tight font-extrabold text-white md:text-[28px]">{c.value}</p>
                <p className="text-[15px] leading-snug text-primary-200 md:text-base">{c.label}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const SEGMENT_FROM = {
  renovation: { price: STORAGE_PLANS.RENO_APT.monthPrice, unit: "/tháng" },
  student: { price: STORAGE_PLANS.S.weekPrice ?? 0, unit: "/tuần" },
};

/** 2 thẻ phân khúc: ảnh + tiêu đề + quyền lợi + giá từ. */
export function SegmentCards() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {SEGMENTS.map((s) => {
        const from = SEGMENT_FROM[s.key];
        const Icon = s.key === "renovation" ? House : GraduationCap;
        return (
          <article key={s.key} className="flex flex-col gap-[18px] rounded-[24px] border border-neutral-200 bg-white p-4 shadow-sm md:p-5">
            <Illustration art={s.art} alt={s.photo} className="h-[180px] md:h-[220px]" />
            <div className="flex flex-1 flex-col gap-3.5 px-1 pb-1 md:px-2 md:pb-2">
              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-primary-100 text-primary-700" aria-hidden>
                  <Icon className="size-6" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="text-[22px] leading-tight font-extrabold md:text-[26px]">{s.title}</h3>
                  <p className="text-base font-bold text-primary-700">{s.subtitle}</p>
                </div>
              </div>
              <p className="text-base leading-relaxed text-neutral-600 md:text-[17px]">{s.who}</p>
              <ul className="flex flex-col gap-2.5">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2.5 text-base leading-snug">
                    <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-success-700" strokeWidth={1.75} />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3 border-t border-neutral-200 pt-4 md:flex-row md:items-end md:justify-between">
                <p className="flex flex-col">
                  <span className="text-[15px] text-neutral-600">{s.fromLabel}</span>
                  <span className="text-[26px] leading-tight font-extrabold text-primary-700 tabular-nums">
                    {formatVnd(from.price)}
                    <span className="text-lg font-semibold text-neutral-600">{from.unit}</span>
                  </span>
                </p>
                <Link href={`/bang-gia?segment=${s.key}`} className={buttonVariants({ variant: "outline", className: "w-full md:w-auto" })}>
                  Xem gói & giá
                  <ArrowRight aria-hidden />
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

const FEATURE_ICONS = [Camera, QrCode, Droplets, RotateCcw];

export function VaultFeatureList() {
  return (
    <ul className="flex flex-col gap-4">
      {VAULT_FEATURES.map((f, i) => {
        const Icon = FEATURE_ICONS[i];
        return (
          <li key={f.title} className="flex gap-3.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-[14px] border border-primary-200 bg-white text-primary-700" aria-hidden>
              <Icon className="size-6" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-lg font-extrabold">{f.title}</p>
              <p className="text-base leading-normal text-neutral-600">{f.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const PREVIEW_BOXES: { code: string; label: string; status: string; art: ArtKey }[] = [
  { code: "AV-GV-0142", label: "Sách vở & album ảnh", status: "Đã nhập kho", art: "thumb-books" },
  { code: "AV-GV-0151", label: "Giấy tờ nhà đất", status: "Đã nhập kho", art: "doc-box" },
  { code: "AV-GV-0158", label: "Tủ lạnh (nội thất)", status: "Đang giao", art: "thumb-fridge" },
];

/** Mockup điện thoại xem trước "Kho của tôi" (dữ liệu minh họa). */
export function VaultPreview() {
  return (
    <div
      role="img"
      aria-label="Xem trước màn hình Kho của tôi trên điện thoại"
      className="mx-auto w-full max-w-[320px] rounded-[48px] bg-neutral-900 p-2.5 shadow-xl"
    >
      <div className="overflow-hidden rounded-[38px] bg-neutral-50">
        <div className="flex h-7 items-center justify-center">
          <span className="h-1.5 w-[90px] rounded-full bg-neutral-200" />
        </div>
        <div className="flex flex-col gap-3 px-3.5 pt-2 pb-[18px]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] text-neutral-600">Xin chào, cô Lan</p>
              <p className="text-xl font-extrabold">Kho của tôi</p>
            </div>
            <span className="grid size-9 place-items-center rounded-full bg-primary-100 font-extrabold text-primary-800">L</span>
          </div>
          <div className="flex flex-col gap-1.5 rounded-2xl bg-primary-700 p-3.5 text-white">
            <p className="text-xs text-primary-200">Gói Sửa nhà Căn hộ · Gò Vấp</p>
            <p className="text-lg font-extrabold">20 thùng · 1 món nội thất</p>
            <p className="text-xs text-primary-200">Hạn gửi 28/02/2027 · Bảo hiểm 15 triệu</p>
          </div>
          <div className="flex flex-col gap-2 rounded-2xl border border-neutral-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-extrabold">Môi trường kho · Khu B</span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-success-800">
                <CircleCheck className="size-3.5" aria-hidden /> Ổn định
              </span>
            </div>
            <div className="flex gap-2">
              {[
                { icon: Droplets, label: "Độ ẩm", value: "55%" },
                { icon: Thermometer, label: "Nhiệt độ", value: "27°C" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex flex-1 items-center gap-1.5 rounded-[10px] bg-primary-50 p-2">
                  <Icon className="size-5 text-primary-700" aria-hidden strokeWidth={1.75} />
                  <div>
                    <p className="text-[11px] text-neutral-600">{label}</p>
                    <p className="text-base font-extrabold">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {PREVIEW_BOXES.map((b) => (
              <div key={b.code} className="flex items-center gap-2.5 rounded-[14px] border border-neutral-200 bg-white p-2">
                <Illustration art={b.art} alt={`Ảnh ${b.label}`} className="size-14 shrink-0 rounded-[10px]" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="text-xs font-bold text-neutral-600">{b.code}</p>
                  <p className="text-sm leading-tight font-extrabold">{b.label}</p>
                  <span
                    className={cn(
                      "inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold",
                      b.status === "Đã nhập kho"
                        ? "border-success-800/15 bg-success-100 text-success-800"
                        : "border-primary-800/15 bg-primary-100 text-primary-800",
                    )}
                  >
                    {b.status === "Đã nhập kho" ? <Warehouse className="size-3" aria-hidden /> : <Truck className="size-3" aria-hidden />}
                    {b.status}
                  </span>
                </div>
                <QrCode className="size-9 shrink-0 text-neutral-900" aria-hidden strokeWidth={1.5} />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <span className="inline-flex min-h-10 items-center justify-center gap-1 rounded-[10px] bg-accent-500 text-xs font-bold text-on-accent">
              <RotateCcw className="size-3.5" aria-hidden /> Gia hạn / Dời lịch
            </span>
            <span className="inline-flex min-h-10 items-center justify-center gap-1 rounded-[10px] border-2 border-primary-700 bg-white text-xs font-bold text-primary-700">
              <Truck className="size-3.5" aria-hidden /> Rút đồ lẻ
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

type Testimonial = (typeof TESTIMONIALS)[number];

export function TestimonialCard({ t, className }: { t: Testimonial; className?: string }) {
  const TagIcon = t.segment === "renovation" ? House : GraduationCap;
  return (
    <figure className={cn("flex h-full flex-col gap-3.5 rounded-[20px] border border-neutral-200 bg-white p-4", className)}>
      {"image" in t && t.image ? (
        <div className="relative h-[168px] overflow-hidden rounded-[14px] bg-neutral-150">
          <Image
            src={t.image.src}
            alt={t.photo.replace(/^Ảnh bàn giao:\s*/, "Ảnh bàn giao – ")}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
            style={{ objectPosition: t.image.position }}
          />
        </div>
      ) : (
        <Illustration art={t.art} alt={t.photo} className="h-[168px] rounded-[14px]" />
      )}
      <div className="flex items-center gap-2" aria-label={`${t.rating} trên 5 sao`}>
        <span className="flex gap-0.5" aria-hidden>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={cn("size-[18px]", i < t.rating ? "fill-accent-500 text-accent-500" : "text-neutral-400")} />
          ))}
        </span>
        <span className="text-[15px] font-bold">{t.rating}/5 sao</span>
      </div>
      <blockquote className="flex-1 text-[17px] leading-[1.55]">“{t.quote}”</blockquote>
      <figcaption className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-100 text-lg font-extrabold text-primary-800" aria-hidden>
            {t.name.replace(/^(Cô|Chú|Anh|Chị)\s+/, "")[0]}
          </span>
          <div>
            <p className="font-extrabold">{t.name}</p>
            <p className="text-[15px] leading-snug text-neutral-600">{t.context}</p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-100 px-2.5 py-1 text-sm font-bold text-primary-800">
          <TagIcon aria-hidden className="size-3.5" />
          {SEGMENT_TAG[t.segment]}
        </span>
      </figcaption>
    </figure>
  );
}

/** Lưới đánh giá: cuộn ngang trên mobile, 3 cột trên desktop. */
export function Testimonials({ items = TESTIMONIALS.slice(0, 3) }: { items?: readonly Testimonial[] }) {
  return (
    <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
      {items.map((t) => (
        <TestimonialCard key={t.name} t={t} className="w-[300px] shrink-0 snap-start md:w-auto" />
      ))}
    </div>
  );
}

/** Một câu hỏi FAQ: <details> gốc, vùng bấm ≥ 64px. */
export function FaqItem({ q, a, open = false }: { q: string; a: string; open?: boolean }) {
  return (
    <details open={open} className="group rounded-2xl border border-neutral-200 bg-white">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 text-[17px] leading-snug font-bold md:px-6 md:text-lg [&::-webkit-details-marker]:hidden">
        <span>{q}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-100 text-primary-700 transition-transform group-open:rotate-180" aria-hidden>
          <ChevronDown className="size-5" />
        </span>
      </summary>
      <p className="px-5 pb-5 text-[17px] leading-[1.65] text-neutral-600 md:px-6">{a}</p>
    </details>
  );
}

export function FaqList({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((it, i) => (
        <FaqItem key={it.q} q={it.q} a={it.a} open={i === 0} />
      ))}
    </div>
  );
}
