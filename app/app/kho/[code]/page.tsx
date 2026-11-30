import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PackageOpen } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageTitle } from "@/components/app/ui";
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
      <Link href="/app/kho" className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
        <ArrowLeft className="size-4" aria-hidden /> Kho của tôi
      </Link>
      <PageTitle
        title={box.label ?? box.code}
        subtitle={`Thuộc đơn ${order?.code ?? ""} · ${box.kind === "furniture" ? "Nội thất" : `Thùng ${box.size}`}`}
        actions={
          box.status === "stored" && order ? (
            <Link href={`/app/rut-do?order=${order.code}&box=${box.id}`} className={buttonVariants({ variant: "cta", size: "lg" })}>
              <PackageOpen data-icon="inline-start" /> Rút thùng này
            </Link>
          ) : null
        }
      />
      <BoxDetail
        box={box}
        photos={photos}
        urls={urls}
        events={(events ?? []) as { status: BoxStatus; note: string | null; created_at: string }[]}
        zone={zones.find((z) => z.id === box.zone_id)}
        qrUrl={`${origin}/q/${box.code}`}
      />
    </div>
  );
}
