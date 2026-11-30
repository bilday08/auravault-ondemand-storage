import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, GraduationCap, LifeBuoy, LogOut, ShieldCheck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, PageTitle } from "@/components/app/ui";
import { StudentVerifyForm } from "@/components/app/customer-forms";
import { signOut } from "@/app/actions/auth";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const { user, profile } = await requireUser("/app/tai-khoan");
  return (
    <div className="space-y-6">
      <PageTitle title="Tài khoản" />
      <Card className="space-y-1 text-[15px]">
        <p className="text-xl font-bold">{profile.full_name || "—"}</p>
        <p className="text-muted-foreground">{user.email}</p>
        <p className="text-muted-foreground">{profile.phone ?? "Chưa có số điện thoại"}</p>
      </Card>

      <Card>
        <div className="flex items-start gap-3">
          <GraduationCap className="size-8 shrink-0 text-primary" aria-hidden />
          <div className="flex-1">
            <h2 className="text-xl font-bold">Xác thực thẻ sinh viên / CCCD</h2>
            <p className="mt-1 text-muted-foreground">Sinh viên được 0đ tiền cọc — chỉ trả trước tuần thuê đầu và phí ship chiều đi.</p>
          </div>
        </div>
        <div className="mt-4">
          {profile.student_verified ? (
            <p className="flex items-center gap-2 rounded-xl bg-success-soft p-4 font-semibold text-success">
              <BadgeCheck className="size-6" aria-hidden /> Đã xác thực — bạn được miễn tiền cọc.
            </p>
          ) : (
            <StudentVerifyForm />
          )}
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/app/ho-tro" className={buttonVariants({ variant: "outline", size: "lg" })}>
          <LifeBuoy data-icon="inline-start" /> Hỗ trợ & khiếu nại
        </Link>
        {profile.role === "admin" && (
          <Link href="/admin" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <ShieldCheck data-icon="inline-start" /> Trang quản trị
          </Link>
        )}
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="lg" className="w-full">
            <LogOut data-icon="inline-start" /> Đăng xuất
          </Button>
        </form>
      </div>
    </div>
  );
}
