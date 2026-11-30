import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, CircleCheck, Info, LogOut, MessageCircle, ShieldCheck, Wallet, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, Card, CardTitle, InfoRow, PageTitle } from "@/components/app/ui";
import { StudentVerifyForm } from "@/components/app/customer-forms";
import { signOut } from "@/app/actions/auth";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { signUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const { user, profile, supabase } = await requireUser("/app/tai-khoan");
  const [{ data: lastOrder }, cardUrl] = await Promise.all([
    supabase.from("orders").select("address, district").eq("customer_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    profile.student_card_path ? signUrl("student-cards", profile.student_card_path) : Promise.resolve(null),
  ]);

  const links: { href: string; label: string; icon: LucideIcon }[] = [
    { href: "/app/vi", label: "Ví & Hợp đồng", icon: Wallet },
    { href: "/app/ho-tro", label: "Hỗ trợ & khiếu nại", icon: MessageCircle },
    { href: "/an-toan", label: "Chính sách bảo hiểm & bồi thường", icon: ShieldCheck },
  ];
  if (profile.role === "admin") links.push({ href: "/admin", label: "Trang quản trị", icon: ShieldCheck });

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Tài khoản" />
      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-3.5">
          <div className="flex items-center gap-3">
            <Avatar name={profile.full_name} className="size-14 text-[22px]" />
            <div className="min-w-0">
              <p className="truncate text-xl font-extrabold">{profile.full_name || "—"}</p>
              <p className="text-[15px] text-neutral-600">Khách hàng từ {formatDate(user.created_at)}</p>
            </div>
          </div>
          <dl className="flex flex-col gap-2.5">
            <InfoRow label="Số điện thoại (Zalo)">{profile.phone ?? "Chưa có"}</InfoRow>
            <InfoRow label="Email">
              <span className="break-all">{user.email}</span>
            </InfoRow>
            {lastOrder && (
              <InfoRow label="Địa chỉ mặc định">
                {lastOrder.address as string}, {lastOrder.district as string}
              </InfoRow>
            )}
          </dl>
        </Card>

        <Card className="flex flex-col gap-3">
          <CardTitle className="mb-0">Xác thực thẻ sinh viên/CCCD để được miễn cọc</CardTitle>
          {profile.student_verified ? (
            <>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-success-100 px-3 py-1.5 text-base font-bold text-success-800">
                <CircleCheck className="size-[18px]" aria-hidden /> Đã xác thực
              </span>
              {cardUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cardUrl} alt="Ảnh thẻ sinh viên/CCCD đã tải lên" className="h-32 w-full max-w-xs rounded-md border border-neutral-200 object-cover" />
              )}
              <p className="flex items-start gap-2.5 rounded-[14px] bg-primary-50 px-3.5 py-3 text-base leading-normal font-semibold text-primary-800">
                <Info className="mt-0.5 size-5 shrink-0" aria-hidden />
                Sinh viên đã xác thực được miễn cọc 0đ – chỉ trả trước tuần thuê đầu + phí ship chiều đi.
              </p>
              <StudentVerifyForm again />
            </>
          ) : (
            <>
              <p className="text-base text-neutral-600">Sinh viên được 0đ tiền cọc — chỉ trả trước tuần thuê đầu và phí ship chiều đi.</p>
              <StudentVerifyForm />
            </>
          )}
        </Card>

        <ul className="overflow-hidden rounded-[20px] border border-neutral-200 bg-white">
          {links.map(({ href, label, icon: Icon }) => (
            <li key={href} className="border-b border-neutral-200 last:border-b-0">
              <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-3 text-[17px] font-bold hover:bg-primary-50">
                <Icon className="size-[22px] shrink-0 text-primary-700" aria-hidden strokeWidth={1.75} />
                <span className="flex-1">{label}</span>
                <ChevronRight className="size-5 text-neutral-600" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>

        <form action={signOut}>
          <Button type="submit" variant="ghost" size="lg" className="w-full">
            <LogOut data-icon="inline-start" /> Đăng xuất
          </Button>
        </form>
      </div>
    </div>
  );
}
