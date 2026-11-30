import { Droplets, Megaphone, Thermometer } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { Card, PageTitle, Sparkline } from "@/components/app/ui";
import { EnvReadingForm } from "@/components/admin/admin-controls";
import { broadcastSeasonReminder } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { getReadings, getZones } from "@/lib/queries";

export const metadata = { title: "Khu kho" };

export default async function AdminZonesPage() {
  const { supabase } = await requireAdmin();
  const zones = await getZones(supabase);
  const readings = await Promise.all(zones.map((z) => getReadings(supabase, z.id)));
  const counts = await Promise.all(
    zones.map((z) => supabase.from("boxes").select("id", { count: "exact", head: true }).eq("zone_id", z.id).eq("status", "stored")),
  );

  return (
    <div className="space-y-6">
      <PageTitle
        title="Khu kho"
        subtitle="Nhập số đo nhiệt độ, độ ẩm (mô phỏng cảm biến) — khách thấy ngay trong Kho của tôi."
        actions={
          <ActionButton action={broadcastSeasonReminder} variant="cta" confirmText="Gửi nhắc mùa cao điểm (Tết) cho tất cả khách đang gửi đồ?">
            <Megaphone data-icon="inline-start" /> Nhắc mùa cao điểm (Tết)
          </ActionButton>
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {zones.map((z, i) => {
          const r = readings[i];
          const last = r.at(-1);
          return (
            <Card key={z.id} className="space-y-4">
              <div>
                <h2 className="text-lg font-bold">{z.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {z.description} · {counts[i].count ?? 0} thùng đang lưu {z.has_ac ? "· có máy lạnh" : ""}
                </p>
              </div>
              {last ? (
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-info-soft p-3 text-info">
                    <p className="flex items-center gap-1 text-sm">
                      <Droplets className="size-4" aria-hidden /> Độ ẩm
                    </p>
                    <p className="text-2xl font-bold">{last.humidity}%</p>
                  </div>
                  <div className="rounded-xl bg-warning-soft p-3 text-warning">
                    <p className="flex items-center gap-1 text-sm">
                      <Thermometer className="size-4" aria-hidden /> Nhiệt độ
                    </p>
                    <p className="text-2xl font-bold">{last.temperature}°C</p>
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground">Chưa có số đo.</p>
              )}
              <Sparkline values={r.map((x) => Number(x.humidity))} className="text-info" label={`Độ ẩm 7 ngày ${z.name}`} />
              {last && <p className="text-xs text-muted-foreground">Cập nhật {formatDateTime(last.recorded_at)}</p>}
              <EnvReadingForm zoneId={z.id} />
            </Card>
          );
        })}
      </div>
    </div>
  );
}
