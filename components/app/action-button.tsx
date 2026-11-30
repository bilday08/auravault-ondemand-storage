"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/app/actions/customer";

type Props = Omit<React.ComponentProps<typeof Button>, "onClick" | "action"> & {
  action: () => Promise<ActionResult | void>;
  successMessage?: string;
  redirectTo?: string;
  confirmText?: string;
};

/** Nút gọi Server Action (đã bind tham số) + toast kết quả + làm mới dữ liệu. */
export function ActionButton({ action, successMessage, redirectTo, confirmText, children, disabled, ...rest }: Props) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Button
      {...rest}
      disabled={disabled || pending}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        start(async () => {
          const res = await action();
          if (res && !res.ok) {
            toast.error(res.error);
            return;
          }
          const msg = (res && res.ok && res.message) || successMessage;
          if (msg) toast.success(msg);
          if (redirectTo) router.push(redirectTo);
          else router.refresh();
        });
      }}
    >
      {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
      {children}
    </Button>
  );
}
