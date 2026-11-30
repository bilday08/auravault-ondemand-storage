"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { submitFeedback } from "@/app/actions/feedback";

const QUESTIONS = [
  { name: "rating", label: "Nhìn chung bạn hài lòng với trải nghiệm website thế nào?" },
  { name: "ease", label: "Đặt lịch, xem giá có dễ hiểu, dễ thao tác không?" },
  { name: "trust", label: "Bạn có thấy yên tâm khi gửi đồ (ảnh thùng, seal, bảo hiểm…)?" },
];

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="cta" size="lg" disabled={pending}>
      {pending && <Loader2 className="animate-spin" data-icon="inline-start" />} Gửi góp ý
    </Button>
  );
}

export function FeedbackForm() {
  const [state, action] = useActionState(submitFeedback, undefined);
  if (state?.ok) {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-success-soft p-5 text-lg font-semibold text-success">
        <CheckCircle2 className="size-6" aria-hidden /> Cảm ơn bạn! Góp ý đã được ghi nhận để nhóm cải thiện website.
      </p>
    );
  }
  return (
    <form action={action} className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">Bạn thuộc nhóm nào?</legend>
        {[
          ["renovation", "Đang/sắp xây, sửa nhà"],
          ["student", "Sinh viên / người trẻ chuyển trọ"],
          ["other", "Khác"],
        ].map(([v, l]) => (
          <label key={v} className="flex items-center gap-3 rounded-xl border p-3">
            <input type="radio" name="persona" value={v} required className="size-5" /> {l}
          </label>
        ))}
      </fieldset>
      {QUESTIONS.map((q) => (
        <fieldset key={q.name}>
          <legend className="mb-2 font-semibold">{q.label}</legend>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="flex cursor-pointer flex-col items-center rounded-xl border p-2 has-checked:border-primary has-checked:bg-secondary">
                <input type="radio" name={q.name} value={n} required className="sr-only" />
                <span className="text-lg font-bold">{n}</span>
                <span className="text-[11px] text-muted-foreground">{n === 1 ? "Rất kém" : n === 5 ? "Rất tốt" : ""}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <fieldset>
        <legend className="mb-2 font-semibold">Nếu dịch vụ có thật, bạn có dùng không?</legend>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["yes", "Có"],
            ["maybe", "Có thể"],
            ["no", "Không"],
          ].map(([v, l]) => (
            <label key={v} className="flex cursor-pointer justify-center rounded-xl border p-3 font-semibold has-checked:border-primary has-checked:bg-secondary">
              <input type="radio" name="would_use" value={v} required className="sr-only" /> {l}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block space-y-2">
        <span className="font-semibold">Điều gì cần cải thiện? (không bắt buộc)</span>
        <Textarea name="comment" rows={4} placeholder="VD: chữ nên to hơn, muốn thấy thêm ảnh kho thật…" />
      </label>
      {state?.error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-destructive">{state.error}</p>}
      <Submit />
    </form>
  );
}
