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
import { authClient } from "@/lib/auth";
import { ProjectService } from "@/lib/services/project-service";

type QueueItem = {
  id: string;
  title?: string;
  stageKey?: string;
  status?: string;
  dueAt?: string | null;
  project?: { id: string; code?: string | null; name?: string | null };
};

export default function ReviewerDashboard({ userName }: { userName: string }) {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;
  const query = useQuery({
    queryKey: ["my-work-queue", userId, "reviewer-dashboard"],
    queryFn: ProjectService.getMyWorkQueue,
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
  const queue = query.data?.data;
  const sections: Array<[string, QueueItem[], string]> = [
    [
      "Certification stages awaiting review",
      queue?.submittedStagesForReview ?? [],
      "stage",
    ],
    [
      "Measurement submissions awaiting review",
      queue?.submittedMeasurementsForReview ?? [],
      "measurement",
    ],
    ["Evidence awaiting review", queue?.documentsForReview ?? [], "evidence"],
    [
      "Requirements assigned to you",
      queue?.assignedRequirements ?? [],
      "stage",
    ],
  ];
  const reviewCount =
    (queue?.submittedStagesForReview?.length ?? 0) +
    (queue?.submittedMeasurementsForReview?.length ?? 0) +
    (queue?.documentsForReview?.length ?? 0);

  return (
    <main className="mx-auto max-w-page space-y-6 px-6 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Verification workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Review queue
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {userName}, review submitted evidence and certification decisions
            assigned to authorized reviewers.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/work-queue">Open full work queue</Link>
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Items awaiting your review</CardTitle>
          <CardDescription>
            Counts are loaded from persisted submissions available to the
            reviewer role.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {query.isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading review items.
            </p>
          ) : query.isError ? (
            <p className="text-sm text-destructive" role="alert">
              Review items could not be loaded. Check your review permissions or
              try again.
            </p>
          ) : (
            <p className="text-4xl font-semibold tabular-nums">{reviewCount}</p>
          )}
        </CardContent>
      </Card>

      {sections.map(([title, items, routeKind]) => (
        <Card key={title}>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>{title}</CardTitle>
              <span className="text-xs text-muted-foreground">
                {items.length}
              </span>
            </div>
            <CardDescription>
              Project names and statuses come from the saved queue records.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No items in this queue.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
                >
                  <div>
                    <p className="font-medium">
                      {item.title ??
                        item.stageKey?.replace(/_/g, " ") ??
                        "Measurement submission"}
                    </p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {item.project?.code ?? item.project?.name ?? ""}
                      {item.status
                        ? ` · ${item.status.replace(/_/g, " ")}`
                        : ""}
                      {item.dueAt
                        ? ` · Due ${new Date(item.dueAt).toLocaleDateString()}`
                        : ""}
                    </p>
                  </div>
                  {item.project?.id ? (
                    <Button asChild size="sm" variant="outline">
                      <Link
                        href={
                          routeKind === "measurement"
                            ? `/data-collection?projectId=${item.project.id}`
                            : routeKind === "evidence"
                              ? `/projects/${item.project.id}/evidence`
                              : `/projects/${item.project.id}/readiness`
                        }
                      >
                        Review project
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
