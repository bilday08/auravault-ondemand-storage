import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, PageTitle } from "@/components/app/ui";
import { ReviewForm } from "@/components/app/customer-forms";
import { requireUser } from "@/lib/auth";
import { DELIVERY_KIND_LABEL, type Delivery } from "@/lib/types";

export const metadata: Metadata = { title: "Đánh giá dịch vụ" };

export default async function ReviewPage({ searchParams }: PageProps<"/app/danh-gia">) {
  const sp = await searchParams;
  if (typeof sp.d !== "string") notFound();
  const { supabase } = await requireUser();
  const { data: d } = await supabase.from("deliveries").select("*").eq("id", sp.d).maybeSingle<Delivery>();
  if (!d) notFound();
  const { data: existing } = await supabase.from("reviews").select("rating").eq("delivery_id", d.id).maybeSingle();

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Đánh giá dịch vụ" subtitle={`${DELIVERY_KIND_LABEL[d.kind]} · chuyến ${d.code} · ${d.box_ids.length} thùng`} />
      <Card>
        {existing ? (
          <p className="font-semibold text-success">Bạn đã đánh giá {existing.rating as number} sao cho chuyến này. Cảm ơn bạn!</p>
        ) : (
          <>
            <p className="mb-4 text-[15px] text-muted-foreground">Đánh giá của bạn giúp Aura Vault giữ chất lượng và giúp người khác yên tâm hơn.</p>
            <ReviewForm deliveryId={d.id} />
          </>
        )}
      </Card>
    </div>
  );
}
