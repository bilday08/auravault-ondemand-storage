"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp, type AuthState } from "@/app/actions/auth";

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending && <Loader2 className="animate-spin" data-icon="inline-start" />}
      {children}
    </Button>
  );
}

function ErrorText({ state }: { state: AuthState }) {
  if (!state?.error) return null;
  return (
    <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-destructive">
      {state.error}
    </p>
  );
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signIn, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="space-y-2">
        <Label htmlFor="email" className="text-base">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="ban@email.com" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="text-base">Mật khẩu</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required minLength={6} />
      </div>
      <ErrorText state={state} />
      <Submit>Đăng nhập</Submit>
      <p className="text-center text-muted-foreground">
        Chưa có tài khoản?{" "}
        <Link href={`/dang-ky${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-primary underline">
          Đăng ký nhanh
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signUp, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="space-y-2">
        <Label htmlFor="full_name" className="text-base">Họ tên</Label>
        <Input id="full_name" name="full_name" autoComplete="name" required placeholder="Nguyễn Thị Lan" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone" className="text-base">Số điện thoại (Zalo)</Label>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" required placeholder="0901 234 567" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email" className="text-base">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="text-base">Mật khẩu</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={6} />
      </div>
      <ErrorText state={state} />
      <Submit>Tạo tài khoản</Submit>
      <p className="text-center text-muted-foreground">
        Đã có tài khoản?{" "}
        <Link href={`/dang-nhap${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-primary underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
