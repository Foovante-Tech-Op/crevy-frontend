"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BarChart2, FileCheck2, Globe, Target } from "lucide-react";
import Link from "next/link";
import { DashboardService } from "@/lib/services/dashboard-service";
import { SectionLabel, StatCard } from "./Shared";

function quantity(value: string | undefined) {
  return value == null
    ? "—"
    : Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function currencyTotals(rows: { code: string; amount: string }[] | undefined) {
  if (!rows?.length) return "No purchases recorded";
  return rows
    .map(
      ({ code, amount }) =>
        `${code} ${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    )
    .join(" · ");
}

export default function OrgAdminDashboard({
  userName,
  role,
}: {
  userName: string;
  role: string;
}) {
  const isAuditor = role === "org_auditor";
  const dashboardQuery = useQuery({
    queryKey: ["dashboard", "organization"],
    queryFn: DashboardService.getOrganizationDashboard,
    staleTime: 120_000,
  });
  const dashboard = dashboardQuery.data;
  const holdings = dashboard?.creditHoldings;

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-slate-900 selection:text-white">
      <main className="mx-auto max-w-[1400px] space-y-12 px-6 py-12 lg:px-10">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col gap-7 border border-slate-200 bg-white p-8 md:flex-row md:items-end md:justify-between md:p-12"
        >
          <div className="max-w-2xl">
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              {isAuditor
                ? "Organization auditor · Read only"
                : "Buyer portfolio"}
            </p>
            <h1 className="text-4xl tracking-tight text-slate-900 md:text-5xl">
              {dashboard?.organization?.name ?? "Organization portfolio"}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              View credit purchases, retired credits, and project records held
              by your organization.
            </p>
            {dashboard?.organization && (
              <p className="mt-3 text-xs text-slate-500">
                {dashboard.organization.memberCount} organization members ·
                Signed in as {userName}
              </p>
            )}
          </div>
          {!isAuditor && (
            <Link
              href="/marketplace"
              className="inline-flex min-h-11 items-center justify-center bg-slate-900 px-6 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-900"
            >
              Browse marketplace
            </Link>
          )}
        </motion.header>

        {dashboardQuery.isLoading && (
          <p className="text-sm text-slate-500">
            Loading your organization records…
          </p>
        )}
        {dashboardQuery.isError && (
          <div
            role="alert"
            className="flex items-center justify-between border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <span>Your organization dashboard could not be loaded.</span>
            <button
              type="button"
              className="underline"
              onClick={() => void dashboardQuery.refetch()}
            >
              Try again
            </button>
          </div>
        )}
        {!dashboardQuery.isLoading &&
          !dashboardQuery.isError &&
          !dashboard?.organization && (
            <div className="border border-slate-200 bg-white p-8 text-sm text-slate-600">
              This account is not linked to an organization yet. Contact your
              organization administrator to request access.
            </div>
          )}

        {dashboard?.organization && (
          <>
            <section aria-label="Organization portfolio metrics">
              <SectionLabel label="Portfolio & compliance" />
              <div className="grid grid-cols-1 gap-px border border-slate-200 bg-slate-200 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Credits purchased"
                  value={quantity(holdings?.totalPurchased)}
                  unit="tCO₂e"
                  icon={Globe}
                  trend={`${holdings?.completedPurchases ?? 0} completed purchases`}
                />
                <StatCard
                  label="Credits retired"
                  value={quantity(holdings?.totalRetired)}
                  unit="tCO₂e"
                  icon={Target}
                  trend="Saved retirement records"
                />
                <StatCard
                  label="Projects in portfolio"
                  value={String(dashboard.portfolio.length)}
                  icon={BarChart2}
                  trend="Projects tied to completed purchases"
                />
                <StatCard
                  label="Net-zero progress"
                  value={
                    dashboard.netZero.percentage == null
                      ? "—"
                      : `${dashboard.netZero.percentage}%`
                  }
                  icon={FileCheck2}
                  trend={
                    dashboard.netZero.goal == null
                      ? "Set a target to calculate progress"
                      : `${quantity(String(dashboard.netZero.current))} of ${quantity(String(dashboard.netZero.goal))} ${dashboard.netZero.unit}`
                  }
                />
              </div>
            </section>

            <div className="grid gap-8 lg:grid-cols-2">
              <section className="border border-slate-200 bg-white p-6">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-800">
                  Portfolio projects
                </h2>
                {dashboard.portfolio.length === 0 ? (
                  <p className="mt-5 text-sm text-slate-500">
                    Completed credit purchases have not linked any projects to
                    this portfolio yet.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {dashboard.portfolio.map((project) => (
                      <li
                        key={project.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-4"
                      >
                        <div>
                          <p className="font-medium text-slate-900">
                            {project.name ?? "Project"}
                          </p>
                          <p className="mt-1 text-xs capitalize text-slate-500">
                            {[
                              project.code,
                              project.sector,
                              project.projectStatus?.replaceAll("_", " "),
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                        <Link
                          href={`/marketplace/detail?id=${project.id}`}
                          className="text-xs font-semibold text-brand-800 underline underline-offset-4"
                        >
                          View project
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-800">
                      Recent credit ledger
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Amounts remain grouped by their recorded currency.
                    </p>
                  </div>
                  <Link
                    href="/compliance/reports"
                    className="text-xs font-semibold text-brand-800 underline underline-offset-4"
                  >
                    Reports
                  </Link>
                </div>
                {dashboard.transactions.length === 0 ? (
                  <p className="mt-5 text-sm text-slate-500">
                    No credit transactions are recorded for this organization.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {dashboard.transactions.map((transaction) => (
                      <li
                        key={transaction.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm"
                      >
                        <div>
                          <p className="font-medium text-slate-900">
                            {quantity(transaction.quantity)} tCO₂e ·{" "}
                            {transaction.currency}{" "}
                            {quantity(transaction.amount)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {transaction.transactionRef} ·{" "}
                            {new Date(
                              transaction.transactionDate,
                            ).toLocaleDateString()}{" "}
                            · {transaction.status}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  Purchase value by currency:{" "}
                  {currencyTotals(holdings?.spendByCurrency)}
                </p>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
