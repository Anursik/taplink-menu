import { cn } from "@/lib/utils";

export function LogoMark({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 shrink-0", className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill={inverted ? "#fff" : "#0a0a0a"} />
      <path d="M20 22h24v6H35v20h-6V28h-9z" fill={inverted ? "#0a0a0a" : "#fff"} />
      <circle cx="46" cy="44" r="5" fill="#ff5a1f" />
    </svg>
  );
}

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark inverted={inverted} />
      <span className={cn("text-[15px] font-semibold tracking-[0.08em]", inverted ? "text-white" : "text-ink")}>
        TAPLINK <span className="font-normal text-zinc-400">MENU</span>
      </span>
    </span>
  );
}
