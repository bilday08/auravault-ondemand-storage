import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { SignInForm } from "@/components/auth-forms";
import { Button } from "@/components/ui/button";
import { signInDemo } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Đăng nhập" };

const ERRORS: Record<string, string> = {
  demo: "Tài khoản demo chưa sẵn sàng (quản trị cần chạy npm run seed).",
  config: "Hệ thống chưa kết nối Supabase.",
};

export default async function SignInPage({ searchParams }: PageProps<"/dang-nhap">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  return (
    <div className="rounded-3xl border bg-card p-6 shadow-xl shadow-primary/5 md:p-8">
      <h1 className="text-3xl font-extrabold">Đăng nhập</h1>
      <p className="mt-1 text-muted-foreground">Vào “Kho của tôi” để xem ảnh từng thùng, gia hạn hoặc rút đồ.</p>

      <form action={signInDemo} className="mt-6">
        <input type="hidden" name="next" value={next ?? ""} />
        <Button type="submit" variant="cta" size="lg" className="w-full">
          <Sparkles data-icon="inline-start" /> Dùng tài khoản demo
        </Button>
        <p className="mt-2 text-center text-sm text-muted-foreground">Xem ngay kịch bản mẫu: 8 thùng đang gửi kho tại Bình Thạnh.</p>
      </form>
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> hoặc đăng nhập bằng email <span className="h-px flex-1 bg-border" />
      </div>
      <SignInForm next={next} />
    </div>
  );
}
