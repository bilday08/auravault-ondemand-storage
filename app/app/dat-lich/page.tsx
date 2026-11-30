import type { Metadata } from "next";
import { BookingWizard } from "@/components/app/booking-wizard";
import { requireUser } from "@/lib/auth";
import { todayVN } from "@/lib/dates";
import { DEFAULT_QUOTE, quoteFromParams } from "@/lib/pricing/params";

export const metadata: Metadata = { title: "Đặt dịch vụ" };

export default async function BookingPage({ searchParams }: PageProps<"/app/dat-lich">) {
  const { profile } = await requireUser("/app/dat-lich");
  const initial = quoteFromParams(await searchParams) ?? DEFAULT_QUOTE.renovation;
  return (
    <div>
      <h1 className="text-3xl font-extrabold">Đặt dịch vụ</h1>
      <p className="mt-1 mb-6 text-muted-foreground">4 bước — giá cập nhật theo từng lựa chọn, không phí ẩn.</p>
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
