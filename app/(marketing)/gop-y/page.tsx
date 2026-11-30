import type { Metadata } from "next";
import { FeedbackForm } from "@/components/marketing/feedback-form";

export const metadata: Metadata = { title: "Góp ý dùng thử", description: "Khảo sát ngắn sau khi dùng thử prototype Aura Vault." };

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-4xl font-extrabold">Góp ý dùng thử</h1>
      <p className="mt-2 mb-8 text-lg text-muted-foreground">
        Cảm ơn bạn đã dùng thử Aura Vault! 1 phút trả lời giúp nhóm điều chỉnh website theo nhu cầu thật của người dùng.
      </p>
      <div className="rounded-3xl border bg-card p-6 md:p-8">
        <FeedbackForm />
      </div>
    </div>
  );
}
