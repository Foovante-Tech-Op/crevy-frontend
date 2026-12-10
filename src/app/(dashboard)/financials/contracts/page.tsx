"use client";

import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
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
  type ContractRecord,
  FinancialsService,
} from "@/lib/services/financials-service";
import { cn } from "@/lib/utils";

const columnHelper = createDataTableColumnHelper<ContractRecord>();
const columns = [
  columnHelper.accessor("contractRef", { header: "Reference ID" }),
  columnHelper.accessor("contractType", {
    header: "Agreement Type",
    cell: ({ getValue }) => getValue().replaceAll("_", " "),
  }),
  columnHelper.display({
    id: "counterparty",
    header: "Counterparty",
    cell: ({ row }) => (
      <div>
        <div className="text-sm text-slate-900">{row.original.partnerName}</div>
        <div className="mt-1 text-[10px] uppercase tracking-widest text-slate-400">
          {row.original.projectCode} · {row.original.projectName}
        </div>
      </div>
    ),
  }),
  columnHelper.accessor("methodology", {
    header: "Methodology",
    cell: ({ getValue }) => getValue() ?? "",
  }),
  columnHelper.accessor("startDate", {
    header: "Start Date",
    cell: ({ getValue }) => displayDate(getValue()),
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => {
      const status = getValue();
      return (
        <span
          className={cn(
            "border px-2 py-1 text-[9px] font-bold uppercase tracking-widest",
            status === "active"
              ? "border-brand-200 bg-brand-50 text-brand-700"
              : status === "completed"
                ? "border-slate-300 bg-slate-100 text-slate-700"
                : status === "terminated"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-amber-200 bg-amber-50 text-amber-700",
          )}
        >
          {status.replaceAll("_", " ")}
        </span>
      );
    },
  }),
  columnHelper.accessor("committedCredits", {
    header: "Committed Credits (tCO₂e)",
    cell: ({ getValue }) => (
      <div className="text-right font-mono text-sm font-bold text-slate-900">
        {getValue() == null
          ? ""
          : Number(getValue()).toLocaleString(undefined, {
              maximumFractionDigits: 2,
            })}
      </div>
    ),
  }),
];

function number(value: number | string | undefined) {
  return value == null
    ? ""
    : Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function displayDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function ContractsPage() {
  const contractsQuery = useQuery({
    queryKey: ["financials", "contracts", 100],
    queryFn: () => FinancialsService.getContracts({ limit: 100 }),
    staleTime: 60_000,
  });
  const summaryQuery = useQuery({
    queryKey: ["financials", "contracts", "summary"],
    queryFn: FinancialsService.getContractsSummary,
    staleTime: 60_000,
  });
  const contracts = contractsQuery.data ?? [];
  const summary = summaryQuery.data;
  const chartData = (summary?.volumeByType ?? []).map((item) => ({
    type: item.type.replaceAll("_", " "),
    volume: item.volume,
  }));

  return (
    <div className="animate-in fade-in duration-700 pb-24">
      <div className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <p className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900">
            <ShieldCheck size={14} className="text-brand-700" /> Legal Artifact
            Registry
          </p>
          <h1 className="mb-4 text-4xl leading-none tracking-tight text-slate-900 md:text-5xl">
            Contract <span className="italic text-slate-500">Management.</span>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
            Agreements and committed credits recorded in Crevy.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
        {(contractsQuery.isError || summaryQuery.isError) && (
          <div
            role="alert"
            className="mb-8 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            Contract data could not be loaded. Refresh the page to try again.
          </div>
        )}

        <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="flex flex-col justify-center border border-slate-800 bg-slate-900 p-8 text-white lg:col-span-1">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-400">
              Active commitments
            </p>
            <h2 className="mb-2 font-mono text-5xl font-bold tracking-tight">
              {summaryQuery.isLoading ? "" : number(summary?.committedCredits)}
              <span className="ml-2 font-sans text-lg font-normal text-slate-400">
                tCO₂e
              </span>
            </h2>
            <p className="mt-4 border-t border-slate-800 pt-4 font-mono text-xs text-slate-400">
              {summaryQuery.isLoading
                ? ""
                : `${summary?.activeCount ?? 0} active agreements`}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-8 lg:col-span-2">
            <h3 className="mb-6 text-[10px] font-bold uppercase tracking-widest text-slate-900">
              Active committed credits by agreement type
            </h3>
            <div className="h-[180px] w-full">
              {chartData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  {summaryQuery.isLoading
                    ? ""
                    : "No active commitments recorded."}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis type="number" hide />
                    <YAxis
                      dataKey="type"
                      type="category"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fontSize: 10,
                        fontFamily: "monospace",
                        fill: "#64748b",
                      }}
                      width={120}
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
                      dataKey="volume"
                      name="Committed credits (tCO₂e)"
                      fill="#0f172a"
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-hidden border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900">
              Contract records
            </h3>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
              Latest 100 records
            </span>
          </div>
          <DataTable
            columns={columns}
            data={contracts}
            loading={contractsQuery.isLoading}
            searchKey="contractRef"
            searchPlaceholder="Search reference ID"
            pageSize={10}
            showViewOptions={false}
            density="relaxed"
            getRowId={(contract) => contract.id}
            emptyMessage="No contracts recorded."
            className="gap-0 [&_[data-slot=table]]:min-w-[900px]"
          />
        </div>
      </div>
    </div>
  );
}
