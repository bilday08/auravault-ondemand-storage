"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { FAQ_ICONS } from "./faq-icons";

/** Mục lục nhóm câu hỏi: tô sáng nhóm đang xem khi cuộn. */
export function FaqNav({ groups }: { groups: readonly { id: string; group: string; icon: string }[] }) {
  const [active, setActive] = useState(groups[0]?.id);

  useEffect(() => {
    const els = groups.map((g) => document.getElementById(g.id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groups]);

  return (
    <nav aria-label="Nhóm câu hỏi" className="rounded-[20px] border border-neutral-200 bg-white p-3">
      <p className="px-3 pt-1 pb-2 text-sm font-bold tracking-[0.04em] text-neutral-600 uppercase">Nhóm câu hỏi</p>
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {groups.map((g) => {
          const Icon = FAQ_ICONS[g.icon];
          const on = active === g.id;
          return (
            <li key={g.id} className="shrink-0">
              <a
                href={`#${g.id}`}
                aria-current={on ? "true" : undefined}
                onClick={() => setActive(g.id)}
                className={cn(
                  "flex min-h-[52px] items-center gap-3 rounded-[14px] px-4 text-[17px] font-bold whitespace-nowrap transition-colors",
                  on ? "bg-primary-100 text-primary-800" : "text-neutral-900 hover:bg-neutral-50",
                )}
              >
                <Icon aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
                {g.group}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
