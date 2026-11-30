import Link from "next/link";
import { CalendarCheck, Check, Droplets, PackageCheck, QrCode, Star, Truck, Warehouse } from "lucide-react";
import { ImagePlaceholder } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { COMMITMENTS } from "@/lib/site";
import { FAQ_GROUPS, HOW_IT_WORKS, SEGMENTS, TESTIMONIALS } from "@/lib/content";
import { cn } from "@/lib/utils";

const STEP_ICONS = [CalendarCheck, PackageCheck, Warehouse, Truck];

export function HowItWorks({ className }: { className?: string }) {
  return (
    <ol className={cn("grid gap-4 md:grid-cols-4", className)}>
      {HOW_IT_WORKS.map((s, i) => {
        const Icon = STEP_ICONS[i];
        return (
          <li key={s.title} className="relative rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-xl bg-secondary text-primary">
                <Icon className="size-6" aria-hidden />
              </span>
              <span className="text-sm font-bold text-primary">Bước {i + 1}</span>
            </div>
            <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
            <p className="mt-1 text-muted-foreground">{s.body}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function CommitmentStrip() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {COMMITMENTS.map((c) => (
        <li key={c.label} className="rounded-2xl bg-primary/95 p-4 text-primary-foreground">
          <p className="text-2xl font-extrabold md:text-3xl">{c.value}</p>
          <p className="text-sm text-primary-foreground/85">{c.label}</p>
        </li>
      ))}
    </ul>
  );
}

export function SegmentCards() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {SEGMENTS.map((s) => (
        <article key={s.key} className="flex flex-col rounded-3xl border bg-card p-6">
          <p className="text-sm font-semibold text-primary">{s.subtitle}</p>
          <h3 className="mt-1 text-2xl font-bold">{s.title}</h3>
          <p className="mt-2 text-muted-foreground">{s.who}</p>
          <ul className="mt-4 space-y-2">
            {s.points.map((p) => (
              <li key={p} className="flex gap-2">
                <Check className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
            <p>
              <span className="text-sm text-muted-foreground">Chỉ từ </span>
              <span className="text-xl font-extrabold text-primary">{s.from}</span>
            </p>
            <Link href={`/bang-gia?segment=${s.key}#uoc-tinh`} className={buttonVariants({ variant: "outline" })}>
              Xem bảng giá
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

const PREVIEW_BOXES = [
  { label: "Sách vở 1", code: "AV-BX-00003", status: "Đã nhập kho" },
  { label: "Chén dĩa (dễ vỡ)", code: "AV-BX-00005", status: "Đã nhập kho" },
  { label: "Giấy tờ quan trọng", code: "AV-BX-00007", status: "Đã nhập kho" },
];

export function VaultPreview() {
  return (
    <div className="mx-auto w-full max-w-[320px] rounded-[2.5rem] border-[10px] border-[#1c2a2a] bg-background p-4 shadow-2xl" aria-label="Xem trước màn hình Kho của tôi">
      <div className="mx-auto mb-3 h-1.5 w-20 rounded-full bg-[#1c2a2a]/20" />
      <p className="text-xs text-muted-foreground">Xin chào, chị Ngọc Anh</p>
      <h3 className="text-lg font-bold">Kho của tôi</h3>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-secondary p-2">
          <p className="text-lg font-bold text-primary">8</p>
          <p className="text-[11px] text-secondary-foreground">thùng</p>
        </div>
        <div className="rounded-xl bg-secondary p-2">
          <p className="text-lg font-bold text-primary">39</p>
          <p className="text-[11px] text-secondary-foreground">ngày còn lại</p>
        </div>
        <div className="rounded-xl bg-info-soft p-2">
          <p className="flex items-center justify-center gap-0.5 text-lg font-bold text-info">
            <Droplets className="size-4" aria-hidden />
            56%
          </p>
          <p className="text-[11px] text-info">độ ẩm kho</p>
        </div>
      </div>
      <ul className="mt-3 space-y-2">
        {PREVIEW_BOXES.map((b) => (
          <li key={b.code} className="flex items-center gap-3 rounded-xl border bg-card p-2">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/90 text-white">
              <QrCode className="size-6" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{b.label}</span>
              <span className="block text-xs text-muted-foreground">{b.code}</span>
            </span>
            <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">{b.status}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <span className="rounded-xl bg-primary py-2 text-center text-xs font-semibold text-primary-foreground">Gia hạn / Dời lịch</span>
        <span className="rounded-xl bg-cta py-2 text-center text-xs font-semibold text-cta-foreground">Rút đồ lẻ</span>
      </div>
    </div>
  );
}

export function Testimonials({ limit }: { limit?: number }) {
  const items = limit ? TESTIMONIALS.slice(0, limit) : TESTIMONIALS;
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {items.map((t) => (
        <figure key={t.name} className="flex flex-col rounded-2xl border bg-card p-5">
          <ImagePlaceholder caption={t.photo} className="mb-4 aspect-[4/3]" tone="stone" />
          <div className="flex gap-0.5" aria-label={`${t.rating} trên 5 sao`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={cn("size-4", i < t.rating ? "fill-cta text-cta" : "text-border")} aria-hidden />
            ))}
          </div>
          <blockquote className="mt-2 flex-1 text-[15px]">“{t.quote}”</blockquote>
          <figcaption className="mt-3">
            <p className="font-semibold">{t.name}</p>
            <p className="text-sm text-muted-foreground">{t.context}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function FaqList({ groups = FAQ_GROUPS, flat = false }: { groups?: typeof FAQ_GROUPS; flat?: boolean }) {
  if (flat) {
    const items = groups.flatMap((g) => g.items).slice(0, 5);
    return (
      <Accordion className="rounded-2xl border bg-card px-5">
        {items.map((it) => (
          <AccordionItem key={it.q} value={it.q}>
            <AccordionTrigger className="py-4 text-base font-semibold">{it.q}</AccordionTrigger>
            <AccordionContent className="pb-4 text-base text-muted-foreground">{it.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    );
  }
  return (
    <div className="space-y-8">
      {groups.map((g) => (
        <section key={g.group}>
          <h3 className="mb-3 text-xl font-bold">{g.group}</h3>
          <Accordion className="rounded-2xl border bg-card px-5">
            {g.items.map((it) => (
              <AccordionItem key={it.q} value={it.q}>
                <AccordionTrigger className="py-4 text-base font-semibold">{it.q}</AccordionTrigger>
                <AccordionContent className="pb-4 text-base text-muted-foreground">{it.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
    </div>
  );
}
