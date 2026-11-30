import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCheck,
  CircleCheck,
  Clock,
  MapPin,
  PackageCheck,
  ShieldAlert,
  Star,
  Truck,
  TriangleAlert,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { EmptyState, PageTitle } from "@/components/app/ui";
import { markAllNotificationsRead } from "@/app/actions/customer";
import { requireUser } from "@/lib/auth";
import { addDays, formatDate, todayVN } from "@/lib/dates";
import { signUrls } from "@/lib/storage";
import type { Notification } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Thông báo" };

/** Icon + màu ô icon theo loại thông báo (design App-ThongBao-Mobile). */
const KIND_STYLE: Record<string, [LucideIcon, string]> = {
  expiry: [TriangleAlert, "bg-warning-100 text-warning-800"],
  auto_extend: [Clock, "bg-warning-100 text-warning-800"],
  season: [CalendarDays, "bg-info-100 text-info-800"],
  stored: [Warehouse, "bg-success-100 text-success-800"],
  picked_up: [PackageCheck, "bg-info-100 text-info-800"],
  pickup_scheduled: [Clock, "bg-info-100 text-info-800"],
  driver_assigned: [Clock, "bg-info-100 text-info-800"],
  en_route: [Truck, "bg-info-100 text-info-800"],
  arrived: [MapPin, "bg-primary-100 text-primary-800"],
  delivered: [Star, "bg-primary-100 text-primary-800"],
  claim: [ShieldAlert, "bg-danger-100 text-danger-800"],
  student_verified: [CircleCheck, "bg-success-100 text-success-800"],
};

const LINK_LABEL: Record<string, string> = {
  expiry: "Gia hạn hoặc lấy hết",
  season: "Đặt lịch giao lại",
  delivered: "Đánh giá ngay",
  stored: "Xem Kho của tôi",
  en_route: "Theo dõi chuyến xe",
  driver_assigned: "Theo dõi chuyến xe",
  pickup_scheduled: "Theo dõi chuyến xe",
  arrived: "Ký bàn giao",
};

const tz = { timeZone: "Asia/Ho_Chi_Minh" } as const;
const dayOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { ...tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const hhmm = (iso: string) => new Intl.DateTimeFormat("vi-VN", { ...tz, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export default async function NotificationsPage() {
  const { user, supabase } = await requireUser("/app/thong-bao");
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<Notification[]>();
  const list = data ?? [];
  const urls = await signUrls("box-photos", list.map((n) => n.image_path));
  const unread = list.some((n) => !n.read_at);
  const today = todayVN();
  const yesterday = addDays(today, -1);
  const groups = [
    { title: `Hôm nay · ${formatDate(today)}`, items: list.filter((n) => dayOf(n.created_at) === today) },
    { title: `Hôm qua · ${formatDate(yesterday)}`, items: list.filter((n) => dayOf(n.created_at) === yesterday) },
    { title: "Trước đó", items: list.filter((n) => dayOf(n.created_at) < yesterday) },
  ].filter((g) => g.items.length);

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Thông báo"
        subtitle={<span className="hidden md:inline">Nhắc lịch lấy hàng, đã nhập kho, sắp hết hạn, nhắc mùa cao điểm…</span>}
        actions={
          unread ? (
            <ActionButton action={markAllNotificationsRead} variant="ghost" size="sm">
              <CheckCheck data-icon="inline-start" /> Đánh dấu đã đọc
            </ActionButton>
          ) : null
        }
      />
      {list.length === 0 ? (
        <EmptyState icon={<Bell strokeWidth={1.75} />} title="Chưa có thông báo" body="Nhắc lịch lấy hàng, ảnh nhập kho và nhắc hạn gửi sẽ hiện ở đây." />
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map((g) => (
            <section key={g.title} className="flex flex-col gap-3" aria-label={g.title}>
              <h2 className="mt-2 text-[15px] font-extrabold tracking-[0.02em] text-neutral-600">{g.title}</h2>
              {g.items.map((n) => {
                const [Icon, tone] = KIND_STYLE[n.kind] ?? [Bell, "bg-primary-100 text-primary-800"];
                const img = n.image_path ? urls[n.image_path] : undefined;
                const isExpiry = n.kind === "expiry" && n.link;
                return (
                  <article
                    key={n.id}
                    className={cn("flex items-start gap-3 rounded-[18px] border p-4", n.read_at ? "border-neutral-200 bg-white" : "border-primary-200 bg-primary-50")}
                  >
                    <span className={cn("grid size-11 shrink-0 place-items-center rounded-[14px]", tone)}>
                      <Icon className="size-[22px]" aria-hidden strokeWidth={1.75} />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex justify-between gap-2">
                        <h3 className="text-[17px] leading-snug font-extrabold">{n.title}</h3>
                        {!n.read_at && <span aria-label="Chưa đọc" className="mt-1.5 size-2.5 shrink-0 rounded-full bg-danger-700" />}
                      </div>
                      {n.body && <p className="text-base leading-normal text-neutral-600">{n.body}</p>}
                      {img && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt="Ảnh thùng" className="mt-1 h-28 w-full max-w-xs rounded-md object-cover" />
                      )}
                      {isExpiry ? (
                        <div className="mt-1 grid grid-cols-2 gap-2">
                          <Link
                            href={n.link!.includes("sheet=extend") ? n.link! : `${n.link}${n.link!.includes("?") ? "&" : "?"}sheet=extend`}
                            className="inline-flex min-h-12 items-center justify-center rounded-md bg-accent-500 px-3 text-button font-bold text-on-accent hover:bg-accent-600"
                          >
                            Gia hạn
                          </Link>
                          <Link
                            href="/app/rut-do?full=1"
                            className="inline-flex min-h-12 items-center justify-center rounded-md border-2 border-primary-700 bg-white px-3 text-button font-bold text-primary-700 hover:bg-primary-50"
                          >
                            Lấy hết
                          </Link>
                        </div>
                      ) : (
                        n.link && (
                          <Link href={n.link} className="inline-flex min-h-11 items-center gap-1 self-start text-base font-bold text-primary-700 underline underline-offset-4">
                            {LINK_LABEL[n.kind] ?? "Xem chi tiết"} <ArrowRight className="size-4" aria-hidden />
                          </Link>
                        )
                      )}
                      <span className="text-sm text-neutral-600">{dayOf(n.created_at) < yesterday ? `${formatDate(n.created_at)} · ${hhmm(n.created_at)}` : hhmm(n.created_at)}</span>
                    </div>
                  </article>
                );
              })}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
