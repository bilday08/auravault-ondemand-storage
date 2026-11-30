import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { ActionButton } from "@/components/app/action-button";
import { BoxDetail } from "@/components/app/box-detail";
import { confirmBoxIntact } from "@/app/actions/customer";
import { requireUser } from "@/lib/auth";
import { getPhotos, getZones } from "@/lib/queries";
import { signUrls } from "@/lib/storage";
import { siteOrigin } from "@/lib/origin";
import type { Box, BoxStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Quét mã thùng" };

/** Trang đích khi quét QR dán trên thùng — chỉ chủ thùng hoặc nhân viên xem được (RLS). */
export default async function QrPage({ params }: PageProps<"/q/[code]">) {
  const { code } = await params;
  const { supabase, user, profile } = await requireUser(`/q/${code}`);
  const { data: box } = await supabase.from("boxes").select("*").eq("code", code).maybeSingle<Box>();
  if (!box) notFound();
  const [photos, zones, { data: events }] = await Promise.all([
    getPhotos(supabase, [box.id]),
    getZones(supabase),
    supabase.from("box_events").select("status, note, created_at").eq("box_id", box.id).order("created_at"),
  ]);
  const urls = await signUrls("box-photos", photos.map((p) => p.storage_path));
  const isOwner = box.customer_id === user.id;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <Logo href={profile.role === "admin" ? "/admin" : "/app/kho"} />
        <Link href={profile.role === "admin" ? "/admin" : "/app/kho"} className={buttonVariants({ variant: "outline" })}>
          {profile.role === "admin" ? "Trang quản trị" : "Kho của tôi"}
        </Link>
      </div>
      <h1 className="text-3xl font-extrabold">{box.label ?? box.code}</h1>
      <p className="mb-4 text-muted-foreground">Kiểm tra seal và đối chiếu ảnh trước khi nhận thùng.</p>
      {isOwner && (box.status === "returned" || box.status === "out_for_delivery") && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl bg-success-soft p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-medium text-success">
            <CheckCircle2 className="size-5" aria-hidden /> Seal còn nguyên, đồ đúng như ảnh?
          </p>
          <ActionButton action={confirmBoxIntact.bind(null, box.id)} variant="default">
            Xác nhận thùng nguyên vẹn
          </ActionButton>
        </div>
      )}
      <BoxDetail
        box={box}
        photos={photos}
        urls={urls}
        events={(events ?? []) as { status: BoxStatus; note: string | null; created_at: string }[]}
        zone={zones.find((z) => z.id === box.zone_id)}
        qrUrl={`${await siteOrigin()}/q/${box.code}`}
      />
    </div>
  );
}
