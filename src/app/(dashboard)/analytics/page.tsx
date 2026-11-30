import { BarChart3, CircleHelp } from "lucide-react";
import type { ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function AnalyticsPanel({
  title,
  children,
  className = "",
}: {
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Card
      aria-label={title}
      className={`min-h-72 ${className}`}
    >
      <CardHeader>
        <CardTitle className="text-xs font-black uppercase tracking-[0.25em] text-slate-500">
          {title}
        </CardTitle>
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
    </Card>
  );
}

export default function AnalyticsDashboardPage() {
  return (
    <TooltipProvider>
      <main className="mx-auto max-w-7xl space-y-8 px-6 py-12">
        <header className="flex items-center gap-3 border-b border-slate-200 pb-8">
          <BarChart3
            aria-hidden="true"
            className="text-brand-600"
            size={18}
          />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Impact Analytics
          </h1>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <AnalyticsPanel title="Yield performance" className="lg:col-span-2">
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span>GHG impact (tCO₂e)</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="What does tCO2e mean?"
                    className="rounded-full text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <CircleHelp aria-hidden="true" size={14} />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  Tonnes of carbon dioxide equivalent, a common unit for
                  comparing greenhouse gases.
                </TooltipContent>
              </Tooltip>
            </div>
            <div aria-hidden="true" className="h-56" />
          </AnalyticsPanel>

          <AnalyticsPanel title="Portfolio distribution">
            <div aria-hidden="true" className="h-56" />
          </AnalyticsPanel>

          <AnalyticsPanel title="Data quality" />
          <AnalyticsPanel title="Market activity" />
        </div>
      </main>
    </TooltipProvider>
  );
}
