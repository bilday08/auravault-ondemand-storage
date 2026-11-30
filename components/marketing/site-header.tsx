"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, LogIn } from "lucide-react";
import { Logo } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { NAV } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/96 backdrop-blur-sm">
      {/* Desktop */}
      <div className="mx-auto hidden h-20 max-w-[1280px] items-center justify-between gap-6 px-12 lg:flex">
        <Logo />
        <nav aria-label="Menu chính" className="flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "inline-flex min-h-12 items-center border-b-[3px] px-4 text-[17px] text-neutral-900 transition-colors hover:text-primary-700",
                isActive(item.href) ? "border-primary-700 font-extrabold text-primary-700" : "border-transparent font-semibold",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/dang-nhap" className={buttonVariants({ variant: "ghost" })}>
            <LogIn aria-hidden />
            Đăng nhập
          </Link>
          <Link href="/app/dat-lich" className={buttonVariants({ variant: "cta" })}>
            <Calendar aria-hidden />
            Đặt lịch ngay
          </Link>
        </div>
      </div>

      {/* Mobile / tablet */}
      <div className="lg:hidden">
        <div className="flex h-16 items-center justify-between gap-2 px-4">
          <Logo className="shrink-0 gap-2 whitespace-nowrap [&>span:first-child]:size-[34px] [&>span:first-child]:rounded-[10px] [&>span:last-child]:text-[19px]" />
          <div className="flex items-center gap-0.5">
            <Link href="/dang-nhap" className="inline-flex min-h-12 items-center px-2 text-base font-bold whitespace-nowrap text-primary-700">
              Đăng nhập
            </Link>
            <Link
              href="/app/dat-lich"
              className="inline-flex min-h-12 items-center rounded-md bg-accent-500 px-3.5 text-[17px] font-bold whitespace-nowrap text-on-accent hover:bg-accent-600"
            >
              Đặt lịch
            </Link>
          </div>
        </div>
        <nav aria-label="Menu chính" className="grid grid-cols-4 gap-1.5 px-4 pb-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center justify-center rounded-full border-2 px-1 text-base font-bold whitespace-nowrap",
                isActive(item.href) ? "border-primary-700 bg-primary-700 text-white" : "border-neutral-200 bg-white text-neutral-900",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
