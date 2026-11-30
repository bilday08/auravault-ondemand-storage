import Link from "next/link";
import { Logo } from "@/components/brand";
import { ZaloFab } from "@/components/marketing/zalo-fab";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-secondary/70 to-background">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Logo />
        <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          ← Về trang chủ
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">{children}</main>
      <ZaloFab />
    </div>
  );
}
