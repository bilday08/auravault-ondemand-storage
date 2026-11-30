import type { Metadata } from "next";
import { Check, GraduationCap, House, MapPin, PackageOpen, RotateCcw, Users, type LucideIcon } from "lucide-react";
import { ImagePlaceholder, SectionHeading } from "@/components/brand";
import { Container, CtaBanner, PageHero } from "@/components/marketing/primitives";
import { STEP_ICONS } from "@/components/marketing/sections";
import { FLEX_CASES, FLOWS, HOW_IT_WORKS } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Quy trình hoạt động",
  description: "4 bước từ đặt lịch đến giao trả, và luồng giao dịch riêng cho hộ sửa nhà và sinh viên chuyển trọ.",
};

const FLEX_ICONS: LucideIcon[] = [RotateCcw, MapPin, PackageOpen];

function TagChip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "teal" | "amber" }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[15px] leading-snug font-bold",
        tone === "neutral" && "bg-neutral-100 text-neutral-900",
        tone === "teal" && "bg-primary-100 text-primary-800",
        tone === "amber" && "bg-accent-100 text-accent-800",
      )}
    >
      {tone === "amber" ? <RotateCcw aria-hidden className="size-4 shrink-0" /> : <Check aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />}
      {children}
    </span>
  );
}

export default function ProcessPage() {
  return (
    <>
      <section className="pt-5 pb-12 md:pt-10 md:pb-24">
        <Container>
          <PageHero
            crumb="Quy trình"
            title="Quy trình hoạt động"
            description="Từ lúc đặt lịch đến khi nhận lại đồ – 4 bước, mỗi bước đều có ảnh và xác nhận trên app. Bạn không phải khiêng, không phải đoán chi phí."
          />
          <ol aria-label="4 bước" className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 lg:grid-cols-4 lg:gap-5">
            {HOW_IT_WORKS.map((s, i) => {
              const Icon = STEP_ICONS[i];
              return (
                <li key={s.title} className="flex flex-col gap-3.5 rounded-[20px] border border-neutral-200 bg-white p-3.5">
                  <div className="relative">
                    <ImagePlaceholder caption={s.photo} tone={i % 2 === 0 ? "teal" : "stone"} icon={Icon} className="h-[170px] rounded-2xl pt-10 md:h-[190px]" />
                    <span className="absolute top-3 left-3 grid size-12 place-items-center rounded-full border-[3px] border-white bg-primary-700 text-xl font-extrabold text-white">
                      {i + 1}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2.5 px-1.5 pb-2">
                    <h3 className="flex items-start gap-2 text-xl leading-snug font-extrabold">
                      <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary-700" strokeWidth={1.75} />
                      {s.title}
                    </h3>
                    <p className="text-base leading-relaxed text-neutral-600">{s.detail}</p>
                    <div className="mt-auto flex flex-col gap-2 pt-1">
                      {s.tags.map((t) => (
                        <TagChip key={t}>{t}</TagChip>
                      ))}
                      {s.highlight && <TagChip tone="amber">{s.highlight}</TagChip>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      {/* LUỒNG GIAO DỊCH */}
      <section className="bg-neutral-100 py-12 md:py-24">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="Luồng giao dịch"
            eyebrowIcon={Users}
            title="Hai luồng riêng cho hai nhóm khách"
            description="Chọn đúng luồng của bạn để biết trước mình trả gì, khi nào – và ai làm gì ở từng bước."
            className="max-md:mx-0 max-md:items-start max-md:text-left"
          />
          <div className="mt-8 grid gap-6 md:mt-12 lg:grid-cols-2">
            {(["renovation", "student"] as const).map((key) => {
              const flow = FLOWS[key];
              const reno = key === "renovation";
              const Icon = reno ? House : GraduationCap;
              return (
                <article
                  key={key}
                  id={reno ? "luong-sua-nha" : "luong-sinh-vien"}
                  className="scroll-mt-28 overflow-hidden rounded-[24px] border border-neutral-200 bg-white shadow-sm"
                >
                  <header className={cn("flex items-center gap-3.5 px-5 py-5 md:px-6", reno ? "bg-primary-700 text-white" : "bg-accent-500 text-on-accent")}>
                    <span className={cn("grid size-12 shrink-0 place-items-center rounded-[14px]", reno ? "bg-white/15" : "bg-white/35")} aria-hidden>
                      <Icon className="size-6" strokeWidth={1.75} />
                    </span>
                    <div>
                      <h3 className="text-[22px] leading-tight font-extrabold md:text-2xl">{flow.title}</h3>
                      <p className={cn("text-base font-bold", reno ? "text-primary-200" : "text-accent-800")}>{flow.subtitle}</p>
                    </div>
                  </header>
                  <ol className="flex flex-col px-5 py-6 md:px-6">
                    {flow.steps.map((st, i) => {
                      const last = i === flow.steps.length - 1;
                      return (
                        <li key={st.stage} className="relative flex gap-4 pb-6 last:pb-0">
                          {!last && <span aria-hidden className="absolute top-11 bottom-0 left-[21px] border-l-2 border-dashed border-primary-300" />}
                          <span className="relative grid size-11 shrink-0 place-items-center rounded-full border-2 border-primary-700 bg-white text-lg font-extrabold text-primary-700">
                            {i + 1}
                          </span>
                          <div className="flex flex-col gap-1.5 pt-1.5">
                            <h4 className="text-lg font-extrabold">{st.stage}</h4>
                            <p className="text-base leading-relaxed text-neutral-600">{st.body}</p>
                            <TagChip tone="teal">{st.tag}</TagChip>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* LINH HOẠT */}
      <section className="pt-12 md:pt-24">
        <Container>
          <SectionHeading eyebrow="Linh hoạt" eyebrowIcon={RotateCcw} title="Kế hoạch thay đổi? Không sao." />
          <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
            {FLEX_CASES.map((c, i) => {
              const Icon = FLEX_ICONS[i];
              return (
                <article key={c.title} className="flex flex-col gap-3 rounded-[20px] border border-neutral-200 bg-white p-6">
                  <span className="grid size-12 place-items-center rounded-[14px] bg-accent-100 text-accent-800" aria-hidden>
                    <Icon className="size-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="text-xl font-extrabold">{c.title}</h3>
                  <p className="text-base leading-relaxed text-neutral-600">{c.body}</p>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}
