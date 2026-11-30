"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, LogOut, MessageCircle, ShieldCheck, UserRound, Wallet, Warehouse } from "lucide-react";
import { Logo, ZaloIcon } from "@/components/brand";
import { signOut } from "@/app/actions/auth";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/app/kho", label: "Kho của tôi", icon: Warehouse },
  { href: "/app/dat-lich", label: "Đặt lịch", icon: CalendarDays },
  { href: "/app/thong-bao", label: "Thông báo", icon: Bell },
  { href: "/app/vi", label: "Ví", icon: Wallet },
  { href: "/app/tai-khoan", label: "Tài khoản", icon: UserRound },
];

const SIDEBAR = [
  { href: "/app/kho", label: "Kho của tôi", icon: Warehouse },
  { href: "/app/dat-lich", label: "Đặt lịch", icon: CalendarDays },
  { href: "/app/thong-bao", label: "Thông báo", icon: Bell },
  { href: "/app/vi", label: "Ví & Hợp đồng", icon: Wallet },
  { href: "/app/ho-tro", label: "Hỗ trợ", icon: MessageCircle },
  { href: "/app/tai-khoan", label: "Tài khoản", icon: UserRound },
];

/** Màn hình dạng luồng (có thanh hành động riêng ở đáy) → ẩn tab bar trên mobile. */
const FLOW_ROUTES = [/^\/app\/dat-lich/, /^\/app\/rut-do/, /^\/app\/danh-gia/, /^\/app\/don\/[^/]+\/(theo-doi|ban-giao|thanh-toan)/];

export function AppShell({
  children,
  name,
  phone,
  unread,
  isAdmin,
}: {
  children: React.ReactNode;
  name: string;
  phone?: string | null;
  unread: number;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const flow = FLOW_ROUTES.some((r) => r.test(pathname));
  const initial = (name.trim().split(/\s+/).at(-1) ?? "").charAt(0).toUpperCase() || "?";

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="sticky top-0 hidden h-dvh w-[272px] shrink-0 flex-col gap-6 overflow-y-auto border-r border-neutral-200 bg-white px-4 py-5 md:flex">
        <div className="px-1.5">
          <Logo href="/app/kho" />
        </div>
        <nav className="flex flex-col gap-1" aria-label="Điều hướng chính">
          {SIDEBAR.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={cn(
                "flex min-h-[52px] items-center gap-3 rounded-md px-3.5 text-[17px] font-semibold text-foreground transition-colors hover:bg-primary-50",
                active(href) && "bg-primary-700 font-extrabold text-white hover:bg-primary-700",
              )}
            >
              <Icon className="size-[22px] shrink-0" aria-hidden strokeWidth={1.75} />
              {label}
              {href === "/app/thong-bao" && unread > 0 && (
                <span
                  className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-danger-700 px-1.5 text-[13px] font-extrabold text-white"
                  aria-label={`${unread} chưa đọc`}
                >
                  {unread}
                </span>
              )}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className="flex min-h-[52px] items-center gap-3 rounded-md px-3.5 text-[17px] font-semibold text-primary-700 hover:bg-primary-50"
            >
              <ShieldCheck className="size-[22px]" aria-hidden strokeWidth={1.75} /> Trang quản trị
            </Link>
          )}
        </nav>

        <div className="mt-auto flex flex-col gap-2.5 rounded-lg border border-primary-200 bg-primary-50 p-4">
          <p className="text-base font-extrabold">Cần người hướng dẫn?</p>
          <p className="text-[15px] leading-snug text-neutral-600">Zalo và hotline trực 24/7.</p>
          <a
            href={SITE.zaloUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-md bg-zalo-500 px-5 text-button font-bold text-white hover:bg-zalo-600"
          >
            <ZaloIcon className="size-5" /> Chat Zalo
          </a>
        </div>
        <div className="flex items-center gap-2.5 px-1.5">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-100 font-extrabold text-primary-800">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-extrabold">{name || "Khách hàng"}</p>
            {phone && <p className="truncate text-sm text-neutral-600">{phone}</p>}
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="grid size-10 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100"
              aria-label="Đăng xuất"
              title="Đăng xuất"
            >
              <LogOut className="size-5" aria-hidden />
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className={cn("mx-auto w-full max-w-[1128px] flex-1 px-4 pt-5 md:px-10 md:pt-8 md:pb-14", flow ? "pb-10" : "pb-28")}>{children}</main>
      </div>

      {!flow && (
        <nav
          className="fixed inset-x-0 bottom-0 z-40 flex border-t border-neutral-200 bg-white px-1 pb-[max(10px,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(28,42,42,0.06)] md:hidden"
          aria-label="Điều hướng chính"
        >
          {TABS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              aria-label={href === "/app/thong-bao" && unread > 0 ? `${label}, ${unread} chưa đọc` : undefined}
              className={cn(
                "relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 border-t-[3px] border-transparent text-[13px] font-semibold whitespace-nowrap text-neutral-600",
                active(href) && "border-primary-700 font-extrabold text-primary-700",
              )}
            >
              <Icon className="size-6" aria-hidden strokeWidth={1.75} />
              {label}
              {href === "/app/thong-bao" && unread > 0 && (
                <span className="absolute top-1 left-1/2 ml-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-danger-700 px-1 text-xs font-extrabold text-white">
                  {unread}
                </span>
              )}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
