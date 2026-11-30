import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Bell, CheckCheck } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { EmptyState, PageTitle } from "@/components/app/ui";
import { markAllNotificationsRead } from "@/app/actions/customer";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/dates";
import { signUrls } from "@/lib/storage";
import type { Notification } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Thông báo" };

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

  return (
    <div>
      <PageTitle
        title="Thông báo"
        subtitle="Nhắc lịch lấy hàng, đã nhập kho, sắp hết hạn, ưu đãi mùa cao điểm…"
        actions={
          unread ? (
            <ActionButton action={markAllNotificationsRead} variant="outline">
              <CheckCheck data-icon="inline-start" /> Đánh dấu đã đọc
            </ActionButton>
          ) : null
        }
      />
      {list.length === 0 ? (
        <EmptyState icon={<Bell className="size-12" />} title="Chưa có thông báo" />
      ) : (
        <ul className="space-y-3">
          {list.map((n) => {
            const img = n.image_path ? urls[n.image_path] : undefined;
            const body = (
              <div className={cn("flex gap-4 rounded-2xl border bg-card p-4", !n.read_at && "border-primary/40 bg-secondary/40")}>
                {img && (
                  <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <Image src={img} alt="" fill sizes="80px" className="object-cover" unoptimized />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{n.title}</span>
                    {!n.read_at && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-cta" aria-label="Chưa đọc" />}
                  </p>
                  {n.body && <p className="mt-0.5 text-[15px] text-muted-foreground">{n.body}</p>}
                  <p className="mt-1 text-sm text-muted-foreground">{timeAgo(n.created_at)}</p>
                </div>
              </div>
            );
            return <li key={n.id}>{n.link ? <Link href={n.link}>{body}</Link> : body}</li>;
          })}
        </ul>
      )}
    </div>
  );
}
