import type { HTMLAttributes, ReactNode } from "react";

type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "accent";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-forest-900/5 text-forest-800 ring-forest-900/10",
  success: "bg-leaf-100 text-leaf-900 ring-leaf-600/20",
  warning: "bg-amber-100 text-amber-900 ring-amber-600/20",
  danger: "bg-red-100 text-red-800 ring-red-600/20",
  info: "bg-sky-100 text-sky-900 ring-sky-600/20",
  accent: "bg-forest-100 text-forest-900 ring-forest-600/20",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  children?: ReactNode;
}

export function Badge({ tone = "neutral", className = "", children, ...rest }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </span>
  );
}
