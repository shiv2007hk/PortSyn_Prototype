import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import { Badge } from "@/components/ui/primitives";
import { SHIP_STATUS_STYLE } from "@/lib/status";

export function PageIntro({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 pb-2 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0 flex-1">
        <div className="micro-label text-marine-500 font-semibold tracking-wider">{eyebrow}</div>
        <h1 className="mt-1 font-display text-[24px] font-bold leading-tight tracking-tight text-slate-100">{title}</h1>
        <p className="mt-1.5 max-w-4xl text-[13px] leading-relaxed text-slate-400 dark:text-slate-300">{description}</p>
        {meta ? <div className="mt-2.5 flex flex-wrap items-center gap-2">{meta}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:self-end">{actions}</div> : null}
    </div>
  );
}

export function KpiTile({
  label,
  value,
  unit,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "cyan" | "amber" | "red" | "green";
}) {
  const toneBg = {
    default: "bg-marine-500/10 text-marine-500",
    cyan: "bg-cyan-500/10 text-cyan-500",
    amber: "bg-amber-500/10 text-amber-500",
    red: "bg-red-500/10 text-red-500",
    green: "bg-emerald-500/10 text-emerald-500",
  }[tone];

  return (
    <div className="group relative overflow-hidden rounded-panel border border-line bg-ink-850 p-4 shadow-panel transition-all duration-150 hover:border-line-strong hover:shadow-card">
      <div className="flex items-center justify-between gap-3">
        <span className="micro-label text-slate-400">{label}</span>
        {icon ? (
          <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-105", toneBg)}>
            {icon}
          </div>
        ) : null}
      </div>
      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span className="data-value text-[26px] font-bold leading-none">{value}</span>
        {unit ? <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-400">{unit}</span> : null}
      </div>
      {hint ? <div className="mt-2 truncate text-[11.5px] text-slate-400">{hint}</div> : null}
    </div>
  );
}

export function ScoreRing({ score, grade, size = 132 }: { score: number; grade: string; size?: number }) {
  const radius = size / 2 - 9;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const color = score >= 85 ? "#10B981" : score >= 70 ? "#0EA5E9" : score >= 55 ? "#F59E0B" : "#EF4444";
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="8" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${circumference * pct} ${circumference}`}
          style={{ transition: "stroke-dasharray 600ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="data-value text-[28px] font-bold leading-none" style={{ color }}>
          {Math.round(score)}
        </span>
        <span className="mt-1 font-sans text-xs font-semibold uppercase tracking-wider text-slate-500">{grade}</span>
        <span className="mt-0.5 font-mono text-[10px] text-slate-400">/ 100</span>
      </div>
    </div>
  );
}

export function ShipStatusBadge({ status }: { status: string }) {
  return (
    <Badge className={cn("capitalize tracking-normal font-medium", SHIP_STATUS_STYLE[status] ?? "border-line text-slate-400")}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}

export function DiffBar({ value, max = 100, tone = "blue" }: { value: number; max?: number; tone?: "blue" | "cyan" | "green" | "amber" | "red" }) {
  const colors = {
    blue: "bg-marine-500",
    cyan: "bg-signal-cyan",
    green: "bg-emerald-500",
    amber: "bg-amber-500",
    red: "bg-red-500",
  };
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-800">
        <div className={cn("h-full rounded-full transition-all duration-300", colors[tone])} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-9 text-right font-mono text-xs tabular-nums text-slate-400">{Math.round(value)}</span>
    </div>
  );
}
