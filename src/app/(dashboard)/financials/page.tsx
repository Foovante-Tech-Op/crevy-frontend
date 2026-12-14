"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, FileSignature, Landmark } from "lucide-react";
import Link from "next/link";
import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";
import { HistoricalChartCard } from "@/components/dashboard/historical-chart-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KpiCard } from "@/components/ui/kpi-card";
import { FinancialsService } from "@/lib/services/financials-service";

function CurrencySummaryCard({
  title,
  rows,
  loading,
  emptyExplanation,
}: {
  title: string;
  rows: { code: string; amount: string }[];
  loading: boolean;
  emptyExplanation: string;
}) {
  return (
    <Card className="min-h-[180px]">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!loading && rows.length > 0 ? (
          <ul className="space-y-3">
            {[...rows]
              .sort((a, b) => a.code.localeCompare(b.code))
              .map(({ code, amount }) => (
                <li
                  key={code}
                  className="flex items-center justify-between gap-4 border-b border-border pb-2 font-mono text-sm last:border-0"
                >
                  <span className="text-muted-foreground">{code}</span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {Number(amount).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </li>
              ))}
          </ul>
        ) : null}
        {!loading && rows.length === 0 ? (
          <div className="flex min-h-16 justify-end">
            <BlankMetricHint
              label={`Why ${title.toLowerCase()} is blank`}
              message={emptyExplanation}
            />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default function FinancialsDashboard() {
  const contractsSummaryQuery = useQuery({
    queryKey: ["financials", "contracts", "summary"],
    queryFn: FinancialsService.getContractsSummary,
    staleTime: 60_000,
  });
  const payoutsSummaryQuery = useQuery({
    queryKey: ["financials", "payouts", "summary"],
    queryFn: FinancialsService.getPayoutsSummary,
    staleTime: 60_000,
  });
  const contractsSummary = contractsSummaryQuery.data;
  const payoutsSummary = payoutsSummaryQuery.data;
  const currentUtcDate = new Date();
  const payoutMonths = payoutsSummary
    ? Array.from(
        {
          length:
            payoutsSummary.year === currentUtcDate.getUTCFullYear()
              ? currentUtcDate.getUTCMonth() + 1
              : 12,
        },
        (_, index) =>
          `${payoutsSummary.year}-${String(index + 1).padStart(2, "0")}`,
      )
    : [];
  const completedPayoutsByMonth = new Map<string, number>();
  for (const row of payoutsSummary?.monthlyCounts ?? []) {
    if (row.status === "completed") {
      completedPayoutsByMonth.set(
        row.month,
        (completedPayoutsByMonth.get(row.month) ?? 0) + row.count,
      );
    }
  }
  const completedPayoutHistoryAvailable =
    payoutsSummary?.monthlyCounts.some(
      (row) => row.status === "completed" && payoutMonths.includes(row.month),
    ) ?? false;

  return (
    <div className="animate-in fade-in duration-700 pb-24 font-sans selection:bg-brand selection:text-slate-900">
      {/* ── Simplified Header ── */}
      <div className="bg-white border-b border-slate-200 pt-14 pb-16">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <span className="w-2 h-2 bg-brand rounded-none" />
            <span className="text-slate-900 text-[10px] font-mono font-bold tracking-[0.2em] uppercase">
              Financial Overview
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight mb-6 leading-none">
            Financial{" "}
            <span className="italic font-light text-slate-400">Control.</span>
          </h1>
          <p className="text-slate-500 text-sm max-w-2xl leading-relaxed font-light">
            Track payouts, contract agreements, and available funds for carbon
            credits registered on Crevy.
          </p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        {(contractsSummaryQuery.isError || payoutsSummaryQuery.isError) && (
          <div
            role="alert"
            className="mb-8 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            Financial summary data could not be loaded. The contract and payout
            ledgers remain available below.
          </div>
        )}

        <div className="mb-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          <KpiCard
            label="Active committed credits"
            value={
              contractsSummary
                ? `${Number(contractsSummary.committedCredits).toLocaleString(undefined, { maximumFractionDigits: 2 })} tCO₂e`
                : ""
            }
            className="min-h-[180px]"
          >
            <span>
              {contractsSummary
                ? `${contractsSummary.activeCount.toLocaleString()} active contracts`
                : ""}
            </span>
          </KpiCard>
          <CurrencySummaryCard
            title={
              payoutsSummary
                ? `Completed payouts · ${payoutsSummary.year}`
                : "Completed payouts"
            }
            rows={payoutsSummary?.totalsByCurrency ?? []}
            loading={payoutsSummaryQuery.isLoading}
            emptyExplanation={
              payoutsSummaryQuery.isError
                ? "The payout summary could not be loaded."
                : `No completed payouts are recorded for ${payoutsSummary?.year ?? "the current year"}.`
            }
          />
          <CurrencySummaryCard
            title="Pending payouts"
            rows={payoutsSummary?.pendingByCurrency ?? []}
            loading={payoutsSummaryQuery.isLoading}
            emptyExplanation={
              payoutsSummaryQuery.isError
                ? "The payout summary could not be loaded."
                : "No pending payouts are recorded."
            }
          />
        </div>

        <div className="mb-12">
          <HistoricalChartCard
            title="Completed payouts by month"
            description={`Completed payout records by payout date · ${payoutsSummary?.year ?? "UTC year"}`}
            unit="payouts"
            points={payoutMonths.map((period) => ({
              period,
              value: completedPayoutsByMonth.get(period) ?? 0,
            }))}
            available={
              !payoutsSummaryQuery.isLoading &&
              !payoutsSummaryQuery.isError &&
              completedPayoutHistoryAvailable
            }
            emptyExplanation={
              payoutsSummaryQuery.isError
                ? "The payout summary could not be loaded."
                : payoutsSummaryQuery.isLoading
                  ? "Payout summary data is still loading."
                  : "No completed payout records are recorded through the current UTC month."
            }
          />
        </div>

        {/* ── Navigation Cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Payouts Module */}
          <Link
            href="/financials/payouts"
            className="group border border-slate-200 bg-white hover:border-slate-900 transition-colors flex flex-col justify-between p-10 min-h-[320px] rounded-none"
          >
            <div>
              <div className="w-12 h-12 bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-900 mb-8 group-hover:bg-slate-950 group-hover:text-white group-hover:border-slate-950 transition-colors rounded-none">
                <Landmark size={20} strokeWidth={1.5} />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 tracking-tight mb-4">
                Payout Ledger
                <span className="text-brand group-hover:text-slate-900 transition-colors">
                  .
                </span>
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed font-light max-w-md">
                View and manage payout records to project developers. Track
                mobile money and bank transfers for completed credit sales.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900">
              Open Ledger{" "}
              <ArrowRight
                size={12}
                className="group-hover:translate-x-1 transition-transform text-brand"
              />
            </div>
          </Link>

          {/* Contracts Module */}
          <Link
            href="/financials/contracts"
            className="group border border-slate-200 bg-white hover:border-slate-900 transition-colors flex flex-col justify-between p-10 min-h-[320px] rounded-none"
          >
            <div>
              <div className="w-12 h-12 bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-900 mb-8 group-hover:bg-slate-950 group-hover:text-white group-hover:border-slate-950 transition-colors rounded-none">
                <FileSignature size={20} strokeWidth={1.5} />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 tracking-tight mb-4">
                Contract Registry
                <span className="text-brand group-hover:text-slate-900 transition-colors">
                  .
                </span>
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed font-light max-w-md">
                View and manage legal agreements, forward purchase contracts,
                and credit delivery milestones.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900">
              Open Registry{" "}
              <ArrowRight
                size={12}
                className="group-hover:translate-x-1 transition-transform text-brand"
              />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
