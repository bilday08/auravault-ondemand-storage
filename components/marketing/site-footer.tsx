import Link from "next/link";
import { Mail, MapPin, MessageCircleMore, Phone } from "lucide-react";
import { Logo } from "@/components/brand";
import { SITE } from "@/lib/site";

const SERVICE_LINKS = [
  { href: "/bang-gia", label: "Bảng giá" },
  { href: "/an-toan", label: "An toàn & Bảo quản" },
  { href: "/quy-trinh", label: "Quy trình" },
  { href: "/hoi-dap", label: "Đánh giá & Hỏi đáp" },
  { href: "/gop-y", label: "Góp ý dùng thử" },
];

const POLICY_LINKS = [
  { href: "/hoi-dap#thanh-toan", label: "Điều khoản dịch vụ" },
  { href: "/an-toan#bao-hiem", label: "Bảo hiểm & bồi thường" },
  { href: "/hoi-dap#do-cam-gui", label: "Danh mục đồ cấm gửi" },
  { href: "/hoi-dap", label: "Chính sách bảo mật" },
];

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="mb-1 text-base font-extrabold text-white">{title}</h3>
      {links.map((l) => (
        <Link key={l.label} href={l.href} className="inline-flex min-h-8 items-center text-base text-primary-200 hover:text-white hover:underline">
          {l.label}
        </Link>
      ))}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-primary-900 px-5 pt-12 pb-28 text-white md:px-12 md:pt-16 md:pb-10">
      <div className="mx-auto max-w-[1184px]">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="flex max-w-[360px] flex-col gap-4">
            <Logo className="text-white [&>span:first-child]:bg-white [&>span:first-child_svg]:stroke-primary-700 [&>span:first-child_circle]:fill-primary-700" />
            <p className="text-base leading-relaxed text-primary-200">Kho riêng trong điện thoại. {SITE.vision}.</p>
            <ul className="flex flex-col gap-2.5 text-base">
              <li className="flex items-center gap-2.5 text-primary-100">
                <MapPin aria-hidden className="size-5 shrink-0 text-accent-300" strokeWidth={1.75} />
                {SITE.address}
              </li>
              <li>
                <a href={`tel:${SITE.hotline.replace(/\s/g, "")}`} className="flex items-center gap-2.5 font-bold text-white hover:underline">
                  <Phone aria-hidden className="size-5 shrink-0 text-accent-300" strokeWidth={1.75} />
                  Hotline {SITE.hotline}
                </a>
              </li>
              <li>
                <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 font-bold text-white hover:underline">
                  <MessageCircleMore aria-hidden className="size-5 shrink-0 text-accent-300" strokeWidth={1.75} />
                  Zalo: Aura Vault – tư vấn 1-1
                </a>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`} className="flex items-center gap-2.5 text-primary-100 hover:text-white hover:underline">
                  <Mail aria-hidden className="size-5 shrink-0 text-accent-300" strokeWidth={1.75} />
                  {SITE.email}
                </a>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-10 sm:flex-row sm:gap-14">
            <FooterLinks title="Dịch vụ" links={SERVICE_LINKS} />
            <FooterLinks title="Chính sách" links={POLICY_LINKS} />
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-[15px] text-primary-200 md:flex-row md:justify-between">
          <p>© 2026 Aura Vault · Dịch vụ lưu trữ đồ theo thùng tại TP.HCM</p>
          <p>Mã số doanh nghiệp: [MST]</p>
        </div>
        <p className="mt-2 text-sm text-primary-300/80">Website prototype cho dự án môn học – đánh giá, hình ảnh và số liệu vận hành mang tính minh họa.</p>
      </div>
    </footer>
  );
}
