"use client";

import type { RowData } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import {
  createDataTableColumnHelper,
  DataTable as DashboardDataTable,
} from "@/components/ui/data-table";
import { cn } from "@/lib/utils";

export interface Column<T> {
  header: string;
  className?: string;
  align?: "left" | "right" | "center";
  render: (item: T, index: number) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  loadingMessage?: string;
  emptyMessage?: string;
  // Pagination State
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  // Optional row interaction
  onRowClick?: (item: T, index: number) => void;
  getRowKey?: (item: T, index: number) => string | number;
}

export function DataTable<T extends RowData>({
  columns,
  data,
  isLoading,
  loadingMessage = "Loading directory records...",
  emptyMessage = "No records matched your search parameters.",
  currentPage,
  totalPages,
  onPageChange,
  onRowClick,
  getRowKey,
}: DataTableProps<T>) {
  const columnHelper = React.useMemo(
    () => createDataTableColumnHelper<T>(),
    [],
  );
  const tableColumns = React.useMemo(
    () =>
      columns.map((column, index) =>
        columnHelper.display({
          id: `column-${index}`,
          header: () => (
            <span
              className={cn(
                column.align === "right" && "block text-right",
                column.align === "center" && "block text-center",
                column.className,
              )}
            >
              {column.header}
            </span>
          ),
          cell: ({ row }) => (
            <div
              className={cn(
                column.align === "right" && "text-right",
                column.align === "center" && "text-center",
              )}
            >
              {column.render(row.original, row.index)}
            </div>
          ),
        }),
      ),
    [columns, columnHelper],
  );

  return (
    <div className="bg-white border border-slate-200 rounded-none overflow-hidden flex flex-col">
      {isLoading ? (
        <span role="status" className="sr-only">
          {loadingMessage}
        </span>
      ) : null}
      <DashboardDataTable
        columns={tableColumns}
        data={data}
        pageSize={0}
        showViewOptions={false}
        showPagination={false}
        loading={isLoading}
        emptyMessage={emptyMessage}
        getRowId={
          getRowKey
            ? (item, index) => String(getRowKey(item, index))
            : undefined
        }
        onRowClick={
          onRowClick ? (row) => onRowClick(row.original, row.index) : undefined
        }
        className="gap-0"
      />

      {/* ── Institutional Pagination Panel ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 bg-background">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
            Page{" "}
            <span className="text-slate-900 tabular-nums">{currentPage}</span>{" "}
            of <span className="text-slate-900 tabular-nums">{totalPages}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1 || isLoading}
              onClick={() => onPageChange(currentPage - 1)}
              className="p-2 border border-slate-200 rounded-none text-slate-600 bg-white hover:border-slate-900 hover:text-foreground disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages || isLoading}
              onClick={() => onPageChange(currentPage + 1)}
              className="p-2 border border-slate-200 rounded-none text-slate-600 bg-white hover:border-slate-900 hover:text-foreground disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
