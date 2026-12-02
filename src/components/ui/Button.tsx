import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { asset, cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "brand" | "outline-light";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-zinc-800 shadow-sm",
  brand: "bg-brand text-white hover:brightness-110 shadow-sm shadow-brand/30",
  secondary: "bg-white text-ink border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 shadow-sm",
  ghost: "text-zinc-600 hover:text-ink hover:bg-zinc-100",
  danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
  "outline-light": "border border-white/20 text-white hover:bg-white/10",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm gap-1.5 rounded-lg",
  md: "h-11 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-[15px] gap-2 rounded-xl",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(
    "inline-flex select-none items-center justify-center font-medium whitespace-nowrap transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    variants[variant],
    sizes[size],
    extra,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

interface LinkButtonProps {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  external?: boolean;
}

export function LinkButton({ href, variant = "primary", size = "md", className, children, external }: LinkButtonProps) {
  if (external) {
    return (
      <a href={href.startsWith("/") ? asset(href) : href} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, size, className)}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, size, className)}>
      {children}
    </Link>
  );
}
