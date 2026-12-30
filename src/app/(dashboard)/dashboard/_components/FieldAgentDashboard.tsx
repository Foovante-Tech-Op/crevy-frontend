"use client";

import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck, FileText, MapPin, Waves } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authClient } from "@/lib/auth";
import { ProjectService } from "@/lib/services/project-service";

export default function FieldAgentDashboard({
  userName,
}: {
  userName: string;
}) {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;
  const queueQuery = useQuery({
    queryKey: ["my-work-queue", userId, "field-agent"],
    queryFn: ProjectService.getMyWorkQueue,
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
  const queue = queueQuery.data?.data;
  const requirements = queue?.assignedRequirements ?? [];
  const stages = queue?.assignedStages ?? [];
  const dueMeasurements = queue?.dueMeasurements ?? [];
  const returnedMeasurements = queue?.returnedMeasurements ?? [];
  const projectIds = new Set([
    ...requirements.map((item: any) => item.projectId),
    ...stages.map((item: any) => item.projectId),
    ...dueMeasurements.map((item: any) => item.projectId),
    ...returnedMeasurements.map((item: any) => item.projectId),
  ]);

  return (
    <main className="mx-auto max-w-page space-y-8 px-6 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Field agent workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Welcome, {userName.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Current requirements, stages, and measurement work assigned to your
            account.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/work-queue">Open work queue</Link>
        </Button>
      </header>

      {queueQuery.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Assigned work could not be loaded.
        </p>
      ) : null}

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Assigned work summary"
      >
        <Summary
          label="Projects in your queue"
          value={queueQuery.isLoading ? "…" : String(projectIds.size)}
          icon={<MapPin className="h-4 w-4" />}
        />
        <Summary
          label="Open requirements"
          value={queueQuery.isLoading ? "…" : String(requirements.length)}
          icon={<FileText className="h-4 w-4" />}
        />
        <Summary
          label="Assigned stages"
          value={queueQuery.isLoading ? "…" : String(stages.length)}
          icon={<ClipboardCheck className="h-4 w-4" />}
        />
        <Summary
          label="Readings needing attention"
          value={
            queueQuery.isLoading
              ? "…"
              : String(dueMeasurements.length + returnedMeasurements.length)
          }
          icon={<Waves className="h-4 w-4" />}
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Next actions</CardTitle>
        </CardHeader>
        <CardContent>
          {queueQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading assigned work.
            </p>
          ) : projectIds.size === 0 ? (
            <p className="text-sm text-muted-foreground">
              No projects or tasks are assigned to this account yet.
            </p>
          ) : (
            <div className="space-y-3">
              {[
                ...requirements,
                ...stages,
                ...dueMeasurements,
                ...returnedMeasurements,
              ]
                .slice(0, 12)
                .map((item: any, index) => (
                  <div
                    key={`${item.projectId}-${item.id}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
                  >
                    <div>
                      <p className="font-medium">
                        {item.title ??
                          item.stageKey?.replace(/_/g, " ") ??
                          "Measurement needs attention"}
                      </p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {item.project?.code ?? item.project?.name ?? ""}
                        {item.status
                          ? ` · ${item.status.replace(/_/g, " ")}`
                          : ""}
                      </p>
                    </div>
                    {item.project?.id ? (
                      <Button asChild size="sm" variant="outline">
                        <Link
                          href={
                            item.definitionId
                              ? `/data-collection?projectId=${item.project.id}`
                              : `/projects/${item.project.id}/readiness`
                          }
                        >
                          Open project
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

function Summary({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        <span className="text-muted-foreground">{icon}</span>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}
