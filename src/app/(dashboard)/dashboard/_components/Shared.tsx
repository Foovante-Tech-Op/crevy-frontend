"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { AlertCircle, ArrowRight, CheckCircle2, Info } from "lucide-react";
import Link from "next/link";
import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";
import { KpiCard } from "@/components/ui/kpi-card";
import { cn } from "@/lib/utils";

// ─── SECTION LABEL ───
export function SectionLabel({
  label,
  delay = 0,
  action,
}: {
  label: string;
  delay?: number;
  action?: { label: string; href: string };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="flex justify-between items-end border-b-2 border-slate-900 pb-3 mb-8"
    >
      <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900 flex items-center gap-2">
        <span className="w-2 h-2 bg-brand rounded-none shrink-0" />
        {label}
      </h2>
      {action && (
        <Link
          href={action.href}
          className="text-[10px] font-bold uppercase tracking-widest text-brand-700 hover:text-slate-900 transition-colors flex items-center gap-1"
        >
          {action.label} <ArrowRight size={12} />
        </Link>
      )}
    </motion.div>
  );
}

// ─── ALERT STRIP ───
export function AlertStrip({
  count,
  message,
  type = "warning",
  delay = 0,
}: {
  count: number;
  message: string;
  type?: "warning" | "info" | "error";
  delay?: number;
}) {
  const config = {
    warning: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      text: "text-amber-800",
      icon: AlertCircle,
    },
    error: {
      bg: "bg-rose-50",
      border: "border-rose-200",
      text: "text-rose-800",
      icon: Info,
    },
    info: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-800",
      icon: CheckCircle2,
    },
  };
  const theme = config[type];
  const Icon = theme.icon;

  if (count === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn(
        "p-4 border-l-4 font-mono text-xs flex items-center gap-4 mb-8",
        theme.bg,
        theme.border,
        theme.text,
      )}
    >
      <Icon size={16} className="shrink-0" />
      <span>
        <strong className="font-black">[{count}] SYSTEM NOTICES:</strong>{" "}
        {message}
      </span>
    </motion.div>
  );
}

// ─── STAT CARD ───
export function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  trend,
  delay = 0,
}: {
  label: string;
  value: string | number;
  unit?: string;
  icon?: LucideIcon;
  trend?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="h-full"
    >
      <KpiCard
        label={label}
        value={unit ? `${value} ${unit}` : value}
        icon={Icon ? <Icon aria-hidden="true" size={16} /> : undefined}
        className="h-full rounded-none border-slate-200 py-8 shadow-none"
      >
        {trend ? (
          <span className="font-mono text-[10px] uppercase tracking-widest">
            {trend}
          </span>
        ) : null}
      </KpiCard>
    </motion.div>
  );
}

export function CurrencyStatCard({
  label,
  values,
  icon: Icon,
  value = "",
  delay = 0,
  emptyExplanation,
}: {
  label: string;
  values: { code: string; amount: string }[];
  icon?: LucideIcon;
  value?: string;
  delay?: number;
  emptyExplanation: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="h-full"
    >
      <KpiCard
        label={label}
        value={value}
        icon={Icon ? <Icon aria-hidden="true" size={16} /> : undefined}
        className="h-full rounded-none border-slate-200 py-8 shadow-none"
      >
        {values.length > 0 ? (
          <dl className="w-full space-y-2 font-mono text-xs">
            {[...values]
              .sort((a, b) => a.code.localeCompare(b.code))
              .map(({ code, amount }) => (
                <div key={code} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{code}</dt>
                  <dd className="font-semibold tabular-nums text-foreground">
                    {Number(amount).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </dd>
                </div>
              ))}
          </dl>
        ) : (
          <BlankMetricHint
            label={`Why ${label.toLowerCase()} is blank`}
            message={emptyExplanation}
          />
        )}
      </KpiCard>
    </motion.div>
  );
}

// ─── MRV PIPELINE STEPPER ───
export function MrvPipelineStepper({
  stages,
}: {
  stages: Array<{ key: string; label: string; count: number; href: string }>;
}) {
  return (
    <div className="flex items-center justify-between w-full h-full pb-4 overflow-x-auto scrollbar-hide">
      {stages.map((stage, idx) => (
        <div key={stage.key} className="flex items-center">
          <Link
            href={stage.href}
            className="flex flex-col items-center group min-w-[72px]"
          >
            <div className="w-12 h-12 border border-slate-900 flex items-center justify-center font-mono font-bold text-slate-900 bg-slate-50 group-hover:bg-slate-900 group-hover:text-white transition-colors mb-4 relative">
              {stage.count}
              {stage.count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-brand-500 rounded-none border border-white" />
              )}
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500 group-hover:text-slate-900 text-center">
              {stage.label}
            </span>
          </Link>
          {idx < stages.length - 1 && (
            <div className="w-6 md:w-12 h-[1px] bg-slate-200 mx-2 md:mx-4 -mt-8 shrink-0" />
          )}
        </div>
      ))}
    </div>
  );
}
