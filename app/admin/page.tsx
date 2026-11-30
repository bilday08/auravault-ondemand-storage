import Link from "next/link";
import { Inbox, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, OrderStatusBadge, PageTitle } from "@/components/app/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { ORDER_STATUS_LABEL, type Order, type OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata = { title: "Đơn hàng" };

const FILTERS: (OrderStatus | "all")[] = ["all", "pending_payment", "scheduled", "picking_up", "stored", "returning", "completed"];

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "all";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const { supabase } = await requireAdmin();

  let query = supabase
    .from("orders")
    .select("*, profiles(full_name, phone), deliveries(id, kind, status, scheduled_date, slot)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (status !== "all") query = query.eq("status", status);
  if (q) query = query.or(`code.ilike.%${q.replace(/[%,()]/g, "")}%,contact_name.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const { data } = await query;
  type Row = Order & {
    profiles: { full_name: string; phone: string | null } | null;
    deliveries: { id: string; kind: string; status: string; scheduled_date: string; slot: string }[];
  };
  const rows = (data ?? []) as Row[];

  const { count: activeDeliveries } = await supabase.from("deliveries").select("id", { count: "exact", head: true }).in("status", ["scheduled", "en_route", "arrived"]);

  return (
    <div>
      <PageTitle title="Đơn hàng" subtitle={`${activeDeliveries ?? 0} chuyến lấy/giao đang chờ hoặc đang chạy`} />
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lọc theo trạng thái">
          {FILTERS.map((f) => (
            <Link
              key={f}
              href={`/admin?status=${f}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={cn("rounded-full border px-3 py-1.5 text-sm font-medium", status === f ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}
            >
              {f === "all" ? "Tất cả" : ORDER_STATUS_LABEL[f]}
            </Link>
          ))}
        </div>
        <form className="flex gap-2" action="/admin">
          <input type="hidden" name="status" value={status} />
          <label className="relative">
            <span className="sr-only">Tìm đơn</span>
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input name="q" defaultValue={q} placeholder="Mã đơn hoặc tên khách" className="h-11 w-64 rounded-lg border border-input bg-card pr-3 pl-9" />
          </label>
          <button className={buttonVariants({ variant: "outline" })}>Tìm</button>
        </form>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={<Inbox className="size-12" />} title="Không có đơn phù hợp" body="Thử đổi bộ lọc hoặc từ khoá tìm kiếm." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[960px] text-left text-[15px]">
            <thead className="bg-muted text-sm">
              <tr>
                <th className="p-3">Mã đơn</th>
                <th className="p-3">Khách hàng</th>
                <th className="p-3">Quận</th>
                <th className="p-3">Ngày lấy</th>
                <th className="p-3">Vận chuyển</th>
                <th className="p-3">Chuyến tiếp theo</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3 text-right">Tổng</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const nextTrip = o.deliveries.filter((d) => d.status !== "done" && d.status !== "cancelled").sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date))[0];
                return (
                  <tr key={o.id} className="border-t hover:bg-muted/50">
                    <td className="p-3">
                      <Link href={`/admin/don/${o.code}`} className="font-semibold text-primary underline-offset-2 hover:underline">
                        {o.code}
                      </Link>
                    </td>
                    <td className="p-3">
                      {o.contact_name}
                      <span className="block text-sm text-muted-foreground">{o.contact_phone}</span>
                    </td>
                    <td className="p-3">{o.district}</td>
                    <td className="p-3">
                      {formatDate(o.pickup_date)}
                      <span className="block text-sm text-muted-foreground">{o.pickup_slot}</span>
                    </td>
                    <td className="p-3">{o.transport === "express" ? "Xe riêng" : "Gom chuyến"}</td>
                    <td className="p-3 text-sm">
                      {nextTrip ? `${nextTrip.kind === "pickup" ? "Lấy" : nextTrip.kind === "return" ? "Trả hết" : "Rút lẻ"} · ${formatDate(nextTrip.scheduled_date)} · ${nextTrip.status}` : "—"}
                    </td>
                    <td className="p-3">
                      <OrderStatusBadge status={o.status} />
                    </td>
                    <td className="p-3 text-right font-semibold tabular-nums">{formatVnd(o.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
