import type { Metadata } from "next";
import { BadgeCheck, RotateCcw, ShieldCheck } from "lucide-react";
import { Chip, Container, PageHero } from "@/components/marketing/primitives";
import { PricingExplorer } from "@/components/pricing/estimator";
import { DEFAULT_QUOTE, quoteFromParams } from "@/lib/pricing/params";

export const metadata: Metadata = {
  title: "Dịch vụ & Bảng giá",
  description: "Bảng giá lưu kho theo thùng, dịch vụ đóng gói, vận chuyển và công cụ ước tính chi phí tức thì — không phí ẩn.",
};

export default async function PricingPage({ searchParams }: PageProps<"/bang-gia">) {
  const sp = await searchParams;
  const segment = sp.segment === "student" || sp.segment === "renovation" ? sp.segment : null;
  // ?segment=… (từ thẻ gói trang chủ) mở đúng tab; đủ tham số báo giá thì khôi phục cấu hình.
  const initial = (sp.plan ? quoteFromParams(sp) : null) ?? (segment ? DEFAULT_QUOTE[segment] : null);
  return (
    <section className="pt-5 pb-16 md:pt-10 md:pb-24">
      <Container>
        <PageHero
          crumb="Bảng giá"
          title="Dịch vụ & Bảng giá"
          description="Giá niêm yết công khai cho từng thùng, từng gói. Tính trước tổng chi phí – cam kết không phí ẩn, không phát sinh khi bốc xếp."
        >
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap">
            <Chip icon={BadgeCheck} tone="success">
              Không phí ẩn
            </Chip>
            <Chip icon={RotateCcw}>Gia hạn không phạt</Chip>
            <Chip icon={ShieldCheck}>Bảo hiểm theo gói</Chip>
          </div>
        </PageHero>
        <PricingExplorer initial={initial} />
      </Container>
    </section>
  );
}
