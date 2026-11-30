import type { Metadata } from "next";
import { ChevronDown, MessageCircle, Phone, ShieldAlert } from "lucide-react";
import { ZaloIcon } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardTitle, TopBar } from "@/components/app/ui";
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
    boxes: ((o.boxes as { id: string; label: string | null; code: string }[]) ?? []).map((b) => ({ id: b.id, label: `${b.code} · ${b.label ?? "Thùng"}` })),
  }));

  return (
    <div className="mx-auto max-w-3xl">
      <TopBar title="Hỗ trợ" subtitle="Hotline & Zalo trực 24/7" back="/app/tai-khoan" />
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex flex-col gap-1 rounded-[20px] border border-neutral-200 bg-white p-3.5">
            <Phone className="size-7 text-primary-700" aria-hidden strokeWidth={1.75} />
            <p className="mt-2 text-[17px] font-extrabold">Hotline</p>
            <p className="text-[15px] text-neutral-600">{SITE.hotline} · 24/7</p>
            <a href={`tel:${SITE.hotline.replace(/\s/g, "")}`} className={buttonVariants({ className: "mt-2.5 w-full px-2" })}>
              <Phone data-icon="inline-start" /> Gọi ngay
            </a>
          </div>
          <div className="flex flex-col gap-1 rounded-[20px] border border-neutral-200 bg-white p-3.5">
            <MessageCircle className="size-7 text-zalo-500" aria-hidden strokeWidth={1.75} />
            <p className="mt-2 text-[17px] font-extrabold">Zalo 1-1</p>
            <p className="text-[15px] text-neutral-600">Trực 24/7</p>
            <a href={SITE.zaloUrl} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "zalo", className: "mt-2.5 w-full px-2" })}>
              <ZaloIcon className="size-5" /> Chat Zalo
            </a>
          </div>
        </div>

        <details open className="group overflow-hidden rounded-[20px] border-2 border-danger-700/25 bg-danger-100">
          <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
            <ShieldAlert className="size-6 shrink-0 text-danger-800" aria-hidden strokeWidth={1.75} />
            <span className="min-w-0 flex-1">
              <span className="block text-lg leading-snug font-extrabold text-danger-800">Khiếu nại / Yêu cầu bồi thường</span>
              <span className="block text-[15px] text-danger-800">Khi đồ bị hư hỏng hoặc mất mát</span>
            </span>
            <ChevronDown className="size-5 shrink-0 text-danger-800 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="bg-background px-0 pt-4">
            <Card>
              <CardTitle>Yêu cầu bồi thường</CardTitle>
              <ClaimForm orders={options} />
            </Card>
          </div>
        </details>

        {claims && claims.length > 0 && (
          <Card>
            <CardTitle>Yêu cầu đã gửi</CardTitle>
            <ul className="divide-y divide-neutral-200">
              {claims.map((c) => (
                <li key={c.id as string} className="flex flex-col gap-1 py-3">
                  <p className="flex flex-wrap items-center gap-2 text-base font-bold">
                    {c.code as string}
                    <span className="rounded-full bg-info-100 px-2.5 py-0.5 text-sm font-bold text-info-800">{CLAIM_STATUS[c.status as string] ?? (c.status as string)}</span>
                  </p>
                  <p className="text-[15px]">{c.description as string}</p>
                  <p className="text-sm text-neutral-600">{formatDateTime(c.created_at as string)}</p>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
