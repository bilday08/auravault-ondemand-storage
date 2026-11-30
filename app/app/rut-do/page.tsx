import type { Metadata } from "next";
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, TopBar } from "@/components/app/ui";
import { ReturnForm } from "@/components/app/return-form";
import { requireUser } from "@/lib/auth";
import { formatDate, todayVN } from "@/lib/dates";
import { getActiveOrders, getBoxes, getOrderByCode, getPhotos } from "@/lib/queries";
import { signUrls } from "@/lib/storage";

export const metadata: Metadata = { title: "Rút đồ lẻ / Giao trả" };

export default async function ReturnPage({ searchParams }: PageProps<"/app/rut-do">) {
  const sp = await searchParams;
  const { user, supabase } = await requireUser("/app/rut-do");
  const code = typeof sp.order === "string" ? sp.order : undefined;
  const order = code ? await getOrderByCode(supabase, code) : (await getActiveOrders(supabase, user.id)).find((o) => o.status === "stored");
  const full = sp.full === "1";

  if (!order || order.status !== "stored") {
    return (
      <>
        <TopBar title="Rút đồ lẻ / Đặt giao lại" />
        <EmptyState
          icon={<PackageOpen strokeWidth={1.75} />}
          title="Chưa có thùng nào trong kho"
          body="Khi đồ đã nhập kho, bạn có thể rút riêng 1–2 thùng mà không cần lấy hết."
          action={
            <Link href="/app/kho" className={buttonVariants({ variant: "cta", size: "lg", className: "w-full" })}>
              Về Kho của tôi
            </Link>
          }
        />
      </>
    );
  }

  const boxes = (await getBoxes(supabase, [order.id])).filter((b) => b.status === "stored");
  const photos = await getPhotos(supabase, boxes.map((b) => b.id));
  const urls = await signUrls("box-photos", photos.map((p) => p.storage_path));
  const thumb = (id: string) => {
    const p = photos.filter((x) => x.box_id === id).sort((a) => (a.stage === "shelf" ? -1 : 1))[0];
    return p ? urls[p.storage_path] : undefined;
  };

  return (
    <div>
      <TopBar
        title={full ? "Lấy hết / Giao trả toàn bộ" : "Rút đồ lẻ / Đặt giao lại"}
        subtitle={`Đơn ${order.code} · ${new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date())}, ${formatDate(todayVN())}`}
      />
      <ReturnForm
        orderId={order.id}
        boxes={boxes.map((b) => ({ id: b.id, code: b.code, label: b.label, seal: b.seal_no, fragile: b.fragile, thumb: thumb(b.id) }))}
        full={full}
        preselect={typeof sp.box === "string" ? sp.box : undefined}
        floors={order.floors}
        transportBack={order.quote.transportBack}
        defaults={{ address: order.address, district: order.district }}
        minFull={todayVN(1)}
        today={todayVN(0)}
      />
    </div>
  );
}
