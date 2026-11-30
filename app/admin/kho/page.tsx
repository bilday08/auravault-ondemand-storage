import { Droplets, Megaphone, Thermometer, Warehouse } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { EnvReadingForm } from "@/components/admin/admin-controls";
import { AdminTitle, Panel, TD, TH } from "@/components/admin/admin-ui";
import { AutoSubmitSelect } from "@/components/admin/auto-submit-select";
import { broadcastSeasonReminder } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime, todayVN } from "@/lib/dates";
import { getReadings, getZones } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const metadata = { title: "Khu kho" };

const fmtNum = (n: number) => new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(n);
const timeVN = (iso: string) => new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
const dayVN = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const ddmm = (iso: string) => new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit" }).format(new Date(iso));

/** "Khu A – Kệ cao kiểm soát độ ẩm" → ["Khu A", "Kệ cao kiểm soát độ ẩm"]. */
function splitName(name: string) {
  const [title, ...rest] = name.split(/\s+[–-]\s+/);
  return [title, rest.join(" – ")] as const;
}

export default async function AdminZonesPage({ searchParams }: PageProps<"/admin/kho">) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const zones = await getZones(supabase);
  const [readings, counts] = await Promise.all([
    Promise.all(zones.map((z) => getReadings(supabase, z.id))),
    Promise.all(zones.map((z) => supabase.from("boxes").select("id", { count: "exact", head: true }).eq("zone_id", z.id).eq("status", "stored"))),
  ]);
  const zoneFilter = typeof sp.zone === "string" && zones.some((z) => z.code === sp.zone) ? sp.zone : "all";
  const today = todayVN();

  const history = zones
    .flatMap((z, i) => readings[i].map((r) => ({ ...r, zoneCode: z.code, zoneTitle: splitName(z.name)[0] })))
    .filter((r) => zoneFilter === "all" || r.zoneCode === zoneFilter)
    .sort((a, b) => b.recorded_at.localeCompare(a.recorded_at))
    .slice(0, 14);

  return (
    <div>
      <AdminTitle
        title="Khu kho"
        subtitle="Danh sách khu, nhập nhiệt độ/độ ẩm và xem lịch sử đo."
        actions={
          <ActionButton action={broadcastSeasonReminder} variant="outline" confirmText="Gửi nhắc mùa cao điểm (Tết) cho tất cả khách đang gửi đồ?">
            <Megaphone data-icon="inline-start" strokeWidth={1.75} /> Nhắc mùa cao điểm (Tết)
          </ActionButton>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {zones.map((z, i) => {
          const last = readings[i].at(-1);
          const [title, subtitle] = splitName(z.name);
          return (
            <section key={z.id} className="flex flex-col gap-3.5 rounded-xl border border-neutral-200 bg-white p-[18px]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[21px] leading-7 font-extrabold">{title}</h2>
                  {subtitle && <p className="text-base text-neutral-600">{subtitle}</p>}
                </div>
                <Warehouse aria-hidden className="size-7 shrink-0 text-primary-700" strokeWidth={1.75} />
              </div>
              {z.description && (
                <p className="text-base">
                  Dùng cho: <strong className="font-bold">{z.description}</strong>
                </p>
              )}
              {last ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2.5 rounded-md bg-primary-50 p-3.5">
                    <Thermometer aria-hidden className="size-6 shrink-0 text-primary-700" strokeWidth={1.75} />
                    <div>
                      <p className="text-sm text-neutral-600">Nhiệt độ</p>
                      <p className="text-2xl leading-7 font-extrabold">{fmtNum(Number(last.temperature))}°C</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-md bg-primary-50 p-3.5">
                    <Droplets aria-hidden className="size-6 shrink-0 text-primary-700" strokeWidth={1.75} />
                    <div>
                      <p className="text-sm text-neutral-600">Độ ẩm</p>
                      <p className="text-2xl leading-7 font-extrabold">{fmtNum(Number(last.humidity))}%</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="rounded-md bg-neutral-100 p-3.5 text-neutral-600">Chưa có số đo trong 7 ngày qua.</p>
              )}
              <p className="text-[15px] text-neutral-600">
                {last ? `Đo lúc ${timeVN(last.recorded_at)} ${dayVN(last.recorded_at) === today ? "hôm nay" : `ngày ${ddmm(last.recorded_at)}`}` : "—"} · {counts[i].count ?? 0} thùng đang lưu
                {z.has_ac ? " · có máy lạnh" : ""}
              </p>
            </section>
          );
        })}
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <Panel title="Nhập số đo mới">
          <EnvReadingForm zones={zones.map((z) => ({ id: z.id, name: z.name.replace(/\s+[–-]\s+/, " · ") }))} />
        </Panel>

        <Panel
          title="Lịch sử đo"
          aside={
            <form action="/admin/kho" className="w-[220px]">
              <AutoSubmitSelect
                name="zone"
                defaultValue={zoneFilter}
                label="Lọc lịch sử theo khu"
                options={[{ value: "all", label: "Tất cả khu" }, ...zones.map((z) => ({ value: z.code, label: splitName(z.name)[0] }))]}
              />
              <button type="submit" className="sr-only">
                Lọc
              </button>
            </form>
          }
        >
          {history.length === 0 ? (
            <p className="rounded-md bg-neutral-100 p-4 text-neutral-600">Chưa có số đo nào trong 7 ngày qua.</p>
          ) : (
            <div className="overflow-x-auto rounded-[14px] border border-neutral-200">
              <table className="w-full min-w-[480px] border-collapse">
                <thead>
                  <tr className="bg-primary-50">
                    <th scope="col" className={TH}>Thời điểm</th>
                    <th scope="col" className={TH}>Khu</th>
                    <th scope="col" className={TH}>Nhiệt độ</th>
                    <th scope="col" className={TH}>Độ ẩm</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((r, i) => (
                    <tr key={`${r.zone_id}-${r.recorded_at}-${i}`}>
                      <td className={cn(TD, "whitespace-nowrap tabular-nums")}>{formatDateTime(r.recorded_at)}</td>
                      <td className={cn(TD, "font-bold")}>{r.zoneTitle}</td>
                      <td className={cn(TD, "tabular-nums")}>{fmtNum(Number(r.temperature))}°C</td>
                      <td className={cn(TD, "tabular-nums")}>{fmtNum(Number(r.humidity))}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-[15px] text-neutral-600">Hiển thị {history.length} lần đo gần nhất trong 7 ngày (mô phỏng cảm biến — điều phối viên nhập số đo).</p>
        </Panel>
      </div>
    </div>
  );
}
