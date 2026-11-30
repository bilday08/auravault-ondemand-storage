import type { Metadata } from "next";
import { SectionHeading } from "@/components/brand";
import { Estimator } from "@/components/pricing/estimator";
import { AddonPriceTable, PolicyCards, StoragePriceTable } from "@/components/pricing/price-tables";
import { quoteFromParams } from "@/lib/pricing/params";

export const metadata: Metadata = {
  title: "Dịch vụ & Bảng giá",
  description: "Bảng giá lưu kho theo thùng, dịch vụ đóng gói, vận chuyển và công cụ ước tính chi phí tức thì — không phí ẩn.",
};

export default async function PricingPage({ searchParams }: PageProps<"/bang-gia">) {
  const initial = quoteFromParams(await searchParams);
  return (
    <div className="pb-24 lg:pb-0">
      <section className="bg-gradient-to-b from-secondary/70 to-transparent">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-8">
          <h1 className="text-4xl font-extrabold md:text-5xl">Dịch vụ & Bảng giá minh bạch</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            Tính theo thùng và theo thời gian thực dùng. Chọn thông tin bên dưới — hệ thống báo tổng tiền ngay lập tức, cam kết không phí ẩn.
          </p>
        </div>
      </section>

      <section id="uoc-tinh" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-8">
        <SectionHeading title="Công cụ ước tính giá" description="Gói, số thùng, thời gian, đóng gói và vận chuyển — giá cập nhật theo từng lựa chọn." />
        <div className="mt-6">
          <Estimator initial={initial} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 py-12">
        <SectionHeading
          title="Bảng giá lưu kho cơ bản"
          description="Gói Sinh viên chuyển trọ tính theo tuần (tối thiểu 1 tuần). Gói Xây/Sửa nhà tính theo tháng, theo thể tích hoặc combo phòng."
        />
        <StoragePriceTable />
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 py-12">
        <SectionHeading title="Dịch vụ gia tăng" description="Đóng gói & vận chuyển tận nơi — chọn trọn gói hoặc từng khâu." />
        <AddonPriceTable />
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 py-12">
        <SectionHeading title="Chính sách đặt cọc & ưu đãi" />
        <PolicyCards />
      </section>
    </div>
  );
}
