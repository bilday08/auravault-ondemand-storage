"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReceiptText, Warehouse } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Đơn hàng", icon: ReceiptText, match: (p: string) => p === "/admin" || p.startsWith("/admin/don") },
  { href: "/admin/kho", label: "Khu kho", icon: Warehouse, match: (p: string) => p.startsWith("/admin/kho") },
];

/** Điều hướng sidebar admin: mục đang mở = nền trắng 14% + chữ đậm + icon hổ phách (không chỉ đổi màu). */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Quản trị" className="flex gap-1 lg:flex-col">
      {ITEMS.map(({ href, label, icon: Icon, match }) => {
        const on = match(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex min-h-[52px] flex-1 items-center gap-3 rounded-md px-3.5 text-[17px] transition-colors lg:flex-none",
              on ? "bg-white/14 font-extrabold text-white" : "font-semibold text-primary-200 hover:bg-white/8 hover:text-white",
            )}
          >
            <Icon aria-hidden className={cn("size-[22px] shrink-0", on ? "text-accent-300" : "text-primary-200")} strokeWidth={1.75} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
