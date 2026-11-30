import { notFound, redirect } from "next/navigation";
import { ShieldCheck, Smartphone } from "lucide-react";
import { ActionButton } from "@/components/app/action-button";
import { Card, QrSvg, TopBar } from "@/components/app/ui";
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
      <TopBar title="Thanh toán lần 1" subtitle={`Đơn ${order.code} · lấy đồ ${formatDate(order.pickup_date)} (${order.pickup_slot})`} back={`/app/don/${order.code}`} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
        <Card className="flex flex-col gap-5">
          <div className="flex flex-col items-center gap-4 rounded-lg bg-primary-50 p-5 text-center sm:flex-row sm:text-left">
            <div className="rounded-[18px] border-2 border-neutral-200 bg-white p-3">
              <QrSvg value={`VIETQR|AURA VAULT|${amount}|${transferNote}`} size={180} />
            </div>
            <div className="space-y-2">
              <p className="text-[15px] text-neutral-600">Quét mã bằng app ngân hàng / ví điện tử</p>
              <p className="text-price-xl font-extrabold text-primary-700 tabular-nums">{formatVnd(amount)}</p>
              <p className="text-[15px]">
                Nội dung chuyển khoản: <strong className="font-mono">{transferNote}</strong>
              </p>
              <p className="text-sm text-neutral-600">Prototype: mã QR minh họa, không trừ tiền thật.</p>
            </div>
          </div>
          <ul className="flex flex-col gap-2 text-base">
            {payments.map((p) => (
              <li key={p.id} className="flex justify-between gap-3">
                <span>{p.label}</span>
                <span className="font-bold tabular-nums">{formatVnd(p.amount)}</span>
              </li>
            ))}
          </ul>
          <ActionButton action={confirmUpfrontPayment.bind(null, order.id)} variant="cta" size="lg" className="w-full" successMessage="Đã xác nhận thanh toán!" redirectTo={`/app/don/${order.code}`}>
            <Smartphone data-icon="inline-start" /> Tôi đã thanh toán
          </ActionButton>
          <p className="flex items-start gap-2.5 rounded-[14px] bg-success-100 px-3.5 py-3 text-[15px] font-semibold text-success-800">
            <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden /> Phí chiều về chỉ thanh toán sau khi bạn nhận lại đồ và nghiệm thu nguyên vẹn.
          </p>
        </Card>
        <PriceSummary quote={order.quote} />
      </div>
    </div>
  );
}
