import Link from "next/link";
import { ArrowRight, BadgeCheck, Calendar, CircleHelp, Layers, ListChecks, Lock, QrCode, ShieldCheck, Smartphone, Star, Warehouse } from "lucide-react";
import { ImagePlaceholder, SectionHeading } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { QuickQuote } from "@/components/pricing/quick-quote";
import { Chip, Container, CtaBanner, EstimateButton, HumanHelpCard, ZaloButton } from "@/components/marketing/primitives";
import { CommitmentStrip, FaqList, HowItWorks, SegmentCards, Testimonials, VaultFeatureList, VaultPreview } from "@/components/marketing/sections";
import { HOME_FAQ } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      {/* HERO + BÁO GIÁ NHANH */}
      <section className="pt-5 pb-12 md:pt-14 md:pb-[72px]">
        <Container className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6 lg:flex-[1_1_520px]">
            <Chip icon={Smartphone} className="min-h-0 py-1.5 font-bold text-primary-700">
              {SITE.tagline}
            </Chip>
            <h1 className="text-[32px] leading-10 font-extrabold tracking-[-0.025em] md:text-display md:leading-16">
              Dọn nhà nhẹ tênh khi xây sửa – Gửi trọ linh hoạt theo tuần
            </h1>
            <p className="max-w-[560px] text-[17px] leading-[1.6] text-neutral-600 md:text-xl">
              Kho riêng trong điện thoại – nhân viên đến tận nhà lấy, đóng gói, cất kho chống ẩm và giao lại khi bạn cần.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <EstimateButton href="#bao-gia-nhanh" />
              <ZaloButton />
            </div>
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap">
              <Chip icon={BadgeCheck} tone="success">
                Không phí ẩn
              </Chip>
              <Chip icon={ShieldCheck}>Bảo hiểm đến 50 triệu</Chip>
              <Chip icon={QrCode}>Seal + mã QR từng thùng</Chip>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <ImagePlaceholder caption="Ảnh nhân viên Aura Vault đóng gói, dán seal tại nhà khách" tone="teal" icon={Lock} className="h-[180px] rounded-[20px] md:h-[200px]" />
              <ImagePlaceholder
                caption="Ảnh kệ kho cao, khô ráo, thùng dán mã QR"
                tone="stone"
                icon={Warehouse}
                className="hidden h-[200px] rounded-[20px] sm:flex"
              />
            </div>
          </div>
          <div className="lg:flex-[0_1_540px]">
            <QuickQuote />
          </div>
        </Container>
      </section>

      <CommitmentStrip />

      {/* GÓI DỊCH VỤ */}
      <section className="py-12 md:py-24">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="Gói dịch vụ"
            eyebrowIcon={Layers}
            title="Chọn gói đúng với hoàn cảnh của bạn"
            description="Hai nhu cầu khác nhau, hai cách tính giá khác nhau – nhưng cùng một cam kết: không phí ẩn."
            className="max-md:mx-0 max-md:items-start max-md:text-left"
          />
          <div className="mt-8 md:mt-12">
            <SegmentCards />
          </div>
        </Container>
      </section>

      {/* CÁCH HOẠT ĐỘNG */}
      <section className="bg-neutral-100 py-12 md:py-24">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="Quy trình"
            eyebrowIcon={ListChecks}
            title="Cách hoạt động – 4 bước, bạn không phải khiêng"
            className="max-md:mx-0 max-md:items-start max-md:text-left"
          />
          <HowItWorks className="mt-8 md:mt-12" />
          <div className="mt-4 flex justify-center md:mt-8">
            <Link href="/quy-trinh" className={buttonVariants({ variant: "ghost" })}>
              Xem quy trình chi tiết
              <ArrowRight aria-hidden />
            </Link>
          </div>
        </Container>
      </section>

      {/* KHO CỦA TÔI */}
      <section className="bg-primary-50 py-12 md:py-24">
        <Container className="grid gap-8 lg:grid-cols-[1fr_320px] lg:grid-rows-[auto_auto_1fr] lg:gap-x-24 lg:gap-y-8">
          <SectionHeading
            eyebrow="Kho của tôi"
            eyebrowIcon={Smartphone}
            title="Đồ cất kho mà vẫn như ở nhà – mở điện thoại là thấy"
            description="Không còn phải hỏi “đồ của mình còn không, có bị ẩm không?”. Mọi thùng đều có ảnh, mã QR và vị trí kệ."
            className="lg:self-end"
          />
          <div className="lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:self-center">
            <VaultPreview />
          </div>
          <VaultFeatureList />
          <div className="hidden flex-wrap content-start gap-3 lg:flex">
            <Link href="/app/dat-lich" className={buttonVariants({ variant: "cta", size: "lg" })}>
              <Calendar aria-hidden />
              Đặt lịch ngay
            </Link>
            <Link href="/an-toan" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Xem cách bảo quản
            </Link>
          </div>
        </Container>
      </section>

      {/* ĐÁNH GIÁ */}
      <section className="py-12 md:py-24">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="Đánh giá"
            eyebrowIcon={Star}
            title="Khách hàng nói gì sau khi nhận lại đồ"
            description="Mỗi đánh giá kèm ảnh bàn giao từ đơn hàng."
            className="max-md:mx-0 max-md:items-start max-md:text-left"
          />
          <div className="mt-8 md:mt-12">
            <Testimonials />
          </div>
          <div className="mt-6 flex justify-center md:mt-10">
            <Link href="/hoi-dap" className={buttonVariants({ variant: "outline", className: "w-full sm:w-auto" })}>
              Xem tất cả đánh giá
              <ArrowRight aria-hidden />
            </Link>
          </div>
        </Container>
      </section>

      {/* HỎI ĐÁP */}
      <section className="bg-neutral-100 py-12 md:py-24">
        <Container className="grid gap-6 lg:grid-cols-[400px_1fr] lg:gap-16">
          <div className="flex flex-col gap-6">
            <SectionHeading eyebrow="Hỏi đáp" eyebrowIcon={CircleHelp} title="Câu hỏi thường gặp" />
            <HumanHelpCard className="hidden lg:flex" />
          </div>
          <div className="flex flex-col gap-3">
            <FaqList items={HOME_FAQ} />
            <Link href="/hoi-dap" className={buttonVariants({ variant: "ghost", className: "self-center lg:self-start" })}>
              Xem tất cả câu hỏi
              <ArrowRight aria-hidden />
            </Link>
            <HumanHelpCard className="mt-3 lg:hidden" />
          </div>
        </Container>
      </section>

      <CtaBanner />
    </>
  );
}
