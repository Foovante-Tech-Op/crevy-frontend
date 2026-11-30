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

type WorkItem = {
  id: string;
  title?: string;
  stageKey?: string;
  status?: string;
  dueAt?: string | null;
  lastObservedAt?: string | null;
  project?: { id: string; code?: string | null; name?: string | null };
};

export default function AgentWorkQueuePage() {
  const query = useQuery({
    queryKey: ["my-work-queue", "field-agent"],
    queryFn: ProjectService.getMyWorkQueue,
  });
  const queue = query.data?.data;
  const sections: [string, WorkItem[]][] = [
    ["Assigned project requirements", queue?.assignedRequirements ?? []],
    ["Certification stages assigned to you", queue?.assignedStages ?? []],
    ["Monitoring readings overdue", queue?.dueMeasurements ?? []],
    ["Returned measurement submissions", queue?.returnedMeasurements ?? []],
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">My work</h1>
        <p className="mt-2 text-sm text-slate-500">
          Assigned project work and items returned for updates.
        </p>
      </header>
      {query.isLoading ? (
        <p className="text-sm text-slate-500">Loading assigned work.</p>
      ) : null}
      {query.isError ? (
        <p role="alert" className="text-sm text-red-600">
          Your assigned work could not be loaded.
        </p>
      ) : null}
      {sections.map(([title, items]) => (
        <Card key={title} className="rounded-none">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>{title}</CardTitle>
              <span className="text-xs text-slate-500">{items.length}</span>
            </div>
            <CardDescription>
              Only work for projects assigned to you is shown.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {items.length === 0 ? (
              <p className="text-sm text-slate-500">No assigned items.</p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 p-3"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {item.title ??
                        item.stageKey?.replace(/_/g, " ") ??
                        "Measurement submission"}
                    </p>
                    <p className="text-xs capitalize text-slate-500">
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
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="rounded-none"
                    >
                      <Link href={`/agent/projects/${item.project.id}`}>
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
    </div>
  );
}
