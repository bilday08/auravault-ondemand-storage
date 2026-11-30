import Link from "next/link";
import { ClipboardList, LogOut, Warehouse, UserRound } from "lucide-react";
import { Logo } from "@/components/brand";
import { RealtimeListener } from "@/components/app/realtime";
import { signOut } from "@/app/actions/auth";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: { default: "Quản trị", template: "%s · Quản trị Aura Vault" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await requireAdmin();
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
          <Logo href="/admin" />
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">Điều phối</span>
          <nav className="flex gap-1" aria-label="Quản trị">
            <Link href="/admin" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 font-medium hover:bg-muted">
              <ClipboardList className="size-5" aria-hidden /> Đơn hàng
            </Link>
            <Link href="/admin/kho" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 font-medium hover:bg-muted">
              <Warehouse className="size-5" aria-hidden /> Khu kho
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm text-muted-foreground">
            <span className="hidden items-center gap-1 sm:inline-flex">
              <UserRound className="size-4" aria-hidden /> {profile.full_name}
            </span>
            <form action={signOut}>
              <button type="submit" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-muted">
                <LogOut className="size-4" aria-hidden /> Thoát
              </button>
            </form>
          </div>
        </div>
      </header>
      <RealtimeListener userId={user.id} scope="admin" />
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
