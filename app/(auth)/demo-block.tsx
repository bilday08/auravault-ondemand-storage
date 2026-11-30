import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signInDemo } from "@/app/actions/auth";

/** "hoặc" + nút Dùng tài khoản demo (viền teal) — dùng chung cho Đăng nhập & Đăng ký. */
export function DemoBlock({ next, error }: { next?: string; error?: string }) {
  return (
    <>
      <div className="flex items-center gap-3 text-[15px] text-neutral-600">
        <span className="flex-1 border-t border-neutral-200" />
        hoặc
        <span className="flex-1 border-t border-neutral-200" />
      </div>
      <form action={signInDemo} className="flex flex-col gap-3.5">
        <input type="hidden" name="next" value={next ?? ""} />
        <Button type="submit" variant="outline" size="lg" className="w-full">
          <UserRound data-icon="inline-start" strokeWidth={1.75} /> Dùng tài khoản demo
        </Button>
        <p className="text-center text-[15px] text-neutral-600">Xem thử với dữ liệu mẫu – không cần đăng ký.</p>
      </form>
      {error && (
        <p role="alert" className="rounded-md bg-danger-100 px-3.5 py-2.5 text-[15px] font-semibold text-danger-800">
          {error}
        </p>
      )}
    </>
  );
}
