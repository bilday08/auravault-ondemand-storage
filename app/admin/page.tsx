import Link from "next/link";
import { ChevronRight, Inbox, Search, Truck, X, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/app/ui";
import { AdminTitle, FilterChip, TD, TH, maskPhone, planShort } from "@/components/admin/admin-ui";
import { AutoSubmitSelect } from "@/components/admin/auto-submit-select";
import { requireAdmin } from "@/lib/auth";
import { addDays, formatDate, todayVN } from "@/lib/dates";
import type { Order, OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata = { title: "Danh sách đơn" };

/** Nhóm lọc theo luồng đơn trong design: Chờ lấy → Đang lấy → Đã nhập kho → Đang giao → Hoàn tất. */
const GROUPS = [
  { key: "all", label: "Tất cả", statuses: null },
  { key: "cho-lay", label: "Chờ lấy", statuses: ["pending_payment", "scheduled"] },
  { key: "dang-lay", label: "Đang lấy", statuses: ["picking_up"] },
  { key: "nhap-kho", label: "Đã nhập kho", statuses: ["stored"] },
  { key: "dang-giao", label: "Đang giao", statuses: ["returning"] },
  { key: "hoan-tat", label: "Hoàn tất", statuses: ["completed"] },
] as const satisfies readonly { key: string; label: string; statuses: readonly OrderStatus[] | null }[];

type GroupKey = (typeof GROUPS)[number]["key"];

function dateRange(key: string): [string, string] | null {
  const today = todayVN();
  if (key === "today") return [today, today];
  if (key === "tomorrow") return [addDays(today, 1), addDays(today, 1)];
  if (key === "week") return [today, addDays(today, 6)];
  return null;
}

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const group = (GROUPS.find((g) => g.key === sp.status)?.key ?? "all") as GroupKey;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const date = typeof sp.date === "string" && dateRange(sp.date) ? sp.date : "all";
  const range = dateRange(date);
  const { supabase } = await requireAdmin();

  const statuses = GROUPS.find((g) => g.key === group)?.statuses;
  let query = supabase.from("orders").select("*").order("pickup_date", { ascending: false }).order("created_at", { ascending: false }).limit(100);
  let countQuery = supabase.from("orders").select("status").limit(1000);
  if (range) {
    query = query.gte("pickup_date", range[0]).lte("pickup_date", range[1]);
    countQuery = countQuery.gte("pickup_date", range[0]).lte("pickup_date", range[1]);
  }
  if (statuses) query = query.in("status", statuses);
  if (q) {
    const safe = q.replace(/[%,()]/g, "");
    query = query.or(`code.ilike.%${safe}%,contact_name.ilike.%${safe}%`);
  }
  const [{ data }, { data: statusRows }] = await Promise.all([query, countQuery]);
  const rows = (data ?? []) as Order[];
  const all = (statusRows ?? []) as { status: OrderStatus }[];
  const countOf = (s: readonly OrderStatus[] | null) => (s ? all.filter((r) => s.includes(r.status)).length : all.length);

  const href = (next: { status?: string; q?: string; date?: string }) => {
    const p = new URLSearchParams();
    const st = next.status ?? group;
    const qq = next.q ?? q;
    const dd = next.date ?? date;
    if (st !== "all") p.set("status", st);
    if (qq) p.set("q", qq);
    if (dd !== "all") p.set("date", dd);
    const s = p.toString();
    return s ? `/admin?${s}` : "/admin";
  };

  const today = todayVN();
  const dateOptions = [
    { value: "all", label: "Mọi ngày lấy" },
    { value: "today", label: `Hôm nay · ${formatDate(today)}` },
    { value: "tomorrow", label: `Ngày mai · ${formatDate(addDays(today, 1))}` },
    { value: "week", label: "7 ngày tới" },
  ];
  const filtered = group !== "all" || q || date !== "all";
  const groupLabel = GROUPS.find((g) => g.key === group)?.label;

  return (
    <div>
      <AdminTitle title="Danh sách đơn" subtitle="Lọc theo trạng thái, tìm theo mã đơn hoặc tên khách." />

      <div className="mb-[18px] flex flex-col gap-3.5">
        <form action="/admin" className="flex flex-wrap items-center gap-3" role="search">
          {group !== "all" && <input type="hidden" name="status" value={group} />}
          <label className="relative min-w-0 flex-[1_1_420px]">
            <span className="sr-only">Tìm theo mã đơn hoặc tên khách</span>
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[22px] -translate-y-1/2 text-neutral-600" strokeWidth={2} />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Tìm theo mã đơn hoặc tên khách"
              className="h-13 w-full rounded-md border-2 border-neutral-400 bg-white pr-4 pl-12 text-[17px] text-neutral-900 outline-none placeholder:text-neutral-600 focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200"
            />
          </label>
          <AutoSubmitSelect name="date" defaultValue={date} options={dateOptions} label="Lọc theo ngày lấy" className="flex-[0_0_240px] max-sm:flex-1" />
          <button type="submit" className="sr-only">
            Tìm
          </button>
        </form>
        <nav aria-label="Lọc theo trạng thái" className="flex flex-wrap gap-2">
          {GROUPS.map((g) => (
            <FilterChip key={g.key} href={href({ status: g.key })} active={group === g.key} label={g.label} count={countOf(g.statuses)} />
          ))}
        </nav>
      </div>

      <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
        <table className="w-full min-w-[980px] border-collapse">
          <thead>
            <tr className="bg-primary-50">
              <th scope="col" className={TH}>Mã đơn</th>
              <th scope="col" className={TH}>Khách hàng</th>
              <th scope="col" className={TH}>Ngày lấy</th>
              <th scope="col" className={TH}>Quận</th>
              <th scope="col" className={TH}>Vận chuyển</th>
              <th scope="col" className={TH}>Gói</th>
              <th scope="col" className={TH}>Trạng thái</th>
              <th scope="col" className={TH}>
                <span className="sr-only">Thao tác</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => {
              const awaitingStore = o.status === "picking_up";
              return (
                <tr key={o.id} className={awaitingStore ? "bg-accent-50" : "bg-white"}>
                  <th scope="row" className={cn(TD, "text-left")}>
                    <Link href={`/admin/don/${o.code}`} className="font-extrabold whitespace-nowrap text-primary-700 underline underline-offset-2 hover:text-primary-800">
                      {o.code}
                    </Link>
                  </th>
                  <td className={TD}>
                    <div className="font-bold">{o.contact_name}</div>
                    <div className="text-sm text-neutral-600">{maskPhone(o.contact_phone)}</div>
                  </td>
                  <td className={cn(TD, "whitespace-nowrap")}>
                    <div className="font-bold">{formatDate(o.pickup_date)}</div>
                    <div className="text-sm text-neutral-600">{o.pickup_slot}</div>
                  </td>
                  <td className={TD}>{o.district}</td>
                  <td className={cn(TD, "whitespace-nowrap")}>
                    <span className="inline-flex items-center gap-1.5">
                      {o.transport === "express" ? (
                        <Zap aria-hidden className="size-[18px] text-primary-700" strokeWidth={1.75} />
                      ) : (
                        <Truck aria-hidden className="size-[18px] text-primary-700" strokeWidth={1.75} />
                      )}
                      {o.transport === "express" ? "Xe riêng" : "Gom chuyến"}
                    </span>
                  </td>
                  <td className={TD}>{planShort(o)}</td>
                  <td className={TD}>
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td className={cn(TD, "text-right")}>
                    <Link href={`/admin/don/${o.code}`} className={buttonVariants({ variant: "outline", className: "px-3.5 text-base" })} aria-label={`Mở đơn ${o.code}`}>
                      Mở <ChevronRight data-icon="inline-end" strokeWidth={1.75} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {rows.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="mb-1 grid size-24 place-items-center rounded-2xl border border-primary-100 bg-primary-50 text-primary-700" aria-hidden>
              {filtered ? <Search className="size-12" strokeWidth={1.75} /> : <Inbox className="size-12" strokeWidth={1.75} />}
            </span>
            <h2 className="text-h4 font-extrabold">{filtered ? "Không có đơn nào khớp" : "Chưa có đơn nào"}</h2>
            <p className="max-w-[440px] text-body-lg text-neutral-600">
              {filtered
                ? `Không tìm thấy đơn${group !== "all" ? ` “${groupLabel}”` : ""} nào${q ? ` của khách tên “${q}”` : ""}${date !== "all" ? " trong ngày đã chọn" : ""}. Kiểm tra lại chính tả, hoặc xóa bộ lọc để xem tất cả đơn.`
                : "Đơn khách đặt trên web/app sẽ hiện ở đây ngay khi được tạo."}
            </p>
            {filtered && (
              <Link href="/admin" className={buttonVariants({ variant: "outline", size: "lg", className: "mt-2 min-w-[360px] max-sm:min-w-0" })}>
                <X data-icon="inline-start" strokeWidth={1.75} /> Xóa bộ lọc và từ khóa
              </Link>
            )}
          </div>
        )}
      </div>

      {rows.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[15px] text-neutral-600">
          <span>
            Hiển thị {rows.length}/{countOf(statuses ?? null)} đơn · sắp xếp theo ngày lấy mới nhất
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-3.5 rounded-sm border border-accent-300 bg-accent-50" /> Hàng tô vàng: đơn đang chờ xác nhận nhập kho
          </span>
        </div>
      )}
    </div>
  );
}
