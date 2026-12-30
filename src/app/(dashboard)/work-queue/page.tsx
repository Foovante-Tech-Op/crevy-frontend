"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  createDataTableColumnHelper,
  DataTable,
} from "@/components/ui/data-table";
import { ProjectService } from "@/lib/services/project-service";

type WorkQueueRow = {
  id: string;
  title: string;
  project: string;
  status: string;
  dueAt: string | null;
  lastObservedAt: string | null;
  href: string | null;
};

type QueueSection = {
  key: string;
  title: string;
  rows: WorkQueueRow[];
};

const columnHelper = createDataTableColumnHelper<WorkQueueRow>();

function getRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function getText(...values: unknown[]) {
  return (
    values.find((value): value is string => typeof value === "string") ?? ""
  );
}

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

function formatDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function getRows(value: unknown, sectionKey: string): WorkQueueRow[] {
  if (!Array.isArray(value)) return [];

  return value.map((entry, index) => {
    const item = getRecord(entry);
    const project = getRecord(item.project);
    const projectName = getText(project.name, item.projectName);
    const projectCode = getText(project.code, item.projectCode);
    const projectId = getText(project.id, item.projectId);
    const title = getText(
      item.title,
      item.name,
      item.fileName,
      item.originalName,
      item.stageKey && formatLabel(String(item.stageKey)),
      item.definition && getRecord(item.definition).name,
      projectName,
    );
    const status = getText(item.status, item.reviewStatus);
    const dueAt = getText(item.dueAt, item.dueDate) || null;
    const lastObservedAt = getText(item.lastObservedAt) || null;
    const isDocumentQueue = sectionKey === "documentsForReview";
    const isMeasurementQueue =
      sectionKey.toLowerCase().includes("measurement") ||
      sectionKey === "dueMeasurements";

    return {
      id: getText(item.id) || `${sectionKey}-${index}`,
      title,
      project: [projectCode, projectName].filter(Boolean).join(" · "),
      status,
      dueAt,
      lastObservedAt,
      href: projectId
        ? isDocumentQueue
          ? `/projects/${projectId}/evidence`
          : isMeasurementQueue
            ? `/data-collection?projectId=${projectId}`
            : `/projects/${projectId}/readiness`
        : null,
    };
  });
}

const columns = [
  columnHelper.accessor("title", {
    header: "Work item",
    cell: ({ getValue }) => getValue(),
  }),
  columnHelper.accessor("project", { header: "Project" }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) =>
      getValue() ? (
        <Badge variant="outline">{formatLabel(getValue())}</Badge>
      ) : (
        ""
      ),
  }),
  columnHelper.accessor("dueAt", {
    header: "Due",
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  columnHelper.accessor("lastObservedAt", {
    header: "Last reading",
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  columnHelper.display({
    id: "action",
    header: "",
    cell: ({ row }) =>
      row.original.href ? (
        <Button asChild size="sm" variant="outline">
          <Link href={row.original.href}>Open</Link>
        </Button>
      ) : null,
  }),
];

export default function WorkQueuePage() {
  const queueQuery = useQuery({
    queryKey: ["my-work-queue"],
    queryFn: ProjectService.getMyWorkQueue,
  });
  const queue = getRecord(queueQuery.data?.data);
  const sections: QueueSection[] = [
    { key: "assignedRequirements", title: "Assigned requirements" },
    { key: "assignedStages", title: "Certification stages assigned to you" },
    { key: "dueMeasurements", title: "Monitoring readings overdue" },
    { key: "submittedStagesForReview", title: "Stages submitted for review" },
    { key: "documentsForReview", title: "Evidence awaiting review" },
    {
      key: "submittedMeasurementsForReview",
      title: "Measurement submissions for review",
    },
    { key: "returnedMeasurements", title: "Returned measurements to complete" },
  ].map((section) => ({
    ...section,
    rows: getRows(queue[section.key], section.key),
  }));

  return (
    <main
      aria-busy={queueQuery.isLoading}
      className="mx-auto flex max-w-page flex-col gap-6 px-6 py-10"
    >
      <header>
        <h1 className="text-2xl font-bold tracking-tight">My work queue</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Assigned work and submitted records from projects you can access.
        </p>
      </header>
      {queueQuery.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Your work queue could not be loaded.
        </p>
      ) : null}
      {queueQuery.isLoading ? (
        <span className="sr-only" role="status">
          Loading assigned work.
        </span>
      ) : null}
      {!queueQuery.isLoading && !queueQuery.isError
        ? sections.map((section) => (
            <Card key={section.key}>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>{section.title}</CardTitle>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {section.rows.length}
                  </span>
                </div>
                <CardDescription>
                  Results are limited by your assignments and project access.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={columns}
                  data={section.rows}
                  getRowId={(row) => row.id}
                  searchKey="project"
                  searchPlaceholder="Filter projects"
                  pageSize={8}
                  pageSizeOptions={[8, 16, 32]}
                  density="compact"
                  emptyMessage={
                    <BlankMetricHint
                      label={`Why ${section.title.toLowerCase()} is blank`}
                      message="There are no records in this queue for the projects currently available to your account."
                    />
                  }
                />
              </CardContent>
            </Card>
          ))
        : null}
    </main>
  );
}
