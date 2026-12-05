import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Card: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }
> = ({ className, interactive = false, children, ...props }) => (
  <div
    className={cn(
      "rounded-2xl border border-[#252C29]/10 bg-white shadow-[0_1px_2px_rgba(16,45,38,0.04)]",
      interactive &&
        "transition-all duration-200 hover:-translate-y-0.5 hover:border-[#173F35]/25 hover:shadow-[0_8px_24px_-8px_rgba(16,45,38,0.12)]",
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    className={cn("border-b border-[#252C29]/8 px-6 py-4", className)}
    {...props}
  >
    {children}
  </div>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn("p-6", className)} {...props}>
    {children}
  </div>
);

type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "teal"
  | "saffron"
  | "terracotta";

const BADGE_STYLES: Record<BadgeVariant, string> = {
  default: "bg-[#F6F2E9] text-[#252C29] border-[#252C29]/15",
  success: "bg-[#D9E9D9]/70 text-[#173F35] border-[#173F35]/20",
  warning: "bg-[#FEF3C7] text-[#B45309] border-[#B45309]/25",
  danger: "bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]/20",
  info: "bg-[#E8EFEA] text-[#102D26] border-[#173F35]/20",
  teal: "bg-[#D9E9D9] text-[#102D26] border-[#173F35]/25",
  saffron: "bg-[#E8B95B]/20 text-[#855A09] border-[#E8B95B]/50",
  terracotta: "bg-[#D98252]/15 text-[#9A4A20] border-[#D98252]/35",
};

export const Badge: React.FC<
  React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }
> = ({ variant = "default", className, children, ...props }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight",
      BADGE_STYLES[variant],
      className
    )}
    {...props}
  >
    {children}
  </span>
);

type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "outline"
  | "ghost"
  | "danger";

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#173F35] text-white hover:bg-[#102D26] shadow-xs disabled:opacity-50",
  secondary:
    "bg-[#D9E9D9] text-[#102D26] hover:bg-[#c5dec5] border border-[#173F35]/15 disabled:opacity-50",
  accent:
    "bg-[#E8B95B] text-[#102D26] hover:bg-[#ddb04e] shadow-xs disabled:opacity-50",
  outline:
    "border border-[#252C29]/20 bg-white text-[#252C29] hover:border-[#173F35]/40 hover:bg-[#F6F2E9]/60 disabled:opacity-50",
  ghost:
    "text-[#252C29]/80 hover:bg-[#F6F2E9] hover:text-[#102D26]",
  danger:
    "bg-[#B91C1C] text-white hover:bg-[#991b1b] disabled:opacity-50",
};

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: "sm" | "md" | "lg";
  }
> = ({ variant = "primary", size = "md", className, children, ...props }) => {
  const sizeStyles =
    size === "sm"
      ? "px-3.5 py-1.5 text-xs rounded-[10px]"
      : size === "lg"
      ? "px-5 py-3 text-sm rounded-[12px]"
      : "px-4 py-2.5 text-sm rounded-[12px]";
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#173F35]/30 disabled:cursor-not-allowed active:scale-[0.99]",
        BUTTON_STYLES[variant],
        sizeStyles,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className,
  ...props
}) => (
  <input
    className={cn(
      "w-full rounded-[12px] border border-[#252C29]/15 bg-white px-3.5 py-2.5 text-sm text-[#252C29] placeholder:text-[#252C29]/40 transition-colors focus:border-[#173F35] focus:outline-none focus:ring-2 focus:ring-[#173F35]/15",
      className
    )}
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className,
  children,
  ...props
}) => (
  <select
    className={cn(
      "w-full rounded-[12px] border border-[#252C29]/15 bg-white px-3.5 py-2.5 text-sm text-[#252C29] transition-colors focus:border-[#173F35] focus:outline-none focus:ring-2 focus:ring-[#173F35]/15",
      className
    )}
    {...props}
  >
    {children}
  </select>
);

export const Alert: React.FC<{
  variant?: "info" | "warning" | "danger" | "success";
  title?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ variant = "info", title, children, className }) => {
  const styles = {
    info: "border-[#173F35]/20 bg-[#D9E9D9]/45 text-[#102D26]",
    warning: "border-[#B45309]/25 bg-[#FEF3C7]/70 text-[#78350F]",
    danger: "border-[#B91C1C]/25 bg-[#FEE2E2]/80 text-[#7F1D1D]",
    success: "border-[#173F35]/25 bg-[#D9E9D9]/70 text-[#102D26]",
  }[variant];
  return (
    <div className={cn("rounded-[12px] border px-4 py-3 text-sm", styles, className)}>
      {title && <p className="mb-1 font-semibold">{title}</p>}
      <div>{children}</div>
    </div>
  );
};

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      "animate-pulse rounded-[12px] bg-[#252C29]/8",
      className
    )}
  />
);

export const TechLabel: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  className,
  children,
  ...props
}) => (
  <span
    className={cn(
      "tech-label text-[#252C29]/60",
      className
    )}
    {...props}
  >
    {children}
  </span>
);
