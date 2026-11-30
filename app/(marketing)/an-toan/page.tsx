import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Droplets, Flame, Lock, QrCode, ScanLine, ShieldCheck, Warehouse } from "lucide-react";
import { ImagePlaceholder, SectionHeading } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { COMPENSATION_RULES, INSURANCE_TABLE, SAFETY_FEATURES, SEAL_STEPS } from "@/lib/content";

export const metadata: Metadata = {
  title: "An toàn & Bảo quản",
  description: "Kho khô ráo, kiểm soát độ ẩm, camera 24/7, PCCC; niêm phong seal + mã QR; bảo hiểm và quy tắc bồi thường công khai.",
};

const FEATURE_ICONS = [Warehouse, Droplets, Camera, Flame];
const SEAL_ICONS = [Lock, QrCode, ScanLine, Droplets];

export default function SafetyPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-secondary/70 to-transparent">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-10">
          <h1 className="max-w-3xl text-4xl font-extrabold md:text-5xl">Đồ của bạn được giữ như ở nhà — và bạn nhìn thấy được</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            Mất, hư, ẩm mốc là nỗi lo lớn nhất khi gửi đồ ở chỗ lạ. Aura Vault trả lời bằng sự minh bạch: ảnh từng thùng, seal niêm phong, cảm
            biến độ ẩm, bảo hiểm và biên bản bàn giao điện tử.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <SectionHeading title="Hình ảnh thực tế kho bãi" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <ImagePlaceholder caption="Ảnh kệ cao khu A — thùng không chạm sàn" className="aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto" />
          <ImagePlaceholder caption="Khu máy lạnh chống ẩm (khu B)" className="aspect-[4/3]" tone="stone" />
          <ImagePlaceholder caption="Camera 24/7 & hệ thống PCCC" className="aspect-[4/3]" tone="amber" />
        </div>
        <ul className="mt-6 grid gap-4 md:grid-cols-4">
          {SAFETY_FEATURES.map((f, i) => {
            const Icon = FEATURE_ICONS[i];
            return (
              <li key={f.title} className="rounded-2xl border bg-card p-5">
                <Icon className="size-7 text-primary" aria-hidden />
                <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-muted-foreground">{f.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-card/60 py-12">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading title="Quy trình niêm phong 4 bước" description="Thực hiện ngay tại nhà bạn, trước khi thùng rời đi." />
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            {SEAL_STEPS.map((s, i) => {
              const Icon = SEAL_ICONS[i];
              return (
                <li key={s.title} className="relative rounded-2xl border bg-card p-5">
                  <span className="absolute -top-3 left-5 rounded-full bg-primary px-3 py-0.5 text-sm font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <Icon className="mt-2 size-7 text-primary" aria-hidden />
                  <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
                  <p className="mt-1 text-muted-foreground">{s.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
        <div>
          <SectionHeading title="Bảo hiểm theo gói" />
          <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
            <table className="w-full text-left">
              <caption className="sr-only">Mức bảo hiểm theo gói</caption>
              <thead className="bg-muted text-sm">
                <tr>
                  <th className="p-4">Gói</th>
                  <th className="p-4">Mức bảo hiểm</th>
                </tr>
              </thead>
              <tbody>
                {INSURANCE_TABLE.map((r) => (
                  <tr key={r.plan} className="border-t">
                    <td className="p-4">{r.plan}</td>
                    <td className="p-4 font-semibold text-primary">{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <SectionHeading title="Quy tắc bồi thường công khai" />
          <ol className="mt-6 space-y-3">
            {COMPENSATION_RULES.map((r, i) => (
              <li key={r} className="flex gap-3 rounded-2xl border bg-card p-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary font-bold text-primary">{i + 1}</span>
                <span>{r}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <ShieldCheck className="size-12 shrink-0" aria-hidden />
            <div>
              <p className="text-2xl font-bold">Cam kết nguyên vẹn ≥ 99%</p>
              <p className="text-primary-foreground/85">Phí chiều về chỉ thu sau khi bạn nghiệm thu đồ nguyên vẹn.</p>
            </div>
          </div>
          <Link href="/bang-gia#uoc-tinh" className={buttonVariants({ variant: "cta", size: "lg" })}>
            Ước tính chi phí
          </Link>
        </div>
      </section>
    </>
  );
}
