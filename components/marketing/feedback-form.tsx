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
      <p className="flex items-center gap-2 rounded-2xl bg-success-100 p-5 text-lg font-semibold text-success-800">
        <CheckCircle2 className="size-6" aria-hidden /> Cảm ơn bạn! Góp ý đã được ghi nhận để nhóm cải thiện website.
      </p>
    );
  }
  return (
    <form action={action} className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-base font-bold">Bạn thuộc nhóm nào?</legend>
        {[
          ["renovation", "Đang/sắp xây, sửa nhà"],
          ["student", "Sinh viên / người trẻ chuyển trọ"],
          ["other", "Khác"],
        ].map(([v, l]) => (
          <label key={v} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border-2 border-neutral-200 bg-white px-4 text-base font-semibold has-checked:border-primary-700 has-checked:bg-primary-50">
            <input type="radio" name="persona" value={v} required className="size-5 accent-primary-700" /> {l}
          </label>
        ))}
      </fieldset>
      {QUESTIONS.map((q) => (
        <fieldset key={q.name}>
          <legend className="mb-2 text-base font-bold">{q.label}</legend>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-neutral-200 bg-white p-2 has-checked:border-primary-700 has-checked:bg-primary-50 has-checked:text-primary-800">
                <input type="radio" name={q.name} value={n} required className="sr-only" />
                <span className="text-lg font-bold">{n}</span>
                <span className="text-xs text-neutral-600">{n === 1 ? "Rất kém" : n === 5 ? "Rất tốt" : ""}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <fieldset>
        <legend className="mb-2 text-base font-bold">Nếu dịch vụ có thật, bạn có dùng không?</legend>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["yes", "Có"],
            ["maybe", "Có thể"],
            ["no", "Không"],
          ].map(([v, l]) => (
            <label key={v} className="flex min-h-14 cursor-pointer items-center justify-center rounded-lg border-2 border-neutral-200 bg-white p-3 text-base font-bold has-checked:border-primary-700 has-checked:bg-primary-50 has-checked:text-primary-800">
              <input type="radio" name="would_use" value={v} required className="sr-only" /> {l}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block space-y-2">
        <span className="text-base font-bold">Điều gì cần cải thiện? (không bắt buộc)</span>
        <Textarea name="comment" rows={4} placeholder="VD: chữ nên to hơn, muốn thấy thêm ảnh kho thật…" />
      </label>
      {state?.error && <p className="rounded-lg bg-danger-100 px-3 py-2 font-semibold text-danger-800">{state.error}</p>}
      <Submit />
    </form>
  );
}
