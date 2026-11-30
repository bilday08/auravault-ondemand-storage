import type { Metadata } from "next";
import Link from "next/link";
import { BellRing, FileSignature, FileText, ReceiptText, ShieldCheck } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { Card, EmptyState, OrderStatusBadge, PageTitle } from "@/components/app/ui";
import { payPayment, requestInvoice } from "@/app/actions/customer";
import { requireUser } from "@/lib/auth";
import { daysBetween, formatDate, formatDateTime, todayVN } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { STORAGE_PLANS, UNIT_LABEL, type PlanCode } from "@/lib/pricing/config";
import { getPayments } from "@/lib/queries";
import { signUrls } from "@/lib/storage";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Ví & Hợp đồng" };

export default async function WalletPage() {
  const { user, supabase } = await requireUser("/app/vi");
  const { data: orders } = await supabase.from("orders").select("*").eq("customer_id", user.id).order("created_at", { ascending: false }).returns<Order[]>();
  const list = orders ?? [];
  if (!list.length) {
    return (
      <>
        <PageTitle title="Ví & Hợp đồng" />
        <EmptyState title="Chưa có hợp đồng nào" body="Hợp đồng điện tử, biên bản bàn giao và lịch thanh toán sẽ hiện ở đây sau khi bạn đặt dịch vụ." />
      </>
    );
  }
  const payments = await getPayments(supabase, list.map((o) => o.id));
  const { data: sigs } = await supabase
    .from("handover_signatures")
    .select("id, order_id, signer_name, signature_path, signed_at")
    .in("order_id", list.map((o) => o.id))
    .order("signed_at");
  const sigUrls = await signUrls("signatures", (sigs ?? []).map((s) => s.signature_path as string));
  const pending = payments.filter((p) => p.status === "pending").sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""));
  const nextDue = pending[0];
  const today = todayVN();

  return (
    <div className="space-y-6">
      <PageTitle title="Ví & Hợp đồng" subtitle="Hợp đồng điện tử, biên bản bàn giao, bảo hiểm và lịch thanh toán." />

      {nextDue && (
        <Card className="flex flex-col gap-3 border-cta/40 bg-accent/40 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <BellRing className="size-8 shrink-0 text-warning" aria-hidden />
            <div>
              <p className="font-semibold">Kỳ thanh toán sắp tới: {nextDue.label}</p>
              <p className="text-[15px] text-muted-foreground">
                {formatVnd(nextDue.amount)} · hạn {formatDate(nextDue.due_date)}
                {nextDue.due_date && daysBetween(today, nextDue.due_date) >= 0 ? ` (còn ${daysBetween(today, nextDue.due_date)} ngày)` : ""}
              </p>
            </div>
          </div>
          {nextDue.kind !== "final" && (
            <ActionButton action={payPayment.bind(null, nextDue.id)} variant="cta">
              Thanh toán ngay
            </ActionButton>
          )}
        </Card>
      )}

      {list.map((o) => {
        const plan = STORAGE_PLANS[o.plan_code as PlanCode];
        const ps = payments.filter((p) => p.order_id === o.id);
        const os = (sigs ?? []).filter((s) => s.order_id === o.id);
        return (
          <section key={o.id} className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold">Đơn {o.code}</h2>
              <OrderStatusBadge status={o.status} />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <FileText className="size-6 text-primary" aria-hidden />
                <h3 className="mt-2 font-bold">Hợp đồng điện tử</h3>
                <p className="mt-1 text-[15px] text-muted-foreground">
                  {plan?.name} · {o.box_count} thùng · {o.duration_qty} {UNIT_LABEL[o.duration_unit]}
                  <br />
                  Ký ngày {formatDate(o.created_at.slice(0, 10))} · tổng {formatVnd(o.total)}
                </p>
                <Link href={`/app/don/${o.code}`} className="mt-2 inline-block text-sm font-semibold text-primary underline">
                  Xem chi tiết đơn
                </Link>
              </Card>
              <Card>
                <FileSignature className="size-6 text-primary" aria-hidden />
                <h3 className="mt-2 font-bold">Biên bản bàn giao</h3>
                {os.length ? (
                  <ul className="mt-2 space-y-2">
                    {os.map((s) => (
                      <li key={s.id as string} className="text-[15px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {sigUrls[s.signature_path as string] && <img src={sigUrls[s.signature_path as string]} alt="Chữ ký" className="mb-1 h-12 rounded border bg-white" />}
                        {s.signer_name as string} · {formatDateTime(s.signed_at as string)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-[15px] text-muted-foreground">Sẽ có sau khi bạn ký bàn giao lúc lấy đồ.</p>
                )}
              </Card>
              <Card>
                <ShieldCheck className="size-6 text-primary" aria-hidden />
                <h3 className="mt-2 font-bold">Bảo hiểm đi kèm</h3>
                <p className="mt-1 text-[15px] text-muted-foreground">
                  {plan?.isPackage ? `${formatVnd(plan.insuredValue)} cho cả gói` : "2.000.000đ / thùng"} · quy tắc bồi thường công khai.
                </p>
                <Link href="/an-toan" className="mt-2 inline-block text-sm font-semibold text-primary underline">
                  Xem chính sách
                </Link>
              </Card>
            </div>
            <Card className="overflow-x-auto p-0">
              <table className="w-full min-w-[640px] text-left text-[15px]">
                <caption className="sr-only">Lịch sử thanh toán đơn {o.code}</caption>
                <thead className="bg-muted text-sm">
                  <tr>
                    <th className="p-3">Khoản</th>
                    <th className="p-3">Hạn</th>
                    <th className="p-3 text-right">Số tiền</th>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {ps.map((p) => (
                    <tr key={p.id} className="border-t">
                      <td className="p-3">{p.label}</td>
                      <td className="p-3">{formatDate(p.due_date)}</td>
                      <td className="p-3 text-right font-semibold tabular-nums">{formatVnd(p.amount)}</td>
                      <td className="p-3">
                        {p.status === "paid" ? (
                          <span className="font-semibold text-success">Đã trả {p.paid_at ? formatDate(p.paid_at.slice(0, 10)) : ""}</span>
                        ) : p.kind === "final" ? (
                          <span className="text-muted-foreground">Trả sau nghiệm thu</span>
                        ) : (
                          <span className="font-semibold text-warning">Chờ thanh toán</span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {p.status === "pending" && p.kind !== "final" ? (
                          <ActionButton action={payPayment.bind(null, p.id)} size="sm" variant="cta">
                            Thanh toán
                          </ActionButton>
                        ) : p.status === "paid" ? (
                          p.invoice_requested ? (
                            <span className="text-sm text-muted-foreground">Đã yêu cầu hóa đơn</span>
                          ) : (
                            <ActionButton action={requestInvoice.bind(null, p.id)} size="sm" variant="outline">
                              <ReceiptText data-icon="inline-start" /> Xuất hóa đơn
                            </ActionButton>
                          )
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </section>
        );
      })}
    </div>
  );
}
