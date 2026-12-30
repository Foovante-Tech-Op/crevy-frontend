"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Activity,
  ArrowUpRight,
  FolderKanban,
  Plus,
  Waves,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CompleteProfileModal } from "@/components/ProfileCompletionGate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authClient } from "@/lib/auth";
import { DashboardService } from "@/lib/services/dashboard-service";
import { ProjectService } from "@/lib/services/project-service";
import type { TBetterAuthUser } from "@/types/user.types";

const asNumber = (value: string | number | null | undefined) => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export default function ProjectOwnerDashboard({
  userName,
}: {
  userName: string;
}) {
  const { data: session } = authClient.useSession();
  const user = session?.user as TBetterAuthUser | undefined;
  const router = useRouter();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const needsProfileCompletion = user?.hasOnboarded === false;

  const dashboardQuery = useQuery({
    queryKey: ["project-developer-dashboard", user?.id],
    queryFn: DashboardService.getProjectDeveloperDashboard,
    enabled: !!user?.id,
    staleTime: 60_000,
  });
  const queueQuery = useQuery({
    queryKey: ["my-work-queue", user?.id, "project-developer"],
    queryFn: ProjectService.getMyWorkQueue,
    enabled: !!user?.id,
    staleTime: 60_000,
  });

  const dashboard = dashboardQuery.data;
  const projects = dashboard?.projects ?? [];
  const activities = dashboard?.activities ?? [];
  const creditByProject = useMemo(
    () =>
      new Map(
        (dashboard?.credits ?? []).map((credit) => [credit.projectId, credit]),
      ),
    [dashboard?.credits],
  );
  const projectById = useMemo(
    () => new Map(projects.map((project) => [project.id, project])),
    [projects],
  );
  const activeProjects = projects.filter(
    (project) => project.projectStatus === "active",
  ).length;
  const assessmentValues = projects
    .map((project) => asNumber(project.assessmentCompletion))
    .filter((value): value is number => value !== null);
  const meanAssessment = assessmentValues.length
    ? `${Math.round(assessmentValues.reduce((sum, value) => sum + value, 0) / assessmentValues.length)}%`
    : "—";
  const issuedTotal = (dashboard?.credits ?? []).reduce(
    (total, credit) => total + (asNumber(credit.totalIssued) ?? 0),
    0,
  );

  return (
    <main className="mx-auto max-w-page space-y-8 px-6 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Project developer workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Welcome, {userName.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Project status, assessment records, credit records, and assigned
            work.
          </p>
        </div>
        {needsProfileCompletion ? (
          <Button type="button" onClick={() => setProfileModalOpen(true)}>
            Complete profile to register
          </Button>
        ) : (
          <Button asChild>
            <Link href="/projects/new">
              <Plus className="mr-2 h-4 w-4" />
              Register project
            </Link>
          </Button>
        )}
      </header>

      {dashboardQuery.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Project dashboard data could not be loaded.
        </p>
      ) : null}

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Project summary"
      >
        <SummaryCard
          label="Projects in portfolio"
          value={dashboardQuery.isLoading ? "…" : String(projects.length)}
          icon={<FolderKanban className="h-4 w-4" />}
        />
        <SummaryCard
          label="Active projects"
          value={dashboardQuery.isLoading ? "…" : String(activeProjects)}
          icon={<Waves className="h-4 w-4" />}
        />
        <SummaryCard
          label="Assessment completion"
          value={dashboardQuery.isLoading ? "…" : meanAssessment}
          icon={<Activity className="h-4 w-4" />}
          detail={
            assessmentValues.length
              ? `Mean of ${assessmentValues.length} saved project values`
              : "No saved assessment completion"
          }
        />
        <SummaryCard
          label="Credits issued"
          value={dashboardQuery.isLoading ? "…" : issuedTotal.toLocaleString()}
          unit="tCO₂e"
          icon={<ArrowUpRight className="h-4 w-4" />}
          detail="Sum of saved issuance records; this is not a readiness or verification score."
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>My projects</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboardQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">
                Loading project records.
              </p>
            ) : projects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No projects are linked to this developer account yet.
              </p>
            ) : (
              <div className="space-y-3">
                {projects.map((project) => {
                  const completion = asNumber(project.assessmentCompletion);
                  const credits = creditByProject.get(project.id);
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => router.push(`/projects/${project.id}`)}
                      className="flex w-full flex-wrap items-center justify-between gap-4 rounded-md border p-4 text-left hover:bg-muted/40"
                    >
                      <span>
                        <span className="block font-medium">
                          {project.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {project.code} ·{" "}
                          {project.projectType.replace(/_/g, " ")} ·{" "}
                          {project.projectStatus.replace(/_/g, " ")}
                        </span>
                      </span>
                      <span className="text-right text-xs text-muted-foreground">
                        <span className="block">
                          Assessment{" "}
                          {completion === null ? "—" : `${completion}%`}
                        </span>
                        <span className="block">
                          {credits?.totalIssued
                            ? `${Number(credits.totalIssued).toLocaleString()} tCO₂e issued`
                            : "No issuance recorded"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Assigned work</CardTitle>
            <Button asChild size="sm" variant="outline">
              <Link href="/work-queue">Open queue</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {queueQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">
                Loading assigned work.
              </p>
            ) : queueQuery.isError ? (
              <p className="text-sm text-destructive">
                Work queue could not be loaded.
              </p>
            ) : (
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between gap-2">
                  <span>Open requirements</span>
                  <strong>
                    {queueQuery.data?.data?.assignedRequirements?.length ?? 0}
                  </strong>
                </li>
                <li className="flex justify-between gap-2">
                  <span>Stages assigned</span>
                  <strong>
                    {queueQuery.data?.data?.assignedStages?.length ?? 0}
                  </strong>
                </li>
                <li className="flex justify-between gap-2">
                  <span>Returned submissions</span>
                  <strong>
                    {queueQuery.data?.data?.returnedMeasurements?.length ?? 0}
                  </strong>
                </li>
                <li className="flex justify-between gap-2">
                  <span>Overdue readings</span>
                  <strong>
                    {queueQuery.data?.data?.dueMeasurements?.length ?? 0}
                  </strong>
                </li>
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Recent project activity</CardTitle>
        </CardHeader>
        <CardContent>
          {dashboardQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading activity records.
            </p>
          ) : activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No project activities are recorded.
            </p>
          ) : (
            <ul className="divide-y">
              {activities.slice(0, 10).map((activity, index) => (
                <li
                  key={`${activity.projectId}-${activity.activityDate}-${index}`}
                  className="flex flex-wrap justify-between gap-2 py-3 text-sm"
                >
                  <span>
                    {activity.name} ·{" "}
                    {projectById.get(activity.projectId)?.name ?? "Project"}
                  </span>
                  <span className="text-muted-foreground">
                    {activity.activityStatus.replace(/_/g, " ")} ·{" "}
                    {format(new Date(activity.activityDate), "dd MMM yyyy")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {profileModalOpen ? (
        <CompleteProfileModal onClose={() => setProfileModalOpen(false)} />
      ) : null}
    </main>
  );
}

function SummaryCard({
  label,
  value,
  unit,
  icon,
  detail,
}: {
  label: string;
  value: string;
  unit?: string;
  icon: React.ReactNode;
  detail?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        <span className="text-muted-foreground">{icon}</span>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tabular-nums">
          {value}
          {unit ? (
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              {unit}
            </span>
          ) : null}
        </p>
        {detail ? (
          <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
