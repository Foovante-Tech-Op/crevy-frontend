"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, BookOpen, Info, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProjectService } from "@/lib/services/project-service";

type ProjectOption = {
  id: string;
  name: string | null;
  code: string;
};

type MethodologyRecord = {
  id: string;
  code: string | null;
  name: string;
  sourceName: string | null;
  sourceUrl: string | null;
  version: string | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  eligibleActivityTypes: string[];
  eligibleGeographies: string[];
  applicabilityCriteria: string[];
  quantificationApproach: string | null;
  requiredParameters: string[];
  requiredEvidence: string[];
  reviewStatus: string;
  reviewNotes: string | null;
};

type MethodologyMatch = {
  code?: string;
  name: string;
  registry?: string;
  methodologyVersion?: string;
  registryUrl?: string;
  totalScore?: number;
  reviewStatus?: string;
  approved?: boolean;
  catalogMatch?: boolean;
  catalogRequiredParameters?: string[];
  catalogRequiredEvidence?: string[];
};

const statusLabel = (status: string) => status.replace(/_/g, " ");

function MethodologyDetailList({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  if (!items.length) return null;

  return (
    <section className="space-y-2">
      <h3 className="text-sm font-medium">{title}</h3>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default function MethodologyLibraryPage() {
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectId, setProjectId] = useState("");
  const [selectedRecord, setSelectedRecord] =
    useState<MethodologyRecord | null>(null);

  const catalogQuery = useQuery({
    queryKey: ["methodology-catalog"],
    queryFn: ProjectService.getMethodologyCatalog,
  });
  const projectsQuery = useQuery({
    queryKey: ["projects", "methodology-screening"],
    queryFn: () => ProjectService.getProjects({ limit: 100 }),
  });
  const readinessQuery = useQuery({
    queryKey: ["project-readiness", projectId, "methodology-library"],
    queryFn: () => ProjectService.getProjectReadiness(projectId),
    enabled: Boolean(projectId),
  });

  const records = useMemo(
    () =>
      ((catalogQuery.data?.data ?? []) as MethodologyRecord[]).map(
        (record) => ({
          ...record,
          applicabilityCriteria: record.applicabilityCriteria ?? [],
          quantificationApproach: record.quantificationApproach ?? null,
        }),
      ),
    [catalogQuery.data?.data],
  );
  const projects = (projectsQuery.data?.data ?? []) as ProjectOption[];
  const matches = (readinessQuery.data?.data?.methodologyMatches ??
    []) as MethodologyMatch[];
  const sources = useMemo(
    () =>
      [
        ...new Set(records.map((record) => record.sourceName).filter(Boolean)),
      ].sort((left, right) =>
        String(left).localeCompare(String(right)),
      ) as string[],
    [records],
  );
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => {
      const matchesSource =
        sourceFilter === "all" || record.sourceName === sourceFilter;
      const matchesStatus =
        statusFilter === "all" || record.reviewStatus === statusFilter;
      const searchable = [
        record.code,
        record.name,
        record.sourceName,
        record.version,
        ...record.eligibleActivityTypes,
        ...record.eligibleGeographies,
        ...record.applicabilityCriteria,
        record.quantificationApproach,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return (
        matchesSource && matchesStatus && (!query || searchable.includes(query))
      );
    });
  }, [records, search, sourceFilter, statusFilter]);

  const selectedProject = projects.find((project) => project.id === projectId);

  return (
    <main className="mx-auto flex max-w-page flex-col gap-6 px-6 py-12">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <BookOpen aria-hidden="true" className="size-4" />
            Certification resources
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Methodology Library
          </h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Browse versioned methodology records and their review state. A
            source listing or screening score does not establish project
            eligibility or certification.
          </p>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Project screening</CardTitle>
          <CardDescription>
            Select a project to see the existing methodology recommendations and
            their recorded screening scores.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="space-y-2">
              <label
                htmlFor="methodology-project"
                className="text-sm font-medium"
              >
                Project
              </label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger id="methodology-project" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name || project.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedProject ? (
              <Button asChild className="self-end">
                <Link href={`/projects/${selectedProject.id}/readiness`}>
                  Open project readiness
                  <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
                </Link>
              </Button>
            ) : null}
          </div>

          {projectsQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading projects.</p>
          ) : null}
          {projectsQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Project screening is unavailable. The catalog can still be browsed
              below.
            </p>
          ) : null}
          {projectId && readinessQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading project screening results.
            </p>
          ) : null}
          {projectId && readinessQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Screening results could not be loaded for this project.
            </p>
          ) : null}
          {projectId && !readinessQuery.isLoading && !readinessQuery.isError ? (
            matches.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {matches.map((match, index) => (
                  <div
                    key={`${match.code ?? match.name}-${index}`}
                    className="rounded-md border p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{match.name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {[
                            match.code,
                            match.registry,
                            match.methodologyVersion,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      {typeof match.totalScore === "number" ? (
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-lg font-semibold">
                            {match.totalScore.toFixed(1)}%
                          </span>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                aria-label="About the screening score"
                                className="text-muted-foreground hover:text-foreground"
                              >
                                <Info aria-hidden="true" className="size-4" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              A weighted Crevy screening estimate based on the
                              project assessment. It is not an eligibility
                              decision, methodology approval, or certification.
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      ) : null}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant={match.approved ? "default" : "secondary"}>
                        {match.approved
                          ? "Catalog approved"
                          : match.catalogMatch
                            ? statusLabel(match.reviewStatus ?? "candidate")
                            : "No catalog match"}
                      </Badge>
                      {match.registryUrl ? (
                        <a
                          href={match.registryUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-sm text-primary underline underline-offset-4"
                        >
                          View source
                          <ArrowUpRight
                            aria-hidden="true"
                            className="ml-1 size-3"
                          />
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                No methodology recommendation is available for this project.
                Complete the activity assessment before relying on a method
                match.
              </p>
            )
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Catalog records</CardTitle>
          <CardDescription>
            Candidate and under-review records are screening references only.
            Only an approved catalog record can support confirmed matching.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-2">
              <label
                htmlFor="methodology-search"
                className="text-sm font-medium"
              >
                Search
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="methodology-search"
                  aria-label="Search methodology records"
                  className="pl-9"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="methodology-source"
                className="text-sm font-medium"
              >
                Standard or programme
              </label>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger id="methodology-source" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All sources</SelectItem>
                  {sources.map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="methodology-status"
                className="text-sm font-medium"
              >
                Review status
              </label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger id="methodology-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {[
                    "candidate",
                    "under_review",
                    "approved",
                    "rejected",
                    "retired",
                  ].map((status) => (
                    <SelectItem key={status} value={status}>
                      {statusLabel(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {catalogQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading methodology records.
            </p>
          ) : null}
          {catalogQuery.isError ? (
            <div
              role="alert"
              className="flex items-center justify-between gap-3"
            >
              <p className="text-sm text-destructive">
                The methodology catalog could not be loaded.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => void catalogQuery.refetch()}
                disabled={catalogQuery.isFetching}
              >
                Retry
              </Button>
            </div>
          ) : null}
          {!catalogQuery.isLoading &&
          !catalogQuery.isError &&
          records.length === 0 ? (
            <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
              No methodology records have been entered. Add a candidate from a
              project readiness page after checking its official source.
            </p>
          ) : null}
          {!catalogQuery.isLoading &&
          !catalogQuery.isError &&
          records.length > 0 &&
          filteredRecords.length === 0 ? (
            <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
              No records match these filters.
            </p>
          ) : null}

          <div className="grid gap-4 xl:grid-cols-2">
            {filteredRecords.map((record) => (
              <article key={record.id} className="rounded-md border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">
                      {record.code ? `${record.code} · ` : ""}
                      {record.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {[
                        record.sourceName,
                        record.version && `Version ${record.version}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <Badge
                    variant={
                      record.reviewStatus === "approved"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {statusLabel(record.reviewStatus)}
                  </Badge>
                </div>

                {record.eligibleActivityTypes.length ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    {record.eligibleActivityTypes.join(" · ")}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedRecord(record)}
                  >
                    Protocol details
                  </Button>
                  {record.sourceUrl ? (
                    <a
                      href={record.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center text-sm font-medium text-primary underline underline-offset-4"
                    >
                      Official source
                      <ArrowUpRight
                        aria-hidden="true"
                        className="ml-1 size-4"
                      />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={selectedRecord !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedRecord(null);
        }}
      >
        {selectedRecord ? (
          <DialogContent className="max-h-[85vh] max-w-4xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedRecord.code
                  ? `${selectedRecord.code} · ${selectedRecord.name}`
                  : selectedRecord.name}
              </DialogTitle>
              <DialogDescription>
                {[
                  selectedRecord.sourceName,
                  selectedRecord.version && `Version ${selectedRecord.version}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-center gap-3">
              <Badge
                variant={
                  selectedRecord.reviewStatus === "approved"
                    ? "default"
                    : "secondary"
                }
              >
                {statusLabel(selectedRecord.reviewStatus)}
              </Badge>
              {selectedRecord.sourceUrl ? (
                <a
                  href={selectedRecord.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center text-sm font-medium text-primary underline underline-offset-4"
                >
                  Open official source
                  <ArrowUpRight aria-hidden="true" className="ml-1 size-4" />
                </a>
              ) : null}
            </div>

            <Tabs defaultValue="overview" className="mt-2">
              <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="applicability">Applicability</TabsTrigger>
                <TabsTrigger value="monitoring">
                  Monitoring parameters
                </TabsTrigger>
                <TabsTrigger value="quantification">Quantification</TabsTrigger>
                <TabsTrigger value="evidence">Evidence</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="space-y-4 py-4">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-medium">Effective from</dt>
                    <dd className="text-muted-foreground">
                      {selectedRecord.effectiveFrom ?? ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium">Effective to</dt>
                    <dd className="text-muted-foreground">
                      {selectedRecord.effectiveTo ?? ""}
                    </dd>
                  </div>
                </dl>
                {selectedRecord.reviewNotes ? (
                  <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                    {selectedRecord.reviewNotes}
                  </p>
                ) : null}
              </TabsContent>
              <TabsContent
                value="applicability"
                className="grid gap-5 py-4 sm:grid-cols-2"
              >
                <MethodologyDetailList
                  title="Eligible activities"
                  items={selectedRecord.eligibleActivityTypes}
                />
                <MethodologyDetailList
                  title="Geographies"
                  items={selectedRecord.eligibleGeographies}
                />
                <MethodologyDetailList
                  title="Applicability criteria"
                  items={selectedRecord.applicabilityCriteria}
                />
              </TabsContent>
              <TabsContent value="monitoring" className="py-4">
                <MethodologyDetailList
                  title="Required parameters"
                  items={selectedRecord.requiredParameters}
                />
              </TabsContent>
              <TabsContent value="quantification" className="py-4">
                {selectedRecord.quantificationApproach ? (
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {selectedRecord.quantificationApproach}
                  </p>
                ) : null}
              </TabsContent>
              <TabsContent value="evidence" className="py-4">
                <MethodologyDetailList
                  title="Required evidence"
                  items={selectedRecord.requiredEvidence}
                />
              </TabsContent>
            </Tabs>
          </DialogContent>
        ) : null}
      </Dialog>
    </main>
  );
}
