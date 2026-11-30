import Link from "next/link";
import { LogOut } from "lucide-react";
import { RealtimeListener } from "@/components/app/realtime";
import { AdminNav } from "@/components/admin/admin-nav";
import { signOut } from "@/app/actions/auth";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: { default: "Quản trị", template: "%s · Quản trị Aura Vault" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await requireAdmin();
  const name = profile.full_name || "Điều phối viên";
  return (
    <div className="min-h-dvh bg-neutral-50 lg:flex">
      {/* Sidebar teal đậm 248px (design "Trang quản trị nhân viên"); dưới lg chuyển thành thanh trên cùng. */}
      <aside className="flex flex-col gap-4 bg-primary-900 px-3.5 py-4 lg:sticky lg:top-0 lg:h-dvh lg:w-[248px] lg:shrink-0 lg:gap-6 lg:py-5">
        <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-stretch">
          <div className="flex flex-col gap-1.5 px-1.5">
            <Link href="/admin" aria-label="Aura Vault – Trang quản trị" className="inline-flex min-h-12 items-center gap-2.5">
              <span className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-white" aria-hidden>
                <svg viewBox="0 0 24 24" className="size-[21px]" fill="none" stroke="#0F5E5B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 9.5 12 5l8 4.5v8.2a1.3 1.3 0 0 1-.7 1.15L12 22l-7.3-3.15A1.3 1.3 0 0 1 4 17.7z" />
                  <path d="M4 9.5 12 14l8-4.5" />
                  <path d="M12 14v8" />
                </svg>
              </span>
              <span className="text-[19px] leading-none font-extrabold tracking-[-0.02em] text-white">Aura Vault</span>
            </Link>
            <span className="pl-0.5 text-sm font-bold text-accent-300">Trang quản trị nhân viên</span>
          </div>
        </div>
        <AdminNav />
        <div className="mt-auto flex items-center gap-2.5 border-t border-primary-200/20 px-1.5 pt-3">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-300 font-extrabold text-on-accent">
            {name.trim().split(/\s+/).at(-1)?.[0]?.toUpperCase() ?? "A"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-extrabold text-white">{name}</p>
            <p className="text-sm text-primary-200">Điều phối viên</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              aria-label="Đăng xuất"
              className="grid size-11 place-items-center rounded-md text-primary-200 hover:bg-white/10 hover:text-white focus-visible:ring-3 focus-visible:ring-accent-300 focus-visible:outline-none"
            >
              <LogOut className="size-5" aria-hidden strokeWidth={1.75} />
            </button>
          </form>
        </div>
      </aside>
      <RealtimeListener userId={user.id} scope="admin" />
      <main className="min-w-0 flex-1 px-4 pt-6 pb-12 md:px-9 md:pt-7">{children}</main>
    </div>
  );
}
