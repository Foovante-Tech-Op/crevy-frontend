"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProjectService } from "@/lib/services/project-service";

export default function WorkQueuePage() {
  const queueQuery = useQuery({
    queryKey: ["my-work-queue"],
    queryFn: ProjectService.getMyWorkQueue,
  });
  const queue = queueQuery.data?.data;
  const sections = [
    ["Assigned requirements", queue?.assignedRequirements ?? []],
    ["Certification stages assigned to you", queue?.assignedStages ?? []],
    ["Monitoring readings overdue", queue?.dueMeasurements ?? []],
    ["Stages submitted for review", queue?.submittedStagesForReview ?? []],
    ["Evidence awaiting review", queue?.documentsForReview ?? []],
    [
      "Measurement submissions for review",
      queue?.submittedMeasurementsForReview ?? [],
    ],
    ["Returned measurements to complete", queue?.returnedMeasurements ?? []],
  ] as const;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">My work queue</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Assigned work and submitted records from projects you can access.
        </p>
      </header>
      {queueQuery.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading your queue.</p>
      ) : null}
      {queueQuery.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Your work queue could not be loaded.
        </p>
      ) : null}
      {sections.map(([title, items]) => (
        <Card key={title}>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>{title}</CardTitle>
              <span className="text-xs text-muted-foreground">
                {items.length}
              </span>
            </div>
            <CardDescription>
              Items are limited to your assigned work and project access.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No items assigned.
              </p>
            ) : (
              items.map((item: any) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
                >
                  <div>
                    <p className="font-medium">
                      {item.title ??
                        item.project?.name ??
                        item.stageKey?.replace(/_/g, " ") ??
                        "Measurement submission"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.project?.code ?? item.project?.name ?? ""}
                      {item.status
                        ? ` · ${item.status.replace(/_/g, " ")}`
                        : ""}
                      {item.dueAt
                        ? ` · Due ${new Date(item.dueAt).toLocaleDateString()}`
                        : ""}
                      {item.status === "overdue"
                        ? item.lastObservedAt
                          ? ` · Last reading ${new Date(item.lastObservedAt).toLocaleDateString()}`
                          : " · No readings recorded"
                        : ""}
                    </p>
                  </div>
                  {item.project?.id ? (
                    <Button asChild size="sm" variant="outline">
                      <Link
                        href={
                          title === "Evidence awaiting review"
                            ? `/projects/${item.project.id}/evidence`
                            : title.toLowerCase().includes("measurement") ||
                                title.toLowerCase().includes("reading")
                              ? `/data-collection?projectId=${item.project.id}`
                              : `/projects/${item.project.id}/readiness`
                        }
                      >
                        Open project
                      </Link>
                    </Button>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ))}
    </main>
  );
}
