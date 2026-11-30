import type { Metadata } from "next";
import { SectionHeading, ZaloIcon } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { FaqList, Testimonials } from "@/components/marketing/sections";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Đánh giá & Hỏi đáp",
  description: "Phản hồi từ chủ nhà sửa nhà và sinh viên đã gửi đồ; giải đáp về đồ cấm gửi, gia hạn, dời lịch, bảo hiểm và thanh toán.",
};

export default function FaqPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-secondary/70 to-transparent">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-10">
          <h1 className="text-4xl font-extrabold md:text-5xl">Đánh giá & Hỏi đáp</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Nghe khách hàng kể lại trải nghiệm, và mọi điều bạn cần biết trước khi gửi đồ.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <SectionHeading title="Đánh giá thực tế" description="Kèm hình ảnh bàn giao — dữ liệu minh họa cho prototype." />
        <div className="mt-6">
          <Testimonials />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_320px]">
        <div>
          <SectionHeading title="Câu hỏi thường gặp" />
          <div className="mt-6">
            <FaqList />
          </div>
        </div>
        <aside className="h-fit rounded-3xl bg-primary p-6 text-primary-foreground lg:sticky lg:top-24">
          <h2 className="text-xl font-bold">Chưa thấy câu trả lời?</h2>
          <p className="mt-2 text-primary-foreground/85">Nhân viên tư vấn trực Zalo và hotline 24/7, khảo sát tận nơi cho hộ sửa nhà.</p>
          <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo", size: "lg", className: "mt-5 w-full" })}>
            <ZaloIcon className="size-6" /> Chat Zalo tư vấn 1-1
          </a>
          <p className="mt-3 text-center text-sm text-primary-foreground/85">Hotline: {SITE.hotline}</p>
        </aside>
      </section>
    </>
  );
}
