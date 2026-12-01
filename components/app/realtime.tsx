"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

/**
 * Lắng nghe thay đổi realtime cho người dùng hiện tại:
 * - Thông báo mới → toast + làm mới trang.
 * - Thùng / chuyến xe / đơn thay đổi → làm mới trang (Kho của tôi, tracking cập nhật ngay).
 */
export function RealtimeListener({ userId, scope = "customer" }: { userId: string; scope?: "customer" | "admin" }) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const filter = scope === "admin" ? undefined : `customer_id=eq.${userId}`;
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    (async () => {
      // Gắn access token của phiên đăng nhập trước khi join kênh; nếu không, Realtime chạy
      // với role anon → không có quyền đọc bảng → kênh bị từ chối ("invalid column for filter").
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (cancelled || !session) return;
      await supabase.realtime.setAuth(session.access_token);
      if (cancelled) return;
      channel = supabase
        .channel(`rt-${scope}-${userId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
          (payload) => {
            const n = payload.new as { title: string; body?: string; link?: string };
            toast(n.title, { description: n.body, action: n.link ? { label: "Xem", onClick: () => router.push(n.link!) } : undefined });
            router.refresh();
          },
        )
        .on("postgres_changes", { event: "*", schema: "public", table: "boxes", filter }, () => router.refresh())
        .on("postgres_changes", { event: "*", schema: "public", table: "deliveries", filter }, () => router.refresh())
        .on("postgres_changes", { event: "*", schema: "public", table: "orders", filter }, () => router.refresh())
        .subscribe();
    })();

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [userId, scope, router]);

  return null;
}
