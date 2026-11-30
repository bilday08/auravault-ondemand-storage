"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Check, Eye, EyeOff, Loader2, LogIn, Mail, Phone, UserPlus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn, signUp, type AuthState } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

function withNext(path: string, next?: string) {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

/** Segmented "Đăng nhập | Đăng ký" — mục đang mở: nền teal + dấu ✓ (không chỉ đổi màu). */
export function AuthSwitcher({ active, next }: { active: "signin" | "signup"; next?: string }) {
  const items = [
    { key: "signin", label: "Đăng nhập", href: withNext("/dang-nhap", next) },
    { key: "signup", label: "Đăng ký", href: withNext("/dang-ky", next) },
  ] as const;
  return (
    <nav aria-label="Chọn đăng nhập hoặc đăng ký" className="flex w-full gap-1 rounded-[14px] border border-neutral-200 bg-neutral-100 p-1">
      {items.map((it) => {
        const on = it.key === active;
        return (
          <Link
            key={it.key}
            href={it.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[10px] px-3.5 text-base font-bold whitespace-nowrap transition-colors",
              on ? "bg-primary-700 text-white shadow-sm" : "text-neutral-900 hover:bg-white/70",
            )}
          >
            {it.label}
            {on && <Check aria-hidden className="size-[18px]" strokeWidth={2.5} />}
          </Link>
        );
      })}
    </nav>
  );
}

function Submit({ children, icon: Icon }: { children: React.ReactNode; icon: typeof LogIn }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="cta" size="lg" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Icon data-icon="inline-start" strokeWidth={1.75} />}
      {children}
    </Button>
  );
}

function ErrorText({ state }: { state: AuthState }) {
  if (!state?.error) return null;
  return (
    <p role="alert" className="rounded-md bg-danger-100 px-3.5 py-2.5 text-[15px] font-semibold text-danger-800">
      {state.error}
    </p>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-base leading-snug font-bold text-neutral-900">
        {label}
      </label>
      {children}
    </div>
  );
}

function IconInput({ icon: Icon, ...props }: React.ComponentProps<typeof Input> & { icon: typeof Mail }) {
  return (
    <div className="relative">
      <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[22px] -translate-y-1/2 text-neutral-600" strokeWidth={1.75} />
      <Input {...props} className={cn("pl-12 text-[17px]", props.className)} />
    </div>
  );
}

function PasswordInput({ id, autoComplete }: { id: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} name="password" type={show ? "text" : "password"} autoComplete={autoComplete} required minLength={6} className="pr-28 text-[17px]" />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-pressed={show}
        aria-controls={id}
        className="absolute top-1/2 right-1.5 inline-flex min-h-11 -translate-y-1/2 items-center gap-1.5 rounded-[10px] bg-primary-50 px-3 text-[15px] font-bold text-primary-700 hover:bg-primary-100"
      >
        {show ? <EyeOff aria-hidden className="size-[18px]" strokeWidth={1.75} /> : <Eye aria-hidden className="size-[18px]" strokeWidth={1.75} />}
        {show ? "Ẩn" : "Hiện"}
        <span className="sr-only"> mật khẩu</span>
      </button>
    </div>
  );
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signIn, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field id="email" label="Email">
        <IconInput icon={Mail} id="email" name="email" type="email" autoComplete="email" required placeholder="ban@email.com" />
      </Field>
      <Field id="password" label="Mật khẩu">
        <PasswordInput id="password" autoComplete="current-password" />
      </Field>
      <ErrorText state={state} />
      <Submit icon={LogIn}>Đăng nhập</Submit>
    </form>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signUp, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field id="full_name" label="Họ và tên">
        <IconInput icon={UserRound} id="full_name" name="full_name" autoComplete="name" required placeholder="Nguyễn Thị Lan" />
      </Field>
      <Field id="phone" label="Số điện thoại (Zalo)">
        <IconInput icon={Phone} id="phone" name="phone" type="tel" autoComplete="tel" required placeholder="Ví dụ: 0909 123 456" />
      </Field>
      <Field id="email" label="Email">
        <IconInput icon={Mail} id="email" name="email" type="email" autoComplete="email" required placeholder="ban@email.com" />
      </Field>
      <Field id="password" label="Mật khẩu (tối thiểu 6 ký tự)">
        <PasswordInput id="password" autoComplete="new-password" />
      </Field>
      <ErrorText state={state} />
      <Submit icon={UserPlus}>Tạo tài khoản</Submit>
    </form>
  );
}
