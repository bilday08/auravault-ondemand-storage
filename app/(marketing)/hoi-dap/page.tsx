import type { Metadata } from "next";
import { CircleHelp, GraduationCap, House, Star } from "lucide-react";
import { SectionHeading } from "@/components/brand";
import { FAQ_ICONS } from "@/components/marketing/faq-icons";
import { FaqNav } from "@/components/marketing/faq-nav";
import { Container, HumanHelpCard, PageHero } from "@/components/marketing/primitives";
import { FaqItem, TestimonialCard } from "@/components/marketing/sections";
import { FAQ_GROUPS, SEGMENT_TAG, TESTIMONIALS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Đánh giá & Hỏi đáp",
  description: "Đánh giá của chủ nhà sửa nhà và sinh viên chuyển trọ; giải đáp về đồ cấm gửi, gia hạn, dời lịch, quá hạn, bảo hiểm và thanh toán.",
};

export default function FaqPage() {
  return (
    <>
      <section className="pt-5 pb-12 md:pt-10 md:pb-20">
        <Container>
          <PageHero
            crumb="Đánh giá & Hỏi đáp"
            title="Đánh giá & Hỏi đáp"
            description="Nghe chính khách hàng kể lại – kèm ảnh bàn giao. Và câu trả lời rõ ràng cho những điều bạn còn băn khoăn trước khi gửi đồ."
          >
            <div className="flex flex-wrap gap-2">
              <a href="#danh-gia" className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-neutral-200 bg-white px-4 text-base font-bold hover:border-primary-300">
                <Star aria-hidden className="size-[18px] text-primary-700" strokeWidth={1.75} /> Đánh giá khách hàng
              </a>
              <a href="#hoi-dap" className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-neutral-200 bg-white px-4 text-base font-bold hover:border-primary-300">
                <CircleHelp aria-hidden className="size-[18px] text-primary-700" strokeWidth={1.75} /> Câu hỏi thường gặp
              </a>
            </div>
          </PageHero>

          <div id="danh-gia" className="mt-12 scroll-mt-28 md:mt-16">
            <SectionHeading
              eyebrow="Đánh giá"
              eyebrowIcon={Star}
              title="Khách hàng nói gì"
              description="Đánh giá sau khi nhận lại đồ, kèm ảnh bàn giao từ chính đơn hàng."
            />
            {(["renovation", "student"] as const).map((seg) => {
              const Icon = seg === "renovation" ? House : GraduationCap;
              return (
                <div key={seg} className="mt-8 flex flex-col gap-4 md:mt-10">
                  <h3 className="flex items-center gap-3 text-[22px] font-extrabold">
                    <span className="grid size-10 place-items-center rounded-xl bg-primary-100 text-primary-700" aria-hidden>
                      <Icon className="size-5" strokeWidth={1.75} />
                    </span>
                    {SEGMENT_TAG[seg]}
                  </h3>
                  <div className="grid gap-4 md:grid-cols-3 md:gap-5">
                    {TESTIMONIALS.filter((t) => t.segment === seg).map((t) => (
                      <TestimonialCard key={t.name} t={t} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section id="hoi-dap" className="scroll-mt-24 bg-neutral-100 py-12 md:py-24">
        <Container>
          <SectionHeading eyebrow="Hỏi đáp" eyebrowIcon={CircleHelp} title="Câu hỏi thường gặp" />
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[344px_minmax(0,1fr)] lg:gap-12">
            <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
              <FaqNav groups={FAQ_GROUPS} />
              <HumanHelpCard title="Chưa thấy câu trả lời?" className="hidden lg:flex" />
            </div>
            <div className="flex min-w-0 flex-col gap-10">
              {FAQ_GROUPS.map((g, gi) => {
                const Icon = FAQ_ICONS[g.icon];
                return (
                  <section key={g.id} id={g.id} aria-labelledby={`${g.id}-t`} className="flex scroll-mt-28 flex-col gap-3">
                    <h3 id={`${g.id}-t`} className="flex items-center gap-2.5 text-[22px] font-extrabold">
                      <span className="grid size-10 place-items-center rounded-full bg-primary-100 text-primary-700" aria-hidden>
                        <Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      {g.group}
                    </h3>
                    {g.items.map((it, i) => (
                      <FaqItem key={it.q} q={it.q} a={it.a} open={gi < 2 && i === 0} />
                    ))}
                  </section>
                );
              })}
              <HumanHelpCard title="Chưa thấy câu trả lời?" className="lg:hidden" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
