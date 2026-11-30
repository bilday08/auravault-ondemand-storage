"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Logo } from "@/components/brand";
import { buttonVariants, Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:h-20">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Chính">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-base font-medium text-foreground/80 hover:bg-muted hover:text-foreground",
                pathname === item.href && "bg-secondary text-secondary-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/dang-nhap" className={buttonVariants({ variant: "ghost" })}>
            Đăng nhập
          </Link>
          <Link href="/app/dat-lich" className={buttonVariants({ variant: "cta" })}>
            Đặt lịch ngay
          </Link>
        </div>
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Mở menu" />}>
            <Menu className="size-6" />
          </SheetTrigger>
          <SheetContent side="right" className="w-[86%] p-6">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Logo className="mb-4" />
            <nav className="flex flex-col gap-1" aria-label="Menu di động">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-lg px-3 py-3 text-lg font-medium hover:bg-muted">
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-3">
              <Link href="/dang-nhap" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Đăng nhập
              </Link>
              <Link href="/app/dat-lich" className={buttonVariants({ variant: "cta", size: "lg" })}>
                Đặt lịch ngay
              </Link>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
