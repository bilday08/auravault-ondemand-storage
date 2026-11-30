import Link from "next/link";
import { ArrowRight, Camera, Droplets, QrCode, ShieldCheck } from "lucide-react";
import { SectionHeading, ZaloIcon } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { QuickQuote } from "@/components/pricing/quick-quote";
import { CommitmentStrip, FaqList, HowItWorks, SegmentCards, Testimonials, VaultPreview } from "@/components/marketing/sections";
import { SITE } from "@/lib/site";

const TRUST_POINTS = [
  { icon: Camera, title: "Ảnh từng thùng", body: "Chụp lúc đóng gói tại nhà và lúc lên kệ." },
  { icon: QrCode, title: "Seal + mã QR", body: "Niêm phong tại chỗ, quét là biết thùng ở đâu." },
  { icon: Droplets, title: "Kho chống ẩm", body: "Xem nhiệt độ, độ ẩm khu kho ngay trên App." },
  { icon: ShieldCheck, title: "Bảo hiểm rõ ràng", body: "Quy tắc bồi thường công khai, ký bàn giao điện tử." },
];

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-secondary/70 to-transparent" aria-hidden />
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 pt-10 pb-14 md:pt-16 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-sm font-semibold text-primary shadow-sm">
              <span className="size-2 rounded-full bg-cta" aria-hidden /> {SITE.tagline}
            </p>
            <h1 className="mt-4 text-4xl leading-tight font-extrabold md:text-5xl lg:text-[56px]">
              Dọn nhà nhẹ tênh khi xây sửa – <span className="text-primary">Gửi trọ linh hoạt theo tuần</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground md:text-xl">
              Nhân viên Aura Vault đến tận nhà lấy đồ, đóng gói, cất kho chống ẩm và giao lại khi bạn cần. Tính theo thùng — chỉ trả phần
              mình dùng.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="#bao-gia-nhanh" className={buttonVariants({ variant: "cta", size: "lg" })}>
                Ước tính chi phí ngay <ArrowRight data-icon="inline-end" />
              </Link>
              <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo", size: "lg" })}>
                <ZaloIcon className="size-6" /> Chat Zalo tư vấn 1-1
              </a>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {TRUST_POINTS.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card text-primary shadow-sm">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-sm text-muted-foreground">{body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <QuickQuote />
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-14">
          <CommitmentStrip />
        </div>
      </section>

      {/* PHÂN KHÚC */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading eyebrow="Chọn gói phù hợp" title="Một đầu mối lo trọn: đóng gói, vận chuyển, lưu kho, giao trả" />
        <div className="mt-8">
          <SegmentCards />
        </div>
      </section>

      {/* CÁCH HOẠT ĐỘNG */}
      <section className="bg-card/60 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading eyebrow="Cách hoạt động" title="4 bước — bạn chỉ cần báo một lần" />
          <HowItWorks className="mt-8" />
          <Link href="/quy-trinh" className={buttonVariants({ variant: "link", className: "mt-4 px-0 text-base" })}>
            Xem quy trình chi tiết cho từng nhóm khách <ArrowRight data-icon="inline-end" />
          </Link>
        </div>
      </section>

      {/* KHO CỦA TÔI */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow="Kho của tôi"
            title="Đồ ở đâu, còn nguyên không — mở điện thoại là thấy"
            description="Mỗi thùng có mã QR, ảnh lúc đóng gói và lúc lên kệ, danh sách đồ bên trong. Theo dõi nhiệt độ, độ ẩm khu kho; gia hạn hay rút 1–2 thùng chỉ với 1 chạm."
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dang-nhap?demo=1" className={buttonVariants({ variant: "default", size: "lg" })}>
              Dùng thử tài khoản demo
            </Link>
            <Link href="/an-toan" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Tiêu chuẩn an toàn
            </Link>
          </div>
        </div>
        <VaultPreview />
      </section>

      {/* ĐÁNH GIÁ */}
      <section className="bg-card/60 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading eyebrow="Khách hàng nói gì" title="Yên tâm như gửi nhà người thân" />
          <div className="mt-8">
            <Testimonials />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionHeading eyebrow="Hỏi đáp" title="Câu hỏi thường gặp" description="Đồ cấm gửi, gia hạn, bảo hiểm, thanh toán…" />
          <Link href="/hoi-dap" className={buttonVariants({ variant: "outline", className: "mt-6" })}>
            Xem tất cả câu hỏi
          </Link>
        </div>
        <FaqList flat />
      </section>
    </>
  );
}
