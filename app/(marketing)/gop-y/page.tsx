import type { Metadata } from "next";
import { FeedbackForm } from "@/components/marketing/feedback-form";
import { Container, PageHero } from "@/components/marketing/primitives";

export const metadata: Metadata = { title: "Góp ý dùng thử", description: "Khảo sát ngắn sau khi dùng thử prototype Aura Vault." };

export default function FeedbackPage() {
  return (
    <section className="pt-5 pb-16 md:pt-10 md:pb-24">
      <Container className="max-w-[880px]">
        <PageHero
          crumb="Góp ý dùng thử"
          title="Góp ý dùng thử"
          description="Cảm ơn bạn đã dùng thử Aura Vault! 1 phút trả lời giúp nhóm điều chỉnh website theo nhu cầu thật của người dùng."
        />
        <div className="mt-8 rounded-[24px] border border-neutral-200 bg-white p-5 shadow-sm md:p-8">
          <FeedbackForm />
        </div>
      </Container>
    </section>
  );
}
