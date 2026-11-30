import Link from "next/link";
import { Phone } from "lucide-react";
import { Logo, ZaloIcon } from "@/components/brand";
import { NAV, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-[#0b3f3d] text-white/85">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo className="text-white [&>span:first-child]:bg-white [&>span:first-child]:text-primary" />
          <p className="mt-3 max-w-md text-base">{SITE.vision}.</p>
          <p className="mt-4 text-sm text-white/70">Công ty TNHH Aura Vault · Thành lập 2026 · {SITE.address}</p>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">Khám phá</h3>
          <ul className="space-y-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/gop-y" className="hover:text-white hover:underline">
                Góp ý dùng thử
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">Liên hệ 24/7</h3>
          <ul className="space-y-3">
            <li className="flex items-center gap-2">
              <Phone className="size-5" aria-hidden /> Hotline: {SITE.hotline}
            </li>
            <li>
              <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-white hover:underline">
                <ZaloIcon className="size-5" /> Chat Zalo tư vấn 1-1
              </a>
            </li>
            <li className="text-sm text-white/70">{SITE.email}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-white/60">
          © 2026 Aura Vault. Website prototype cho dự án môn học — đánh giá, hình ảnh và số liệu vận hành mang tính minh họa.
        </p>
      </div>
    </footer>
  );
}
