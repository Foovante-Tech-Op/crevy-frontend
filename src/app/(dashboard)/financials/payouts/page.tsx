"use client";

import { useQuery } from "@tanstack/react-query";
import { Landmark } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  createDataTableColumnHelper,
  DataTable,
} from "@/components/ui/data-table";
import {
  FinancialsService,
  type PayoutRecord,
} from "@/lib/services/financials-service";
import { cn } from "@/lib/utils";

const columnHelper = createDataTableColumnHelper<PayoutRecord>();
const columns = [
  columnHelper.accessor("paymentRef", { header: "Reference ID" }),
  columnHelper.display({
    id: "beneficiary",
    header: "Beneficiary",
    cell: ({ row }) => (
      <div>
        <div className="text-sm text-slate-900">
          {row.original.projectDeveloperName}
        </div>
        <div className="mt-1 text-[10px] uppercase tracking-widest text-slate-400">
          {row.original.projectCode} · {row.original.projectName}
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("payoutMethod", {
    header: "Method",
    cell: ({ getValue }) => getValue().replaceAll("_", " "),
  }),
  columnHelper.accessor("payoutStatus", {
    header: "Status",
    cell: ({ getValue }) => {
      const status = getValue();
      return (
        <span
          className={cn(
            "border px-2 py-1 text-[9px] font-bold uppercase tracking-widest",
            status === "completed"
              ? "border-brand-200 bg-brand-50 text-brand-700"
              : status === "failed"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-amber-200 bg-amber-50 text-amber-700",
          )}
        >
          {status}
        </span>
      );
    },
  }),
  columnHelper.accessor("payoutDate", {
    header: "Date",
    cell: ({ getValue }) =>
      new Date(`${getValue()}T00:00:00Z`).toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
  }),
  columnHelper.accessor("payoutAmount", {
    header: "Amount",
    cell: ({ row }) => (
      <div className="text-right font-mono text-sm font-bold text-slate-900">
        {row.original.currencyCode}{" "}
        {Number(row.original.payoutAmount).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </div>
    ),
  }),
];

export default function PayoutsPage() {
  const payoutsQuery = useQuery({
    queryKey: ["financials", "payouts", 100],
    queryFn: () => FinancialsService.getPayouts({ limit: 100 }),
    staleTime: 60_000,
  });
  const summaryQuery = useQuery({
    queryKey: ["financials", "payouts", "summary"],
    queryFn: FinancialsService.getPayoutsSummary,
    staleTime: 60_000,
  });
  const payouts = payoutsQuery.data ?? [];
  const totalsByCurrency = summaryQuery.data?.totalsByCurrency ?? [];
  const months = new Map<
    string,
    { month: string; completed: number; pending: number; failed: number }
  >();
  for (const row of summaryQuery.data?.monthlyCounts ?? []) {
    const item = months.get(row.month) ?? {
      month: new Date(`${row.month}-01T00:00:00Z`)
        .toLocaleDateString(undefined, { month: "short", timeZone: "UTC" })
        .toUpperCase(),
      completed: 0,
      pending: 0,
      failed: 0,
    };
    item[row.status] = row.count;
    months.set(row.month, item);
  }
  const chartData = [...months.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value);
  const currentYear = summaryQuery.data?.year ?? new Date().getFullYear();

  return (
    <div className="animate-in fade-in duration-700 pb-24">
      <div className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-6 lg:flex-row lg:items-end lg:justify-between lg:px-10">
          <div className="max-w-2xl">
            <p className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900">
              <Landmark size={14} className="text-brand-700" /> Disbursement
              Ledger
            </p>
            <h1 className="mb-4 text-4xl leading-none tracking-tight text-slate-900 md:text-5xl">
              Payout <span className="italic text-slate-500">History.</span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-500">
              Payouts recorded for project developers, with each amount shown in
              its original currency.
            </p>
          </div>

          <div className="min-w-[260px] shrink-0 border border-slate-800 bg-slate-900 p-6 text-white">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-400">
              Completed payouts · {currentYear}
            </p>
            {summaryQuery.isLoading ? null : totalsByCurrency.length === 0 ? (
              <p className="text-sm text-slate-400">
                No completed payouts recorded.
              </p>
            ) : (
              <ul className="space-y-2">
                {totalsByCurrency.map((total) => (
                  <li
                    key={total.code}
                    className="flex justify-between gap-6 font-mono text-sm"
                  >
                    <span className="text-slate-400">{total.code}</span>
                    <span className="font-bold">
                      {Number(total.amount).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
        {(payoutsQuery.isError || summaryQuery.isError) && (
          <div
            role="alert"
            className="mb-8 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            Payout data could not be loaded. Refresh the page to try again.
          </div>
        )}

        <div className="mb-12 border border-slate-200 bg-white p-8 md:p-10">
          <div className="mb-8 flex items-end justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-900">
                Payout records by month
              </h3>
              <p className="mt-2 text-xs text-slate-500">
                Record counts by payout status for {currentYear}.
              </p>
            </div>
            <div className="hidden gap-4 text-[10px] font-bold uppercase tracking-widest md:flex">
              <span className="text-brand-700">Completed</span>
              <span className="text-amber-600">Pending</span>
              <span className="text-red-600">Failed</span>
            </div>
          </div>
          <div className="h-[280px] w-full">
            {summaryQuery.isLoading ? null : chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No payouts recorded this year.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 0, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    dataKey="month"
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
                    allowDecimals={false}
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
                      borderRadius: 0,
                      border: "1px solid #cbd5e1",
                      fontFamily: "monospace",
                      fontSize: 11,
                    }}
                  />
                  <Bar
                    dataKey="completed"
                    stackId="payouts"
                    name="Completed"
                    fill="#059669"
                    barSize={32}
                  />
                  <Bar
                    dataKey="pending"
                    stackId="payouts"
                    name="Pending"
                    fill="#f59e0b"
                    barSize={32}
                  />
                  <Bar
                    dataKey="failed"
                    stackId="payouts"
                    name="Failed"
                    fill="#dc2626"
                    barSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="overflow-hidden border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50 p-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900">
              Disbursement records
            </h3>
          </div>
          <DataTable
            columns={columns}
            data={payouts}
            loading={payoutsQuery.isLoading}
            searchKey="paymentRef"
            searchPlaceholder="Search reference ID"
            pageSize={10}
            showViewOptions={false}
            density="relaxed"
            getRowId={(payout) => payout.id}
            emptyMessage="No payouts recorded."
            className="gap-0 [&_[data-slot=table]]:min-w-[900px]"
          />
        </div>
      </div>
    </div>
  );
}
