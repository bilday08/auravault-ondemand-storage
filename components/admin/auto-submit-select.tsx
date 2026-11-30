"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** <select> trong form GET: đổi lựa chọn là gửi form ngay (lọc ngày, lọc khu). */
export function AutoSubmitSelect({
  name,
  defaultValue,
  options,
  label,
  className,
}: {
  name: string;
  defaultValue: string;
  options: { value: string; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <select
        name={name}
        defaultValue={defaultValue}
        aria-label={label}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="h-13 w-full appearance-none rounded-md border-2 border-neutral-400 bg-white pr-12 pl-4 text-[17px] text-neutral-900 outline-none focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-200"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 size-[22px] -translate-y-1/2 text-neutral-600" strokeWidth={2} />
    </div>
  );
}
