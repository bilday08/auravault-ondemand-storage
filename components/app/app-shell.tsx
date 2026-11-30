"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarPlus, LifeBuoy, LogOut, UserRound, Wallet, Warehouse, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand";
import { signOut } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/app/kho", label: "Kho của tôi", icon: Warehouse },
  { href: "/app/dat-lich", label: "Đặt lịch", icon: CalendarPlus },
  { href: "/app/thong-bao", label: "Thông báo", icon: Bell },
  { href: "/app/vi", label: "Ví", icon: Wallet },
  { href: "/app/tai-khoan", label: "Tài khoản", icon: UserRound },
];

export function AppShell({
  children,
  name,
  unread,
  isAdmin,
}: {
  children: React.ReactNode;
  name: string;
  unread: number;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-card p-5 md:flex">
        <Logo href="/app/kho" />
        <p className="mt-6 text-sm text-muted-foreground">Xin chào,</p>
        <p className="truncate font-semibold">{name || "bạn"}</p>
        <nav className="mt-6 flex flex-col gap-1" aria-label="Ứng dụng">
          {TABS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium hover:bg-muted",
                active(href) && "bg-secondary text-secondary-foreground",
              )}
            >
              <Icon className="size-5" aria-hidden />
              {label}
              {href === "/app/thong-bao" && unread > 0 && (
                <span className="ml-auto rounded-full bg-cta px-2 text-sm font-bold text-cta-foreground">{unread}</span>
              )}
            </Link>
          ))}
          <Link
            href="/app/ho-tro"
            className={cn("flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium hover:bg-muted", active("/app/ho-tro") && "bg-secondary")}
          >
            <LifeBuoy className="size-5" aria-hidden /> Hỗ trợ & khiếu nại
          </Link>
          {isAdmin && (
            <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-primary hover:bg-muted">
              <ShieldCheck className="size-5" aria-hidden /> Trang quản trị
            </Link>
          )}
        </nav>
        <form action={signOut} className="mt-auto">
          <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-muted-foreground hover:bg-muted">
            <LogOut className="size-5" aria-hidden /> Đăng xuất
          </button>
        </form>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-card/95 px-4 backdrop-blur md:hidden">
          <Logo href="/app/kho" className="[&>span:last-child]:text-lg" />
          <Link href="/app/ho-tro" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-primary">
            <LifeBuoy className="size-4" aria-hidden /> Hỗ trợ
          </Link>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 pb-28 md:px-8 md:pt-8 md:pb-12">{children}</main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Thanh điều hướng"
      >
        {TABS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground",
              active(href) && "text-primary",
            )}
          >
            <Icon className="size-6" aria-hidden />
            {label}
            {href === "/app/thong-bao" && unread > 0 && (
              <span className="absolute top-2 right-[calc(50%-20px)] grid size-5 place-items-center rounded-full bg-cta text-[11px] font-bold text-cta-foreground">
                {unread}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}
