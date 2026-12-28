import React from "react";
import { cn } from "@/lib/utils";
import type { DataSourceType } from "@/types";
import { DATA_SOURCE_LABELS } from "@/lib/utils";
import { Info, Loader2 } from "lucide-react";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#DCE8E6] bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(16,43,53,0.04)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  className,
  variant = "neutral",
  children,
}: {
  className?: string;
  variant?: "teal" | "navy" | "amber" | "rose" | "sky" | "neutral";
  children: React.ReactNode;
}) {
  const variants: Record<string, string> = {
    teal: "bg-[#CCFBF1] text-[#0F766E] border-[#99F6E4]",
    navy: "bg-[#102B35]/10 text-[#102B35] border-[#102B35]/20",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    sky: "bg-sky-50 text-sky-800 border-sky-200",
    neutral: "bg-slate-100 text-[#475569] border-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function DataSourceBadge({
  sourceType,
  compact = false,
}: {
  sourceType: DataSourceType;
  compact?: boolean;
}) {
  const meta = DATA_SOURCE_LABELS[sourceType];
  return (
    <span
      title={meta.description}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.colorClass
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

export function DisclaimerBanner({
  text = "Results shown by RainWise are preliminary planning estimates based on entered parameters and assumed coefficients. They do not represent professional civil engineering, hydrogeological, or potable water safety approvals.",
  className,
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 leading-relaxed",
        className
      )}
    >
      <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
      <p>{text}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C7DCD8] bg-white/70 px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#CCFBF1]/70 text-[#0D9488]">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#102B35]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#64748B] leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}) {
  const variants: Record<string, string> = {
    primary:
      "bg-[#0D9488] text-white hover:bg-[#0F766E] shadow-sm disabled:bg-[#0D9488]/60",
    secondary:
      "bg-[#102B35] text-white hover:bg-[#193E4C] shadow-sm disabled:bg-[#102B35]/60",
    outline:
      "border border-[#CBDAD7] bg-white text-[#102B35] hover:bg-[#F5F9F8] hover:border-[#0D9488]/50",
    ghost: "text-[#334155] hover:bg-[#E6FBF6] hover:text-[#102B35]",
    danger: "bg-rose-600 text-white hover:bg-rose-700 disabled:bg-rose-300",
  };
  const sizes: Record<string, string> = {
    sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
    md: "px-4 py-2.5 text-sm rounded-xl gap-2",
    lg: "px-6 py-3 text-sm font-semibold rounded-xl gap-2",
  };
  return (
    <button
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102B35]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#64748B] max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
