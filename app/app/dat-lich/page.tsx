import type { Metadata } from "next";
import { ZaloIcon } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { BookingWizard } from "@/components/app/booking-wizard";
import { requireUser } from "@/lib/auth";
import { todayVN } from "@/lib/dates";
import { DEFAULT_QUOTE, quoteFromParams } from "@/lib/pricing/params";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Đặt dịch vụ" };

export default async function BookingPage({ searchParams }: PageProps<"/app/dat-lich">) {
  const { profile } = await requireUser("/app/dat-lich");
  const initial = quoteFromParams(await searchParams) ?? DEFAULT_QUOTE.renovation;
  return (
    <div>
      <div className="mb-6 hidden flex-wrap items-end justify-between gap-4 md:flex">
        <div>
          <h1 className="text-[32px] leading-10 font-extrabold tracking-[-0.02em]">Đặt dịch vụ</h1>
          <p className="mt-1 text-[17px] text-neutral-600">Nhân viên đến tận nhà đóng gói, dán seal và mang đồ về kho chống ẩm.</p>
        </div>
        <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo" })}>
          <ZaloIcon className="size-5" /> Chat Zalo tư vấn 1-1
        </a>
      </div>
      <BookingWizard
        initial={initial}
        contact={{ name: profile.full_name, phone: profile.phone ?? "" }}
        studentVerified={profile.student_verified}
        minPooledDate={todayVN(1)}
        minExpressDate={todayVN(0)}
      />
    </div>
  );
}
