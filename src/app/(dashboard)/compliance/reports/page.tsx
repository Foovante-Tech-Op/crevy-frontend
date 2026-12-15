"use client";

import { useQuery } from "@tanstack/react-query";
import { Download, FileSpreadsheet, Info } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getErrorMessage } from "@/lib/errors";
import { ProjectService } from "@/lib/services/project-service";

type ReportRow = Record<string, unknown>;
const MEASUREMENT_PAGE_SIZE = 100;
const MAX_REPORT_OBSERVATIONS = 10_000;
const REPORT_COLUMNS = [
  "record_type",
  "project_name",
  "project_code",
  "generated_at",
  "recorded_at",
  "name_or_metric",
  "value",
  "unit",
  "source_type",
  "source_reference",
  "recorded_by",
  "quality_status",
  "reviewed_by",
  "reviewed_at",
  "status",
  "assignee_or_owner",
  "due_at",
  "rubric_version",
  "evidence_references",
  "notes",
  "collection_frequency",
  "expected_interval_minutes",
];

function csvValue(value: unknown) {
  if (value === null || value === undefined) return "";
  let text = typeof value === "object" ? JSON.stringify(value) : String(value);
  const firstSignificantCharacter = text.trimStart()[0];
  if (firstSignificantCharacter && "=+-@".includes(firstSignificantCharacter)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, rows: ReportRow[]) {
  const csv = [
    REPORT_COLUMNS.join(","),
    ...rows.map((row) =>
      REPORT_COLUMNS.map((column) => csvValue(row[column])).join(","),
    ),
  ].join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function ComplianceReportsPage() {
  const [projectId, setProjectId] = useState("");
  const [window, setWindow] = useState<"30d" | "90d">("30d");
  const [isExporting, setIsExporting] = useState(false);
  const projectsQuery = useQuery({
    queryKey: ["project-report-accessible-projects"],
    queryFn: () => ProjectService.getProjects({ limit: 100 }),
    staleTime: 60_000,
  });
  const projects = projectsQuery.data?.data ?? [];

  useEffect(() => {
    if (!projectId && projects.length) setProjectId(projects[0].id);
  }, [projectId, projects]);

  const selectedProject = projects.find(
    (project: any) => project.id === projectId,
  );

  const handleExport = async () => {
    if (!selectedProject) return;
    setIsExporting(true);
    try {
      const [firstMeasurementPage, readinessResponse] = await Promise.all([
        ProjectService.getProjectMeasurements(
          selectedProject.id,
          MEASUREMENT_PAGE_SIZE,
          window,
        ),
        ProjectService.getProjectReadiness(selectedProject.id),
      ]);
      const generatedAt = new Date().toISOString();
      const measurementData = { ...firstMeasurementPage.data };
      const observations = [...measurementData.observations];
      let nextOffset = measurementData.pagination.nextOffset;
      let pageDepthReached = measurementData.pagination.truncated;

      while (nextOffset !== null) {
        const page = await ProjectService.getProjectMeasurements(
          selectedProject.id,
          MEASUREMENT_PAGE_SIZE,
          window,
          nextOffset,
        );
        if (
          observations.length + page.data.observations.length >
          MAX_REPORT_OBSERVATIONS
        ) {
          throw new Error(
            `This export exceeds ${MAX_REPORT_OBSERVATIONS.toLocaleString()} observations. Narrow the date window before exporting.`,
          );
        }
        observations.push(...page.data.observations);
        nextOffset = page.data.pagination.nextOffset;
        pageDepthReached = page.data.pagination.truncated;
      }
      if (pageDepthReached) {
        throw new Error(
          "The API page-depth limit was reached. Narrow the date window before exporting.",
        );
      }
      measurementData.observations = observations;
      const readiness = readinessResponse.data;
      const rows: ReportRow[] = [
        {
          record_type: "report_metadata",
          project_name: selectedProject.name,
          project_code: selectedProject.code,
          generated_at: generatedAt,
          notes: `Project-scoped source data export. Includes ${observations.length} measurement observations from the last ${window === "30d" ? "30" : "90"} days (maximum ${MAX_REPORT_OBSERVATIONS.toLocaleString()}); no new calculations are performed.`,
        },
        ...measurementData.definitions.map((definition) => ({
          record_type: "measurement_definition",
          project_name: selectedProject.name,
          project_code: selectedProject.code,
          generated_at: generatedAt,
          name_or_metric: definition.name,
          unit: definition.unit,
          source_type: definition.sourceType,
          assignee_or_owner: definition.assignedCollectorId,
          notes: definition.freshness,
          collection_frequency: definition.collectionFrequency,
          expected_interval_minutes: definition.expectedIntervalMinutes,
        })),
        ...measurementData.observations.map((observation) => ({
          record_type: "measurement_observation",
          project_name: selectedProject.name,
          project_code: selectedProject.code,
          generated_at: generatedAt,
          recorded_at: observation.observedAt,
          name_or_metric: observation.metricName,
          value: observation.value,
          unit: observation.unit,
          source_type: measurementData.definitions.find(
            (definition) => definition.id === observation.definitionId,
          )?.sourceType,
          source_reference: observation.sourceReference,
          recorded_by: observation.recordedBy,
          quality_status: observation.qualityStatus,
          reviewed_by: observation.reviewedBy,
          reviewed_at: observation.reviewedAt,
          notes: observation.qualityNote || observation.notes,
        })),
        ...measurementData.missingPeriods.map((period) => ({
          record_type: "measurement_gap",
          project_name: selectedProject.name,
          project_code: selectedProject.code,
          generated_at: generatedAt,
          recorded_at: `${period.gapStart} to ${period.gapEnd}`,
          name_or_metric: measurementData.definitions.find(
            (definition) => definition.id === period.definitionId,
          )?.name,
          value: period.missingReadings,
          unit: "missing readings",
        })),
        ...(readiness.gaps ?? []).map((gap: any) => ({
          record_type: "requirement_gap",
          project_name: selectedProject.name,
          project_code: selectedProject.code,
          generated_at: generatedAt,
          recorded_at: gap.updatedAt,
          name_or_metric: gap.title,
          status: gap.status,
          assignee_or_owner: gap.assigneeId,
          due_at: gap.dueAt,
          evidence_references: gap.evidenceReferences,
          notes: gap.description,
        })),
        ...(readiness.stages ?? []).map((stage: any) => ({
          record_type: "certification_stage",
          project_name: selectedProject.name,
          project_code: selectedProject.code,
          generated_at: generatedAt,
          recorded_at: stage.updatedAt,
          name_or_metric: stage.stageKey,
          status: stage.status,
          assignee_or_owner: stage.ownerId,
          due_at: stage.dueAt,
          evidence_references: stage.evidenceReferences,
          notes: stage.blocker,
        })),
        ...(readiness.integrityHistory ?? []).map((grade: any) => ({
          record_type: "integrity_assessment",
          project_name: selectedProject.name,
          project_code: selectedProject.code,
          generated_at: generatedAt,
          recorded_at: grade.assessmentMonth,
          name_or_metric: grade.grade,
          recorded_by: grade.reviewerId,
          rubric_version: grade.rubricVersion,
          evidence_references: grade.evidenceReferences,
          notes: grade.notes,
        })),
        ...(readiness.scoring
          ? Object.entries(readiness.scoring)
              .filter(
                ([, value]) =>
                  value === null ||
                  ["string", "number", "boolean"].includes(typeof value),
              )
              .map(([key, value]) => ({
                record_type: "saved_assessment_score",
                project_name: selectedProject.name,
                project_code: selectedProject.code,
                generated_at: generatedAt,
                name_or_metric: key,
                value,
                recorded_at: readiness.scoring.calculatedAt,
                notes:
                  "Saved score value; refer to its calculation trail for inputs and interpretation.",
              }))
          : []),
      ];

      downloadCsv(
        `${selectedProject.code || selectedProject.id}-source-data-${generatedAt.slice(0, 10)}.csv`,
        rows,
      );
    } catch (error) {
      toast.error("Report export failed", {
        description: getErrorMessage(
          error,
          "The project report could not be generated.",
        ),
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <TooltipProvider>
      <main className="mx-auto max-w-page space-y-8 px-6 py-12">
        <header className="max-w-3xl space-y-3">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <FileSpreadsheet className="h-4 w-4" /> Project reporting
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Reports and data exports
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Export saved measurements, quality reviews, requirement gaps,
            certification stages, and integrity assessments for a project you
            can access.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Project source-data report</CardTitle>
            <CardDescription>
              The CSV contains record definitions, source timestamps,
              responsible accounts, review state, and evidence references where
              saved. It fetches measurements in pages and caps one export at
              10,000 observations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {projectsQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">
                Loading projects you can access.
              </p>
            ) : projectsQuery.isError ? (
              <p role="alert" className="text-sm text-destructive">
                Projects could not be loaded.
              </p>
            ) : projects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                There are no project records available to export for this
                account.
              </p>
            ) : (
              <div className="flex flex-wrap items-end gap-4">
                <label
                  htmlFor="report-project"
                  className="grid min-w-64 gap-2 text-sm font-medium"
                >
                  Project
                  <Select value={projectId} onValueChange={setProjectId}>
                    <SelectTrigger id="report-project">
                      <SelectValue placeholder="Choose a project" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project: any) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name} ({project.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <label
                  htmlFor="report-window"
                  className="grid min-w-40 gap-2 text-sm font-medium"
                >
                  Reporting window
                  <Select
                    value={window}
                    onValueChange={(value) => setWindow(value as "30d" | "90d")}
                  >
                    <SelectTrigger id="report-window">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30d">Last 30 days</SelectItem>
                      <SelectItem value="90d">Last 90 days</SelectItem>
                    </SelectContent>
                  </Select>
                </label>
                <Button
                  onClick={handleExport}
                  disabled={!selectedProject || isExporting}
                >
                  <Download className="mr-2 h-4 w-4" />
                  {isExporting ? "Preparing CSV…" : "Download source-data CSV"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 py-5 text-sm text-muted-foreground">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label="Report coverage details"
                  className="mt-0.5 shrink-0"
                >
                  <Info className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-sm">
                The source database does not contain an approved report template
                or complete pilot inputs for these outputs.
              </TooltipContent>
            </Tooltip>
            <p>
              This export reports stored source records only. It does not
              calculate methane/GHG totals, product efficacy, or a PDD. PDF/PDD
              generation remains out of scope until templates, calculations, and
              sign-off are agreed.
            </p>
          </CardContent>
        </Card>
      </main>
    </TooltipProvider>
  );
}
