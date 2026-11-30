import Link from "next/link";
import { notFound } from "next/navigation";
import { Truck, TriangleAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { TopBar } from "@/components/app/ui";
import { BoxDetail } from "@/components/app/box-detail";
import { requireUser } from "@/lib/auth";
import { getPhotos, getZones } from "@/lib/queries";
import { signUrls } from "@/lib/storage";
import { siteOrigin } from "@/lib/origin";
import type { Box, BoxStatus } from "@/lib/types";

export default async function BoxPage({ params }: PageProps<"/app/kho/[code]">) {
  const { code } = await params;
  const { supabase } = await requireUser();
  const { data: box } = await supabase.from("boxes").select("*").eq("code", code).maybeSingle<Box>();
  if (!box) notFound();
  const [photos, zones, { data: events }, { data: order }] = await Promise.all([
    getPhotos(supabase, [box.id]),
    getZones(supabase),
    supabase.from("box_events").select("status, note, created_at").eq("box_id", box.id).order("created_at"),
    supabase.from("orders").select("code").eq("id", box.order_id).single(),
  ]);
  const urls = await signUrls("box-photos", photos.map((p) => p.storage_path));
  const origin = await siteOrigin();

  return (
    <div>
      <TopBar title={box.code} subtitle={box.label ?? undefined} back="/app/kho" />
      <BoxDetail
        box={box}
        photos={photos}
        urls={urls}
        events={(events ?? []) as { status: BoxStatus; note: string | null; created_at: string }[]}
        zone={zones.find((z) => z.id === box.zone_id)}
        qrUrl={`${origin}/q/${box.code}`}
        orderCode={order?.code}
        actions={
          <>
            {box.status === "stored" && order ? (
              <Link href={`/app/rut-do?order=${order.code}&box=${box.id}`} className={buttonVariants({ variant: "outline", size: "lg", className: "w-full px-2.5" })}>
                <Truck data-icon="inline-start" /> Rút thùng này
              </Link>
            ) : (
              <span />
            )}
            <Link href="/app/ho-tro" className={buttonVariants({ variant: "ghost", size: "lg", className: "w-full px-2.5" })}>
              <TriangleAlert data-icon="inline-start" /> Báo sự cố
            </Link>
          </>
        }
      />
    </div>
  );
}
