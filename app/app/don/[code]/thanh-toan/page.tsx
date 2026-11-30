import { notFound, redirect } from "next/navigation";
import { ShieldCheck, Smartphone } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { Card, PageTitle, QrSvg } from "@/components/app/ui";
import { PriceSummary } from "@/components/pricing/price-summary";
import { confirmUpfrontPayment } from "@/app/actions/customer";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { formatVnd } from "@/lib/pricing/format";
import { getOrderByCode, getPayments } from "@/lib/queries";

export default async function PaymentPage({ params }: PageProps<"/app/don/[code]/thanh-toan">) {
  const { code } = await params;
  const { supabase } = await requireUser();
  const order = await getOrderByCode(supabase, code);
  if (!order) notFound();
  if (order.status !== "pending_payment") redirect(`/app/don/${order.code}`);

  const payments = (await getPayments(supabase, [order.id])).filter((p) => p.status === "pending");
  const amount = payments.reduce((s, p) => s + p.amount, 0);
  const transferNote = `AURAVAULT ${order.code}`;

  return (
    <div>
      <PageTitle title="Thanh toán lần 1" subtitle={`Đơn ${order.code} · lấy đồ ngày ${formatDate(order.pickup_date)} (${order.pickup_slot})`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card className="space-y-5">
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-muted p-6 text-center sm:flex-row sm:text-left">
            <div className="rounded-2xl bg-white p-3 shadow-sm">
              <QrSvg value={`VIETQR|AURA VAULT|${amount}|${transferNote}`} size={180} />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Quét mã bằng app ngân hàng / ví điện tử</p>
              <p className="text-3xl font-extrabold text-primary">{formatVnd(amount)}</p>
              <p className="text-[15px]">
                Nội dung chuyển khoản: <strong className="font-mono">{transferNote}</strong>
              </p>
              <p className="text-sm text-muted-foreground">Prototype: mã QR minh họa, không trừ tiền thật.</p>
            </div>
          </div>
          <ul className="space-y-2">
            {payments.map((p) => (
              <li key={p.id} className="flex justify-between gap-3">
                <span>{p.label}</span>
                <span className="font-semibold tabular-nums">{formatVnd(p.amount)}</span>
              </li>
            ))}
          </ul>
          <ActionButton action={confirmUpfrontPayment.bind(null, order.id)} variant="cta" size="lg" className="w-full" successMessage="Đã xác nhận thanh toán!" redirectTo={`/app/don/${order.code}`}>
            <Smartphone data-icon="inline-start" /> Tôi đã thanh toán
          </ActionButton>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-success" aria-hidden /> Phí chiều về chỉ thanh toán sau khi bạn nhận lại đồ và nghiệm thu nguyên vẹn.
          </p>
        </Card>
        <PriceSummary quote={order.quote} />
      </div>
    </div>
  );
}
