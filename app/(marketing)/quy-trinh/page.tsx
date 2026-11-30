import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { HowItWorks } from "@/components/marketing/sections";
import { FLOWS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Quy trình hoạt động",
  description: "Đặt lịch → Đóng gói & bốc xếp tận nhà → Lưu kho & theo dõi qua App → Giao trả đúng hẹn. Luồng riêng cho hộ sửa nhà và sinh viên.",
};

export default function ProcessPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-secondary/70 to-transparent">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-10">
          <h1 className="text-4xl font-extrabold md:text-5xl">Quy trình hoạt động</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            Báo một lần, có người tới lấy tận nơi, đóng gói đàng hoàng, giá rõ ràng — và lấy lại được bất cứ khi nào cần.
          </p>
          <HowItWorks className="mt-8" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <SectionHeading title="Luồng giao dịch cho từng nhóm khách" description="Cùng một dịch vụ, hai cách đồng hành phù hợp hoàn cảnh." />
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {(["renovation", "student"] as const).map((key) => {
            const f = FLOWS[key];
            return (
              <article key={key} className="rounded-3xl border bg-card p-6">
                <p className="text-sm font-semibold text-primary">{f.subtitle}</p>
                <h3 className="text-2xl font-bold">{f.title}</h3>
                <ol className="mt-5 space-y-0">
                  {f.steps.map((s, i) => (
                    <li key={s.stage} className="relative flex gap-4 pb-6 last:pb-0">
                      {i < f.steps.length - 1 && <span className="absolute top-10 left-[19px] h-[calc(100%-2.5rem)] w-0.5 bg-border" aria-hidden />}
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-bold text-primary">{i + 1}</span>
                      <div>
                        <h4 className="font-bold">{s.stage}</h4>
                        <p className="mt-1 text-muted-foreground">{s.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link
                  href={`/app/dat-lich?segment=${key}`}
                  className={buttonVariants({ variant: key === "student" ? "cta" : "default", size: "lg", className: "mt-6 w-full" })}
                >
                  {key === "student" ? "Đặt gói chuyển trọ" : "Đặt gói sửa nhà"}
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
