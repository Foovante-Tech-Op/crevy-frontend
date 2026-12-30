"use client";

import { BarChart3, CircleHelp, Info, RefreshCw } from "lucide-react";
import { type ReactNode, useState } from "react";
import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";
import { DistributionList } from "@/components/dashboard/distribution-list";
import { PeriodComparisonChart } from "@/components/dashboard/period-comparison-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  createDataTableColumnHelper,
  DataTable,
} from "@/components/ui/data-table";
import { KpiCard } from "@/components/ui/kpi-card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDashboardAnalytics } from "@/hooks/use-dashboard";

const ranges = [30, 90, 180] as const;

type MonthlyActiveUser = {
  month: string;
  role: string;
  activeUsers: number;
};

const activeUsersColumnHelper =
  createDataTableColumnHelper<MonthlyActiveUser>();
const activeUsersColumns = [
  activeUsersColumnHelper.accessor("month", { header: "Month" }),
  activeUsersColumnHelper.accessor("role", {
    header: "Role",
    cell: ({ getValue }) => formatLabel(getValue()),
  }),
  activeUsersColumnHelper.accessor("activeUsers", {
    header: "Active accounts",
  }),
];

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

function AnalyticsPanel({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={`min-h-72 ${className}`}>
      <CardHeader>
        <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function MetricCard({
  label,
  value,
  detail,
  help,
  trend,
  delta,
  deltaTone,
  deltaLabel,
}: {
  label: string;
  value: string;
  detail: string;
  help?: string;
  trend?: number[];
  delta?: number | null;
  deltaTone?: "semantic" | "neutral";
  deltaLabel?: string;
}) {
  return (
    <KpiCard
      label={label}
      value={value}
      trend={trend}
      delta={delta ?? undefined}
      deltaTone={deltaTone}
      deltaLabel={delta == null ? undefined : deltaLabel}
      className="min-h-full"
    >
      <span>{detail}</span>
      {help ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={`${label} details`}
              className="text-slate-400 hover:text-slate-700"
            >
              <Info size={13} />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">{help}</TooltipContent>
        </Tooltip>
      ) : null}
    </KpiCard>
  );
}

export default function AnalyticsDashboardPage() {
  const [days, setDays] = useState<(typeof ranges)[number]>(90);
  const { data, isLoading, isError, refetch, isFetching } =
    useDashboardAnalytics(days);

  const activeProjects = data?.projectsByStatus.find(
    (item) => item.status === "active",
  )?.count;
  const comparisonSeries = data?.measurementReadings.comparisonSeries;
  const emptyExplanation = (message: string) =>
    isError
      ? "Analytics could not be loaded. The error message above explains why the data is blank."
      : isLoading
        ? "Analytics data is still loading."
        : message;

  return (
    <TooltipProvider>
      <main className="mx-auto max-w-page space-y-8 px-6 py-12">
        <header className="flex flex-col gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <BarChart3
              aria-hidden="true"
              className="text-brand-600"
              size={18}
            />
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Impact Analytics
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Aggregates from saved Crevy records
              </p>
            </div>
          </div>
          <div
            role="group"
            className="flex flex-wrap items-center gap-2"
            aria-label="Analytics date range"
          >
            {ranges.map((range) => (
              <Button
                key={range}
                type="button"
                size="sm"
                variant={days === range ? "default" : "outline"}
                onClick={() => setDays(range)}
                aria-pressed={days === range}
              >
                {range} days
              </Button>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => void refetch()}
              disabled={isFetching}
              aria-label="Refresh analytics"
            >
              <RefreshCw
                className={isFetching ? "animate-spin" : ""}
                size={15}
              />
            </Button>
          </div>
        </header>

        {isError && (
          <div
            role="alert"
            className="flex items-center justify-between border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <span>Analytics could not be loaded.</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </div>
        )}

        <section
          aria-label="Key project indicators"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <MetricCard
            label="Active projects"
            value={
              isLoading || activeProjects === undefined
                ? ""
                : String(activeProjects)
            }
            detail="Saved projects with active status"
          />
          <MetricCard
            label="Measurement readings"
            value={
              isLoading || !data ? "" : String(data.measurementReadings.total)
            }
            detail={`Observed in the last ${days} days`}
            trend={
              comparisonSeries?.hasObservations
                ? comparisonSeries.points.map((point) => point.currentCount)
                : undefined
            }
            delta={data?.measurementReadings.periodDelta}
            deltaTone="neutral"
            deltaLabel={`vs previous ${days} days`}
          />
          <MetricCard
            label="Accepted readings"
            value={
              isLoading || !data
                ? ""
                : data?.measurementReadings.acceptedPercent == null
                  ? ""
                  : `${data.measurementReadings.acceptedPercent}%`
            }
            detail="Share of readings with accepted quality status"
          />
          <MetricCard
            label="Overdue stages"
            value={
              isLoading || !data ? "" : String(data.certificationStages.overdue)
            }
            detail="Open certification stages past their due date"
          />
        </section>

        <section aria-label="Operational indicators" className="space-y-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-700">
              Current operational indicators
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Current counts from persisted records; not limited to the chart
              date range above.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <MetricCard
              label="Open data gaps over 14 days"
              value={
                isLoading || !data ? "" : String(data.operational.olderOpenGaps)
              }
              detail="Open, in-progress, or submitted requirements created over 14 days ago; SOP target is 0"
            />
            <MetricCard
              label="Certification stages aging over 14 days"
              value={
                isLoading || !data
                  ? ""
                  : String(data.operational.staleCertificationStages)
              }
              detail={
                data
                  ? `Of ${data.operational.activeCertificationStages} stages not accepted or rejected`
                  : ""
              }
            />
            <MetricCard
              label="A/B integrity grades before verification"
              value={
                isLoading || !data
                  ? ""
                  : String(data.operational.gradeABeforeVerification)
              }
              detail="Projects whose latest saved monthly grade is A or B and verification is not accepted"
            />
            <MetricCard
              label="Onboarding within 14 days"
              value={
                isLoading ||
                data?.operational.onboardingWithin14Days.percentage == null
                  ? ""
                  : `${data.operational.onboardingWithin14Days.percentage}%`
              }
              detail="Signed-agreement to onboarding time"
              help={
                data?.operational.onboardingWithin14Days.unavailableReason ??
                "No approved measurement definition is available."
              }
            />
            <MetricCard
              label="Submissions on time"
              value={
                isLoading ||
                data?.operational.submissionTimeliness.percentage == null
                  ? ""
                  : `${data.operational.submissionTimeliness.percentage}%`
              }
              detail="SOP target is ≥90%; measurement due dates are not stored"
              help={
                data?.operational.submissionTimeliness.unavailableReason ??
                "No approved measurement definition is available."
              }
            />
            <MetricCard
              label="Overdue measurement definitions"
              value={
                isLoading || !data
                  ? ""
                  : `${data.operational.measurementFreshness.overdueDefinitions} / ${data.operational.measurementFreshness.configuredDefinitions}`
              }
              detail={
                data
                  ? `${data.operational.measurementFreshness.activeDefinitions} active definitions; ${data.operational.measurementFreshness.deviceDefinitions} device source, ${data.operational.measurementFreshness.fileImportDefinitions} file import`
                  : ""
              }
              help="Overdue means the latest observation (or definition creation when no observation exists) is older than the configured expected interval. Device source counts do not mean a device is online."
            />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <AnalyticsPanel title="Methodology assignments">
              <DistributionList
                ariaLabel="Methodology assignment records by status"
                emptyExplanation={emptyExplanation(
                  "No project methodology assignment statuses are saved yet.",
                )}
                items={(data?.operational.methodologyAssignments ?? []).map(
                  (row) => ({
                    key: row.status,
                    label: formatLabel(row.status),
                    count: row.count,
                  }),
                )}
              />
            </AnalyticsPanel>
            <AnalyticsPanel title="Methodology catalog review">
              <DistributionList
                ariaLabel="Methodology catalog records by review status"
                emptyExplanation={emptyExplanation(
                  "No methodology catalog records are saved yet.",
                )}
                items={(data?.operational.methodologyCatalog ?? []).map(
                  (row) => ({
                    key: row.status,
                    label: formatLabel(row.status),
                    count: row.count,
                  }),
                )}
              />
            </AnalyticsPanel>
            <AnalyticsPanel title="Facility records by type">
              <DistributionList
                ariaLabel="Registered facility records by site type"
                emptyExplanation={emptyExplanation(
                  "No facility or site records are saved yet.",
                )}
                items={(data?.operational.facilitiesByType ?? []).map(
                  (row) => ({
                    key: row.siteType,
                    label: formatLabel(row.siteType),
                    count: row.count,
                  }),
                )}
              />
              <p className="mt-3 text-xs text-slate-500">
                These are registered site records; operating status is not
                stored.
              </p>
            </AnalyticsPanel>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <AnalyticsPanel title="Measurement activity">
            <PeriodComparisonChart
              points={comparisonSeries?.points ?? []}
              bucketDays={comparisonSeries?.bucketDays ?? 1}
              hasObservations={comparisonSeries?.hasObservations ?? false}
              emptyExplanation={emptyExplanation(
                `No saved measurement observations are present in either equal-length ${days}-day window.`,
              )}
            />
            <p className="mt-3 text-xs text-slate-500">
              Counts use persisted observation timestamps and UTC-aligned
              equal-length windows.
            </p>
          </AnalyticsPanel>

          <AnalyticsPanel title="Project portfolio by status">
            <DistributionList
              ariaLabel="Project records by current status"
              emptyExplanation={emptyExplanation(
                "No project records are saved yet.",
              )}
              items={(data?.projectsByStatus ?? []).map((item) => ({
                key: item.status,
                label: formatLabel(item.status),
                count: item.count,
              }))}
            />
          </AnalyticsPanel>

          <AnalyticsPanel title="Measurement quality">
            <DistributionList
              ariaLabel="Measurement observations by quality status"
              emptyExplanation={emptyExplanation(
                "No measurement quality statuses are recorded for this period.",
              )}
              items={(data?.measurementReadings.qualityByStatus ?? []).map(
                (item) => ({
                  key: item.status,
                  label: formatLabel(item.status),
                  count: item.count,
                }),
              )}
            />
          </AnalyticsPanel>

          <AnalyticsPanel title="Verification results">
            <DistributionList
              ariaLabel="Verification results by status"
              emptyExplanation={emptyExplanation(
                "No verification results are recorded for this period.",
              )}
              items={(data?.verificationResults ?? []).map((item) => ({
                key: item.status,
                label: formatLabel(item.status),
                count: item.count,
              }))}
            />
          </AnalyticsPanel>
        </div>

        <AnalyticsPanel title="Monthly active users by role">
          {!data?.activeUsersByRoleMonth.length ? (
            <div className="min-h-16 flex justify-end">
              <BlankMetricHint
                label="Why monthly active accounts is blank"
                message={emptyExplanation(
                  "No session records were updated during the last six calendar months.",
                )}
              />
            </div>
          ) : (
            <DataTable
              columns={activeUsersColumns}
              data={data.activeUsersByRoleMonth}
              getRowId={(item) => `${item.month}-${item.role}`}
              searchKey="role"
              searchPlaceholder="Filter roles"
              pageSize={10}
              pageSizeOptions={[10, 20, 50]}
              density="compact"
              emptyMessage="No active accounts match this filter."
            />
          )}
        </AnalyticsPanel>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
          <CircleHelp
            className="mt-0.5 shrink-0"
            size={14}
            aria-hidden="true"
          />
          Session activity counts distinct accounts with a session updated
          during each calendar month. Only totals are shown; no user identities
          are exposed. Analytics do not infer sensor connectivity, pilot
          targets, or signed-agreement dates.
        </p>
        {data && (
          <p className="text-right text-xs text-slate-400">
            Updated {new Date(data.generatedAt).toLocaleString()}
          </p>
        )}
      </main>
    </TooltipProvider>
  );
}
