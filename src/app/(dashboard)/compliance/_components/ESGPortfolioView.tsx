"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Download, FileText, ShieldCheck, TrendingDown } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart as RePieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";
import {
  createDataTableColumnHelper,
  DataTable,
} from "@/components/ui/data-table";
import {
  Tooltip as ShadcnTooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DashboardService } from "@/lib/services/dashboard-service";
import {
  type ESGReportRecord,
  ReportService,
  type RetirementCertificateRecord,
} from "@/lib/services/report-service";
import { cn } from "@/lib/utils";

// ─── Design Philosophy: Institutional Accountability ───────────────────────
// We use a stark, high-contrast palette. Spacing is architectural.
// Typography relies on font-sans for narrative and font-mono for data.

const ALLOCATION_COLORS = ["#0f172a", "#059669", "#64748b", "#cbd5e1"];

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function quantity(value: string | null | undefined) {
  return value == null
    ? ""
    : Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function downloadCell(downloadUrl: string | null, label: string) {
  return downloadUrl ? (
    <a
      href={downloadUrl}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 border border-slate-200 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-900 transition-colors hover:border-slate-900 hover:bg-slate-900 hover:text-white"
    >
      <Download size={14} /> {label}
    </a>
  ) : (
    <ShadcnTooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-disabled="true"
          aria-label="Report file unavailable"
          className="inline-flex cursor-not-allowed items-center gap-2 border border-slate-200 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400"
        >
          <Download size={14} /> {label}
        </button>
      </TooltipTrigger>
      <TooltipContent>There is no stored file for this record.</TooltipContent>
    </ShadcnTooltip>
  );
}

const esgHistoryColumnHelper = createDataTableColumnHelper<ESGReportRecord>();
const esgHistoryColumns = [
  esgHistoryColumnHelper.accessor("id", {
    header: "Protocol Reference",
    cell: ({ row }) => (
      <div>
        <div className="font-mono text-sm font-bold text-slate-900">
          ESG-{row.original.id.slice(0, 8).toUpperCase()}
        </div>
        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
          {row.original.reportType.replaceAll("_", " ")} ·{" "}
          {dateLabel(row.original.createdAt)}
        </div>
      </div>
    ),
  }),
  esgHistoryColumnHelper.display({
    id: "period",
    header: "Reporting Window",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-1">
        {dateLabel(row.original.reportingPeriodStart)} —{" "}
        {dateLabel(row.original.reportingPeriodEnd)}
      </span>
    ),
  }),
  esgHistoryColumnHelper.accessor("totalTco2e", {
    header: "Impact Claim",
    cell: ({ getValue }) => (
      <span className="font-mono text-lg font-bold text-brand-800">
        {quantity(getValue())}{" "}
        <span className="text-xs text-slate-500 font-normal">tCO₂e</span>
      </span>
    ),
  }),
  esgHistoryColumnHelper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => (
      <span className="border border-slate-200 bg-slate-50 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-slate-700">
        {getValue()}
      </span>
    ),
  }),
  esgHistoryColumnHelper.display({
    id: "artifact",
    header: "Artifact",
    cell: ({ row }) => downloadCell(row.original.downloadUrl, "PDF"),
  }),
];

const certificateColumnHelper =
  createDataTableColumnHelper<RetirementCertificateRecord>();
const certificateColumns = [
  certificateColumnHelper.accessor("id", {
    header: "Certificate",
    cell: ({ getValue }) => `RET-${getValue().slice(0, 8).toUpperCase()}`,
  }),
  certificateColumnHelper.display({
    id: "project",
    header: "Project",
    cell: ({ row }) => (
      <div>
        <div className="text-sm text-slate-900">{row.original.projectName}</div>
        <div className="mt-1 font-mono text-[10px] text-slate-400">
          {row.original.projectCode}
        </div>
      </div>
    ),
  }),
  certificateColumnHelper.accessor("creditId", {
    header: "Credit Reference",
    cell: ({ getValue }) => getValue().slice(0, 12).toUpperCase(),
  }),
  certificateColumnHelper.accessor("tco2eAmount", {
    header: "Retired Amount",
    cell: ({ getValue }) => `${quantity(getValue())} tCO₂e`,
  }),
  certificateColumnHelper.accessor("generatedAt", {
    header: "Generated",
    cell: ({ getValue }) => dateLabel(getValue()),
  }),
  certificateColumnHelper.display({
    id: "artifact",
    header: "Certificate File",
    cell: ({ row }) => downloadCell(row.original.downloadUrl, "PDF"),
  }),
];

export default function ESGPortfolioView() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "history" | "certificates"
  >("overview");
  const dashboardQuery = useQuery({
    queryKey: ["dashboard", "organization"],
    queryFn: DashboardService.getOrganizationDashboard,
    staleTime: 120_000,
  });
  const reportHistoryQuery = useQuery({
    queryKey: ["reports", "esg-history", 100],
    queryFn: () => ReportService.getESGHistory({ limit: 100 }),
    staleTime: 60_000,
  });
  const certificatesQuery = useQuery({
    queryKey: ["reports", "retirement-certificates", 100],
    queryFn: () => ReportService.getRetirementCertificates({ limit: 100 }),
    staleTime: 60_000,
  });
  const dashboard = dashboardQuery.data;
  const reportHistory = reportHistoryQuery.data ?? [];
  const certificates = certificatesQuery.data ?? [];

  // These charts remain empty until approved emissions and allocation
  // measurements are available from persisted sources.
  const netZeroData: { period: string; emissions: number; offsets: number }[] =
    [];

  const allocationData: { name: string; value: number }[] = [];

  return (
    <div className="animate-in fade-in duration-700">
      {/* ── Editorial Header ── */}
      <div className="bg-white border-b border-slate-200 py-12">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-3 mb-6">
                <div className="w-8 h-[1px] bg-slate-900"></div>
                <span className="text-slate-900 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                  <ShieldCheck size={14} className="text-brand-700" />
                  Corporate Compliance Protocol
                </span>
                <div className="w-8 h-[1px] bg-slate-900"></div>
              </div>

              <h1 className="text-5xl md:text-7xl font-sans text-slate-900 tracking-tight leading-[1.05] mb-6">
                ESG Impact{" "}
                <span className="italic text-slate-500">Registry.</span>
              </h1>

              <p className="text-slate-500 text-lg font-light leading-relaxed max-w-2xl">
                Saved credit retirements, ESG reports, and retirement
                certificates for your organization. Emissions and allocation
                trends appear when approved source measurements are recorded.
              </p>
            </div>

            <ShadcnTooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-disabled="true"
                  className="flex shrink-0 cursor-not-allowed items-center gap-3 bg-slate-900 px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white opacity-50"
                >
                  <FileText className="h-4 w-4" />
                  Generate Compliance Artifact
                </button>
              </TooltipTrigger>
              <TooltipContent>
                Report creation needs a selected period and approved source
                data.
              </TooltipContent>
            </ShadcnTooltip>
          </div>
        </div>
      </div>

      {/* ── Architectural Navigation ── */}
      <div className="border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 flex overflow-x-auto custom-scrollbar">
          {[
            { id: "overview", label: "Net Zero Dashboard" },
            { id: "history", label: "Reporting Archives" },
            { id: "certificates", label: "Retirement Certificates" },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() =>
                setActiveTab(tab.id as "overview" | "history" | "certificates")
              }
              className={cn(
                "px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors whitespace-nowrap border-b-2",
                activeTab === tab.id
                  ? "border-slate-900 text-slate-900 bg-white"
                  : "border-transparent text-slate-400 hover:text-slate-900 hover:bg-white/50",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12 pb-24">
        {(dashboardQuery.isError ||
          reportHistoryQuery.isError ||
          certificatesQuery.isError) && (
          <div
            role="alert"
            className="mb-8 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            Some ESG records could not be loaded. Refresh the page to try again.
          </div>
        )}
        <AnimatePresence mode="wait">
          {/* ── TAB: OVERVIEW ── */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12"
            >
              {/* Left Column: Trajectory & Stats */}
              <div className="lg:col-span-8 space-y-8">
                {/* Metric Blocks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200 border border-slate-200">
                  <div className="bg-white p-8 md:p-10 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">
                        Total Credit Retirements
                      </p>
                      <h2 className="text-5xl font-mono text-slate-900 font-bold tracking-tight">
                        {dashboardQuery.isLoading
                          ? ""
                          : quantity(dashboard?.creditHoldings?.totalRetired)}
                        <span className="text-xl text-slate-400 ml-2 font-sans font-normal">
                          tCO₂e
                        </span>
                      </h2>
                    </div>
                    <div className="mt-8 flex items-center gap-2">
                      <span className="bg-brand-50 text-brand-700 text-[10px] font-bold uppercase tracking-widest px-3 py-1 border border-brand-200">
                        {dashboardQuery.isLoading
                          ? ""
                          : dashboard?.esgMetrics?.status
                            ? `Latest report: ${dashboard.esgMetrics.status}`
                            : "No ESG report records"}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-8 md:p-10 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">
                        Remaining to Target
                      </p>
                      <h2 className="text-5xl font-mono text-slate-900 font-bold tracking-tight">
                        {dashboardQuery.isLoading
                          ? ""
                          : quantity(
                              dashboard?.scope3Liability?.remaining == null
                                ? null
                                : String(dashboard.scope3Liability.remaining),
                            )}
                        <span className="text-xl text-slate-400 ml-2 font-sans font-normal">
                          tCO₂e
                        </span>
                      </h2>
                    </div>
                    <div className="mt-8 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      <TrendingDown size={14} />
                      {dashboardQuery.isLoading
                        ? ""
                        : dashboard?.netZero?.goal == null
                          ? "Set a target to calculate remaining credits"
                          : `${dashboard.netZero.percentage ?? 0}% of target covered`}
                    </div>
                  </div>
                </div>

                {/* Net Zero Trajectory Chart */}
                <div className="bg-white border border-slate-200 p-8 md:p-10">
                  <div className="flex justify-between items-end mb-10 border-b border-slate-100 pb-6">
                    <div>
                      <h3 className="text-2xl font-sans text-slate-900">
                        Emissions vs. Offsets
                      </h3>
                      <p className="text-slate-500 text-sm mt-1">
                        Emissions and retirement measurements recorded for the
                        organization.
                      </p>
                    </div>
                    <div className="hidden md:flex gap-4 text-[10px] font-bold uppercase tracking-widest">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <div className="w-3 h-3 bg-slate-200"></div> Gross
                        Emissions
                      </span>
                      <span className="flex items-center gap-1.5 text-brand-700">
                        <div className="w-3 h-1 bg-brand-600"></div> Verified
                        Removals
                      </span>
                    </div>
                  </div>

                  <div className="h-[340px] w-full">
                    {netZeroData.length === 0 ? (
                      <div className="flex h-full w-full items-start justify-end">
                        <BlankMetricHint
                          label="Why emissions and offsets are blank"
                          message="No approved, period-aligned emissions and verified-removal series is available from the current organization data. The chart will populate when those measurements are recorded."
                        />
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                          data={netZeroData}
                          margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#e2e8f0"
                          />
                          <XAxis
                            dataKey="period"
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fontSize: 10,
                              fontFamily: "monospace",
                              fill: "#64748b",
                            }}
                            dy={10}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fontSize: 10,
                              fontFamily: "monospace",
                              fill: "#64748b",
                            }}
                          />
                          <Tooltip
                            cursor={{ fill: "#f8fafc" }}
                            contentStyle={{
                              borderRadius: "0",
                              border: "1px solid #cbd5e1",
                              boxShadow: "none",
                              fontFamily: "monospace",
                              fontSize: "11px",
                            }}
                          />
                          <Bar
                            dataKey="emissions"
                            name="Gross Emissions"
                            fill="#e2e8f0"
                            barSize={40}
                          />
                          <Line
                            type="monotone"
                            dataKey="offsets"
                            name="Verified Removals"
                            stroke="#059669"
                            strokeWidth={3}
                            dot={{ r: 4, strokeWidth: 2 }}
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Allocation & Demographics */}
              <div className="lg:col-span-4 space-y-8">
                <div className="bg-slate-50 border border-slate-200 p-8 md:p-10 h-full flex flex-col">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900 border-b border-slate-200 pb-4 mb-8">
                    Asset Diversification
                  </h3>

                  <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="h-[240px] w-full">
                      {allocationData.length === 0 ? (
                        <div className="flex h-full w-full items-start justify-end">
                          <BlankMetricHint
                            label="Why portfolio allocation is blank"
                            message="The current organization API does not return a persisted portfolio allocation breakdown. The chart will populate when that data is available."
                          />
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <RePieChart>
                            <Pie
                              data={allocationData}
                              cx="50%"
                              cy="50%"
                              innerRadius={70}
                              outerRadius={95}
                              paddingAngle={2}
                              dataKey="value"
                              stroke="none"
                            >
                              {allocationData.map((_entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={
                                    ALLOCATION_COLORS[
                                      index % ALLOCATION_COLORS.length
                                    ]
                                  }
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                borderRadius: "0",
                                border: "1px solid #cbd5e1",
                                fontFamily: "monospace",
                                fontSize: "11px",
                              }}
                              itemStyle={{ color: "#0f172a" }}
                            />
                          </RePieChart>
                        </ResponsiveContainer>
                      )}
                    </div>

                    <div className="w-full mt-8 border-t border-slate-200 pt-6">
                      {allocationData.map((item, i) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between py-2.5"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-2 h-2"
                              style={{
                                backgroundColor:
                                  ALLOCATION_COLORS[
                                    i % ALLOCATION_COLORS.length
                                  ],
                              }}
                            />
                            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                              {item.name}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-slate-900">
                            {item.value}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── TAB: HISTORY ── */}
          {activeTab === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <DataTable
                columns={esgHistoryColumns}
                data={reportHistory}
                loading={reportHistoryQuery.isLoading}
                pageSize={10}
                showViewOptions={false}
                density="relaxed"
                getRowId={(row) => row.id}
                emptyMessage="No ESG report history recorded."
                className="gap-0 border border-slate-200 bg-white overflow-x-auto [&_[data-slot=table]]:min-w-[800px]"
              />
              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-6">
                <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <ShieldCheck size={14} className="text-brand-600" /> Reports
                  saved to the organization record
                </p>
              </div>
            </motion.div>
          )}

          {/* ── TAB: RETIREMENT CERTIFICATES ── */}
          {activeTab === "certificates" && (
            <motion.div
              key="certificates"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="overflow-hidden border border-slate-200 bg-white"
            >
              <div className="border-b border-slate-200 bg-slate-50 p-6">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900">
                  Retirement certificate records
                </h3>
              </div>
              <DataTable
                columns={certificateColumns}
                data={certificates}
                loading={certificatesQuery.isLoading}
                searchKey="id"
                searchPlaceholder="Search certificate ID"
                pageSize={10}
                showViewOptions={false}
                density="relaxed"
                getRowId={(row) => row.id}
                emptyMessage="No retirement certificates recorded."
                className="gap-0 overflow-x-auto [&_[data-slot=table]]:min-w-[900px]"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
