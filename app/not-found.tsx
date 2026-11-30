import Link from "next/link";
import { Home, PackageSearch, Warehouse } from "lucide-react";
import { Logo } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";

/** 404 theo mẫu "Trạng thái rỗng" của design system: icon 48 trong ô primary-50, tiêu đề h4, 1–2 hành động. */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-neutral-50 px-4 py-12 text-center">
      <Logo />
      <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-xl border-2 border-dashed border-neutral-200 bg-white px-6 py-10">
        <span className="mb-1 grid size-24 place-items-center rounded-2xl border border-primary-100 bg-primary-50 text-primary-700" aria-hidden>
          <PackageSearch className="size-12" strokeWidth={1.75} />
        </span>
        <h1 className="text-h4 font-extrabold">Không tìm thấy trang</h1>
        <p className="max-w-sm text-body-lg text-neutral-600">Trang bạn tìm không tồn tại hoặc bạn không có quyền xem.</p>
        <div className="mt-3 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <Home data-icon="inline-start" strokeWidth={1.75} /> Trang chủ
          </Link>
          <Link href="/app/kho" className={buttonVariants({ variant: "cta", size: "lg" })}>
            <Warehouse data-icon="inline-start" strokeWidth={1.75} /> Kho của tôi
          </Link>
        </div>
      </div>
    </div>
  );
}
