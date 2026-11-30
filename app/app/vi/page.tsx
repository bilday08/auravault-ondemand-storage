import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Clock, Eye, FileText, Lock, PenLine, ReceiptText, ShieldCheck } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { Card, CardTitle, EmptyState, InfoRow, PageTitle } from "@/components/app/ui";
import { payPayment, requestInvoice } from "@/app/actions/customer";
import { requireUser } from "@/lib/auth";
import { daysBetween, formatDate, todayVN } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { STORAGE_PLANS, UNIT_LABEL, type PlanCode } from "@/lib/pricing/config";
import { getPayments } from "@/lib/queries";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Ví & Hợp đồng" };

const METHOD_LABEL: Record<string, string> = { qr: "QR chuyển khoản", wallet: "Ví điện tử", cash: "Tiền mặt" };

export default async function WalletPage() {
  const { user, supabase } = await requireUser("/app/vi");
  const { data: orders } = await supabase.from("orders").select("*").eq("customer_id", user.id).order("created_at", { ascending: false }).returns<Order[]>();
  const list = orders ?? [];
  if (!list.length) {
    return (
      <>
        <PageTitle title="Ví & Hợp đồng" />
        <EmptyState
          icon={<FileText strokeWidth={1.75} />}
          title="Chưa có hợp đồng nào"
          body="Hợp đồng điện tử, biên bản bàn giao và lịch thanh toán sẽ hiện ở đây sau khi bạn đặt dịch vụ."
        />
      </>
    );
  }
  const ids = list.map((o) => o.id);
  const [payments, { data: sigs }, { data: boxRows }] = await Promise.all([
    getPayments(supabase, ids),
    supabase.from("handover_signatures").select("id, order_id, delivery_id, signer_name, signed_at").in("order_id", ids).order("signed_at"),
    supabase.from("boxes").select("order_id, status").in("order_id", ids),
  ]);
  const { data: sigDeliveries } = await supabase
    .from("deliveries")
    .select("id, kind, box_ids")
    .in("id", (sigs ?? []).map((s) => s.delivery_id as string).filter(Boolean));
  const pending = payments.filter((p) => p.status === "pending").sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""));
  const nextDue = pending.find((p) => p.kind !== "final") ?? pending[0];
  const nextOrder = nextDue ? list.find((o) => o.id === nextDue.order_id) : undefined;
  const finalPay = nextOrder ? pending.find((p) => p.order_id === nextOrder.id && p.kind === "final") : undefined;
  const today = todayVN();
  const daysLeft = nextDue?.due_date ? daysBetween(today, nextDue.due_date) : null;
  const storedOf = (orderId: string) => (boxRows ?? []).filter((b) => b.order_id === orderId && b.status === "stored").length;

  return (
    <div className="flex flex-col gap-4">
      <PageTitle title="Ví & Hợp đồng" subtitle={<span className="hidden md:inline">Hợp đồng điện tử, biên bản bàn giao, bảo hiểm và lịch thanh toán.</span>} />

      {nextDue && nextOrder && (
        <section className="flex flex-col gap-3 rounded-[20px] border-2 border-accent-300 bg-accent-50 p-4 md:max-w-2xl">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-[19px] leading-snug font-extrabold">Kỳ thanh toán sắp tới</h2>
            {daysLeft !== null && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[15px] font-bold text-warning-800">
                <Clock className="size-4" aria-hidden /> {daysLeft >= 0 ? `Còn ${daysLeft} ngày` : `Quá ${-daysLeft} ngày`}
              </span>
            )}
          </div>
          <p className="text-base">
            {nextDue.due_date ? (
              <>
                Hạn <b>{formatDate(nextDue.due_date)}</b>
              </>
            ) : (
              "Thanh toán khi nhận lại đồ"
            )}
            {storedOf(nextOrder.id) ? ` · ${storedOf(nextOrder.id)} thùng đang gửi` : ""}
          </p>
          <dl className="flex flex-col gap-2">
            <InfoRow label={nextDue.label}>{formatVnd(nextDue.amount)}</InfoRow>
            {finalPay && finalPay.id !== nextDue.id && (
              <InfoRow label={`Hoặc lấy hết: ${finalPay.label.toLowerCase()}`}>{formatVnd(finalPay.amount)} · trả sau nghiệm thu</InfoRow>
            )}
          </dl>
          {nextDue.kind !== "final" && (
            <ActionButton action={payPayment.bind(null, nextDue.id)} variant="cta" size="lg" className="w-full">
              <Lock data-icon="inline-start" /> Thanh toán – {formatVnd(nextDue.amount)}
            </ActionButton>
          )}
        </section>
      )}

      {list.map((o) => {
        const plan = STORAGE_PLANS[o.plan_code as PlanCode];
        const ps = payments.filter((p) => p.order_id === o.id);
        const os = (sigs ?? []).filter((s) => s.order_id === o.id);
        const stored = storedOf(o.id);
        return (
          <div key={o.id} className="grid gap-4 lg:grid-cols-2 lg:items-start">
            <div className="flex flex-col gap-4">
              <Card>
                <CardTitle>Hợp đồng & biên bản{list.length > 1 ? ` · ${o.code}` : ""}</CardTitle>
                <ul className="divide-y divide-neutral-200 border-t border-neutral-200">
                  <DocRow
                    icon={FileText}
                    title={`Hợp đồng lưu kho ${o.code}`}
                    meta={`${plan?.name.replace(/^Gói /, "") ?? o.plan_code} × ${o.box_count} · ${o.duration_qty} ${UNIT_LABEL[o.duration_unit]} · ký ${formatDate(o.created_at)}`}
                    href={`/app/don/${o.code}`}
                  />
                  {os.map((s) => {
                    const dv = (sigDeliveries ?? []).find((x) => x.id === s.delivery_id);
                    const n = (dv?.box_ids as string[] | undefined)?.length;
                    return (
                      <DocRow
                        key={s.id as string}
                        icon={PenLine}
                        title={dv?.kind === "pickup" || !dv ? `Biên bản nhận đồ${n ? ` – ${n} thùng` : ""}` : `Biên bản giao lại${n ? ` – ${n} thùng` : ""}`}
                        meta={`${formatDate(s.signed_at as string)} · ${s.signer_name as string} · đã ký điện tử`}
                        href={s.delivery_id ? `/app/don/${o.code}/ban-giao?d=${s.delivery_id}` : `/app/don/${o.code}`}
                      />
                    );
                  })}
                  {!os.length && <li className="py-3 text-[15px] text-neutral-600">Biên bản bàn giao sẽ có sau khi bạn ký lúc lấy đồ.</li>}
                </ul>
              </Card>

              <Card>
                <CardTitle>Gói bảo hiểm đi kèm</CardTitle>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 size-7 shrink-0 text-primary-700" aria-hidden strokeWidth={1.75} />
                  <div>
                    <p className="text-[17px] font-extrabold">
                      Bảo hiểm {plan?.isPackage ? `${formatVnd(plan.insuredValue)}/gói` : `cơ bản ${formatVnd(plan?.insuredValue ?? 0)}/thùng`}
                    </p>
                    <p className="text-[15px] text-neutral-600">Áp dụng cho {stored || o.box_count} thùng {stored ? "đang gửi" : "trong đơn"}</p>
                  </div>
                </div>
                <Link href="/an-toan" className="mt-3 inline-flex min-h-11 items-center gap-1 text-base font-bold text-primary-700 underline underline-offset-4">
                  Xem quy tắc bồi thường <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Card>
            </div>

            <Card>
              <CardTitle>Lịch sử thanh toán</CardTitle>
              <ul className="divide-y divide-neutral-200 border-t border-neutral-200">
                {[...ps].reverse().map((p) => (
                  <li key={p.id} className="flex flex-col gap-1.5 py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[17px] leading-snug font-bold">{p.label}</p>
                      <p className="shrink-0 text-[17px] font-extrabold tabular-nums">{formatVnd(p.amount)}</p>
                    </div>
                    <p className="text-[15px] text-neutral-600">
                      {p.status === "paid"
                        ? `${p.paid_at ? formatDate(p.paid_at) : ""}${p.method ? ` · ${METHOD_LABEL[p.method] ?? p.method}` : ""}`
                        : p.kind === "final"
                          ? "Trả sau khi nhận lại đồ & nghiệm thu"
                          : `Hạn ${formatDate(p.due_date)}`}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {p.status === "paid" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-100 px-2.5 py-0.5 text-sm font-bold text-success-800">
                          <Check className="size-3.5" aria-hidden strokeWidth={3} /> Đã thanh toán
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-warning-100 px-2.5 py-0.5 text-sm font-bold text-warning-800">
                          <Clock className="size-3.5" aria-hidden /> {p.kind === "final" ? "Trả sau" : "Chờ thanh toán"}
                        </span>
                      )}
                      {p.status === "pending" && p.kind !== "final" && (
                        <ActionButton action={payPayment.bind(null, p.id)} size="sm" variant="cta" className="ml-auto">
                          Thanh toán
                        </ActionButton>
                      )}
                      {p.status === "paid" &&
                        (p.invoice_requested ? (
                          <span className="ml-auto text-sm text-neutral-600">Đã yêu cầu hóa đơn</span>
                        ) : (
                          <ActionButton action={requestInvoice.bind(null, p.id)} size="sm" variant="outline" className="ml-auto">
                            <ReceiptText data-icon="inline-start" /> Xuất hóa đơn
                          </ActionButton>
                        ))}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        );
      })}
    </div>
  );
}

function DocRow({ icon: Icon, title, meta, href }: { icon: typeof FileText; title: string; meta: string; href: string }) {
  return (
    <li className="flex items-center gap-3 py-3.5">
      <span className="grid size-11 shrink-0 place-items-center rounded-md bg-primary-50 text-primary-700">
        <Icon className="size-5" aria-hidden strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base leading-snug font-bold">{title}</p>
        <p className="text-sm text-neutral-600">{meta}</p>
      </div>
      <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-2 text-base font-bold text-primary-700 hover:bg-primary-50">
        <Eye className="size-5" aria-hidden /> Xem
      </Link>
    </li>
  );
}
