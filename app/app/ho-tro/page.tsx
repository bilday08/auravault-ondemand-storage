import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { ZaloIcon } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { Card, PageTitle } from "@/components/app/ui";
import { ClaimForm } from "@/components/app/customer-forms";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Hỗ trợ & khiếu nại" };

const CLAIM_STATUS: Record<string, string> = { open: "Đã tiếp nhận", reviewing: "Đang xử lý", resolved: "Đã giải quyết" };

export default async function SupportPage() {
  const { user, supabase } = await requireUser("/app/ho-tro");
  const [{ data: orders }, { data: claims }] = await Promise.all([
    supabase.from("orders").select("id, code, boxes(id, label, code)").eq("customer_id", user.id).order("created_at", { ascending: false }),
    supabase.from("claims").select("id, code, description, status, created_at").eq("customer_id", user.id).order("created_at", { ascending: false }),
  ]);

  const options = (orders ?? []).map((o) => ({
    id: o.id as string,
    code: o.code as string,
    boxes: ((o.boxes as { id: string; label: string | null; code: string }[]) ?? []).map((b) => ({ id: b.id, label: b.label ?? b.code })),
  }));

  return (
    <div className="space-y-6">
      <PageTitle title="Hỗ trợ & khiếu nại" subtitle="Trực 24/7 qua hotline và Zalo. Khiếu nại được đối chiếu với ảnh, seal và biên bản bàn giao." />
      <div className="grid gap-4 sm:grid-cols-2">
        <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo", size: "lg", className: "h-16 text-lg" })}>
          <ZaloIcon className="size-7" /> Chat Zalo 24/7
        </a>
        <a href={`tel:${SITE.hotline.replace(/\s/g, "")}`} className={buttonVariants({ variant: "outline", size: "lg", className: "h-16 text-lg" })}>
          <Phone data-icon="inline-start" /> Hotline {SITE.hotline}
        </a>
      </div>
      <Card>
        <h2 className="mb-4 text-xl font-bold">Khiếu nại / Yêu cầu bồi thường</h2>
        <ClaimForm orders={options} />
      </Card>
      {claims && claims.length > 0 && (
        <Card>
          <h2 className="mb-3 text-xl font-bold">Yêu cầu đã gửi</h2>
          <ul className="divide-y">
            {claims.map((c) => (
              <li key={c.id as string} className="py-3">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {c.code as string}
                  <span className="rounded-full bg-info-soft px-2 py-0.5 text-sm text-info">{CLAIM_STATUS[c.status as string]}</span>
                </p>
                <p className="text-[15px]">{c.description as string}</p>
                <p className="text-sm text-muted-foreground">{formatDateTime(c.created_at as string)}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
