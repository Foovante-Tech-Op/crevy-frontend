"use client";

import { BarChart3, CircleHelp, Info, RefreshCw } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDashboardAnalytics } from "@/hooks/use-dashboard";

const ranges = [30, 90, 180] as const;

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
}: {
  label: string;
  value: string;
  detail: string;
  help?: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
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
        </div>
        <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-900">
          {value}
        </p>
        <p className="mt-2 text-xs text-slate-500">{detail}</p>
      </CardContent>
    </Card>
  );
}

export default function AnalyticsDashboardPage() {
  const [days, setDays] = useState<(typeof ranges)[number]>(90);
  const { data, isLoading, isError, refetch, isFetching } =
    useDashboardAnalytics(days);

  const maxTrend = Math.max(
    1,
    ...(data?.measurementReadings.trend.map((point) => point.count) ?? []),
  );
  const maxProjects = Math.max(
    1,
    ...(data?.projectsByStatus.map((item) => item.count) ?? []),
  );
  const activeProjects =
    data?.projectsByStatus.find((item) => item.status === "active")?.count ?? 0;

  return (
    <TooltipProvider>
      <main className="mx-auto max-w-7xl space-y-8 px-6 py-12">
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
            value={isLoading ? "—" : String(activeProjects)}
            detail="Saved projects with active status"
          />
          <MetricCard
            label="Measurement readings"
            value={
              isLoading ? "—" : String(data?.measurementReadings.total ?? 0)
            }
            detail={`Observed in the last ${days} days`}
          />
          <MetricCard
            label="Accepted readings"
            value={
              isLoading
                ? "—"
                : data?.measurementReadings.acceptedPercent == null
                  ? "—"
                  : `${data.measurementReadings.acceptedPercent}%`
            }
            detail="Share of readings with accepted quality status"
          />
          <MetricCard
            label="Overdue stages"
            value={
              isLoading ? "—" : String(data?.certificationStages.overdue ?? 0)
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
                isLoading ? "—" : String(data?.operational.olderOpenGaps ?? 0)
              }
              detail="Open, in-progress, or submitted requirements created over 14 days ago; SOP target is 0"
            />
            <MetricCard
              label="Certification stages aging over 14 days"
              value={
                isLoading
                  ? "—"
                  : String(data?.operational.staleCertificationStages ?? 0)
              }
              detail={`Of ${data?.operational.activeCertificationStages ?? 0} stages not accepted or rejected`}
            />
            <MetricCard
              label="A/B integrity grades before verification"
              value={
                isLoading
                  ? "—"
                  : String(data?.operational.gradeABeforeVerification ?? 0)
              }
              detail="Projects whose latest saved monthly grade is A or B and verification is not accepted"
            />
            <MetricCard
              label="Onboarding within 14 days"
              value={
                isLoading ||
                data?.operational.onboardingWithin14Days.percentage == null
                  ? "—"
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
                  ? "—"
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
                isLoading
                  ? "—"
                  : `${data?.operational.measurementFreshness.overdueDefinitions ?? 0} / ${data?.operational.measurementFreshness.configuredDefinitions ?? 0}`
              }
              detail={`${data?.operational.measurementFreshness.activeDefinitions ?? 0} active definitions; ${data?.operational.measurementFreshness.deviceDefinitions ?? 0} device source, ${data?.operational.measurementFreshness.fileImportDefinitions ?? 0} file import`}
              help="Overdue means the latest observation (or definition creation when no observation exists) is older than the configured expected interval. Device source counts do not mean a device is online."
            />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <AnalyticsPanel title="Methodology assignments">
              {!data?.operational.methodologyAssignments.length ? (
                <p className="py-8 text-sm text-slate-500">
                  No project methodology assignment statuses are recorded.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.operational.methodologyAssignments.map((row) => (
                    <li
                      key={row.status}
                      className="flex justify-between py-3 text-sm"
                    >
                      <span className="capitalize text-slate-700">
                        {formatLabel(row.status)}
                      </span>
                      <span className="tabular-nums text-slate-900">
                        {row.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </AnalyticsPanel>
            <AnalyticsPanel title="Methodology catalog review">
              {!data?.operational.methodologyCatalog.length ? (
                <p className="py-8 text-sm text-slate-500">
                  No methodology catalog records are available.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.operational.methodologyCatalog.map((row) => (
                    <li
                      key={row.status}
                      className="flex justify-between py-3 text-sm"
                    >
                      <span className="capitalize text-slate-700">
                        {formatLabel(row.status)}
                      </span>
                      <span className="tabular-nums text-slate-900">
                        {row.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </AnalyticsPanel>
            <AnalyticsPanel title="Facility records by type">
              {!data?.operational.facilitiesByType.length ? (
                <p className="py-8 text-sm text-slate-500">
                  No facility/site records are available.
                </p>
              ) : (
                <>
                  <ul className="divide-y divide-slate-100">
                    {data.operational.facilitiesByType.map((row) => (
                      <li
                        key={row.siteType}
                        className="flex justify-between py-3 text-sm"
                      >
                        <span className="capitalize text-slate-700">
                          {formatLabel(row.siteType)}
                        </span>
                        <span className="tabular-nums text-slate-900">
                          {row.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-slate-500">
                    These are registered site records; the database does not
                    store facility operating status.
                  </p>
                </>
              )}
            </AnalyticsPanel>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <AnalyticsPanel title="Measurement activity">
            {!data?.measurementReadings.trend.length ? (
              <p className="py-16 text-center text-sm text-slate-500">
                No measurement readings recorded in this period.
              </p>
            ) : (
              <div
                className="flex h-56 items-end gap-1 border-b border-l border-slate-200 px-2 pt-4"
                role="img"
                aria-label={`Measurement readings over the last ${days} days`}
              >
                {data.measurementReadings.trend.map((point) => (
                  <div
                    key={point.period}
                    className="group relative flex h-full min-w-1 flex-1 items-end"
                    title={`${point.period}: ${point.count} readings`}
                  >
                    <div
                      className="w-full rounded-t-sm bg-emerald-600/80 transition-colors group-hover:bg-emerald-700"
                      style={{
                        height: `${Math.max(2, (point.count / maxTrend) * 100)}%`,
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-slate-500">
              Counted by observed date. Bars follow the selected range.
            </p>
          </AnalyticsPanel>

          <AnalyticsPanel title="Project portfolio by status">
            {!data?.projectsByStatus.length ? (
              <p className="py-16 text-center text-sm text-slate-500">
                No project records are available.
              </p>
            ) : (
              <ul className="space-y-4" aria-label="Project counts by status">
                {data.projectsByStatus.map((item) => (
                  <li key={item.status}>
                    <div className="mb-1 flex justify-between gap-4 text-sm">
                      <span className="capitalize text-slate-700">
                        {formatLabel(item.status)}
                      </span>
                      <span className="tabular-nums text-slate-900">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100">
                      <div
                        className="h-2 bg-slate-800"
                        style={{
                          width: `${(item.count / maxProjects) * 100}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </AnalyticsPanel>

          <AnalyticsPanel title="Measurement quality">
            {!data?.measurementReadings.qualityByStatus.length ? (
              <p className="py-16 text-center text-sm text-slate-500">
                No quality-reviewed readings are available for this period.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.measurementReadings.qualityByStatus.map((item) => (
                  <li
                    key={item.status}
                    className="flex justify-between py-3 text-sm"
                  >
                    <span className="capitalize text-slate-700">
                      {formatLabel(item.status)}
                    </span>
                    <span className="tabular-nums text-slate-900">
                      {item.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </AnalyticsPanel>

          <AnalyticsPanel title="Verification results">
            {!data?.verificationResults.length ? (
              <p className="py-16 text-center text-sm text-slate-500">
                No verification results recorded in this period.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.verificationResults.map((item) => (
                  <li
                    key={item.status}
                    className="flex justify-between py-3 text-sm"
                  >
                    <span className="capitalize text-slate-700">
                      {formatLabel(item.status)}
                    </span>
                    <span className="tabular-nums text-slate-900">
                      {item.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </AnalyticsPanel>
        </div>

        <AnalyticsPanel title="Monthly active users by role">
          {!data?.activeUsersByRoleMonth.length ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No active session records are available for the last six months.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3 pr-4 font-semibold">Month</th>
                    <th className="py-3 pr-4 font-semibold">Role</th>
                    <th className="py-3 text-right font-semibold">
                      Active accounts
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.activeUsersByRoleMonth.map((item) => (
                    <tr key={`${item.month}-${item.role}`}>
                      <td className="py-3 pr-4 tabular-nums text-slate-700">
                        {item.month}
                      </td>
                      <td className="py-3 pr-4 capitalize text-slate-700">
                        {formatLabel(item.role)}
                      </td>
                      <td className="py-3 text-right tabular-nums text-slate-900">
                        {item.activeUsers}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
