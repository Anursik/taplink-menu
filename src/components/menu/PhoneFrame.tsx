import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** iPhone-like device frame. Content is rendered at real phone width (375px) inside. */
export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative mx-auto w-[300px] sm:w-[340px]", className)}>
      <div className="relative rounded-[52px] bg-zinc-900 p-[11px] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.45),inset_0_0_0_1.5px_rgba(255,255,255,0.08)] ring-1 ring-black/40">
        <div className="relative aspect-[9/19.2] overflow-hidden rounded-[42px] bg-black">
          <div className="pointer-events-none absolute left-1/2 top-2.5 z-40 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
          {children}
        </div>
      </div>
    </div>
  );
}
