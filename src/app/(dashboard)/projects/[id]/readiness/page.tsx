"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleHelp } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth";
import { ProjectService } from "@/lib/services/project-service";

const STAGES = [
  ["assessment", "Assessment"],
  ["methodology", "Methodology"],
  ["baseline", "Baseline"],
  ["monitoring", "Monitoring"],
  ["documentation", "Documentation"],
  ["validation", "Validation"],
  ["verification", "Verification"],
  ["certification", "Certification"],
] as const;

const STATUSES = [
  "not_started",
  "in_progress",
  "blocked",
  "submitted",
  "accepted",
  "rejected",
] as const;

function FieldHelp({ label, text }: { label: string; text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="inline-flex text-muted-foreground hover:text-foreground"
        >
          <CircleHelp aria-hidden="true" className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{text}</TooltipContent>
    </Tooltip>
  );
}

export default function ProjectReadinessPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = authClient.useSession();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gapDetails, setGapDetails] = useState({
    pillar: "",
    sourceReference: "",
    priority: "medium",
    assigneeId: "",
    dueAt: "",
  });
  const [evidenceByStage, setEvidenceByStage] = useState<
    Record<string, string>
  >({});
  const [gapComments, setGapComments] = useState<Record<string, string>>({});
  const [stageDetails, setStageDetails] = useState<
    Record<
      string,
      {
        ownerId: string;
        dueAt: string;
        prerequisites: string;
        requiredEvidence: string;
        comments: string;
        blocker: string;
      }
    >
  >({});
  const [methodology, setMethodology] = useState({
    code: "",
    name: "",
    sourceName: "",
    sourceUrl: "",
    version: "",
    activityTypes: "",
    geographies: "",
    applicabilityCriteria: "",
    quantificationApproach: "",
    effectiveFrom: "",
    effectiveTo: "",
    ownerId: "",
    requiredParameters: "",
    requiredEvidence: "",
  });
  const [editingMethodologyId, setEditingMethodologyId] = useState("");
  const [integrityForm, setIntegrityForm] = useState({
    month: "",
    grade: "",
    rubricVersion: "",
    evidenceReferences: "",
    notes: "",
  });
  const [rubricForm, setRubricForm] = useState({ version: "", criteria: "" });
  const readinessQuery = useQuery({
    queryKey: ["project-readiness", id],
    queryFn: () => ProjectService.getProjectReadiness(id),
    enabled: Boolean(id),
  });
  const catalogQuery = useQuery({
    queryKey: ["methodology-catalog"],
    queryFn: ProjectService.getMethodologyCatalog,
  });
  const rubricsQuery = useQuery({
    queryKey: ["integrity-rubrics"],
    queryFn: ProjectService.getIntegrityRubrics,
  });
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["project-readiness", id] });
  const createGap = useMutation({
    mutationFn: () =>
      ProjectService.createProjectRequirement(id, {
        title,
        description: description || undefined,
        pillar: gapDetails.pillar || undefined,
        sourceReference: gapDetails.sourceReference || undefined,
        priority: gapDetails.priority,
        assigneeId: gapDetails.assigneeId || undefined,
        dueAt: gapDetails.dueAt
          ? new Date(gapDetails.dueAt).toISOString()
          : undefined,
      }),
    onSuccess: async () => {
      setTitle("");
      setDescription("");
      setGapDetails({
        pillar: "",
        sourceReference: "",
        priority: "medium",
        assigneeId: "",
        dueAt: "",
      });
      await invalidate();
      toast.success("Requirement added.");
    },
    onError: () => toast.error("The requirement could not be saved."),
  });
  const updateGap = useMutation({
    mutationFn: ({
      gapId,
      status,
    }: {
      gapId: string;
      status:
        | "open"
        | "in_progress"
        | "submitted_for_review"
        | "resolved"
        | "waived";
    }) => ProjectService.updateProjectRequirement(id, gapId, { status }),
    onSuccess: invalidate,
    onError: () => toast.error("The requirement status could not be updated."),
  });
  const syncAssessmentGaps = useMutation({
    mutationFn: () => ProjectService.syncAssessmentGaps(id),
    onSuccess: async (response) => {
      await invalidate();
      toast.success(
        `Requirements synced: ${response.data.created.length} added, ${response.data.reopened.length} reopened, ${response.data.resolved.length} resolved.`,
      );
    },
    onError: () =>
      toast.error("Required assessment answers could not be checked."),
  });
  const addGapComment = useMutation({
    mutationFn: ({ gapId, comment }: { gapId: string; comment: string }) =>
      ProjectService.createProjectRequirementComment(id, gapId, { comment }),
    onSuccess: invalidate,
    onError: () => toast.error("The comment could not be saved."),
  });
  const invalidateCatalog = () =>
    queryClient.invalidateQueries({ queryKey: ["methodology-catalog"] });
  const resetMethodology = () => {
    setMethodology({
      code: "",
      name: "",
      sourceName: "",
      sourceUrl: "",
      version: "",
      activityTypes: "",
      geographies: "",
      applicabilityCriteria: "",
      quantificationApproach: "",
      effectiveFrom: "",
      effectiveTo: "",
      ownerId: "",
      requiredParameters: "",
      requiredEvidence: "",
    });
    setEditingMethodologyId("");
  };
  const methodologyPayload = (includeEmpty = false) => {
    const optionalText = (value: string) =>
      value.trim() || (includeEmpty ? null : undefined);
    const lines = (value: string) =>
      value
        .split("\n")
        .map((entry) => entry.trim())
        .filter(Boolean);
    return {
      code: optionalText(methodology.code),
      name: methodology.name.trim(),
      sourceName: optionalText(methodology.sourceName),
      sourceUrl: optionalText(methodology.sourceUrl),
      version: optionalText(methodology.version),
      eligibleActivityTypes: lines(methodology.activityTypes),
      eligibleGeographies: lines(methodology.geographies),
      applicabilityCriteria: lines(methodology.applicabilityCriteria),
      quantificationApproach:
        methodology.quantificationApproach.trim() ||
        (includeEmpty ? null : undefined),
      effectiveFrom: optionalText(methodology.effectiveFrom),
      effectiveTo: optionalText(methodology.effectiveTo),
      ownerId: optionalText(methodology.ownerId),
      requiredParameters: lines(methodology.requiredParameters),
      requiredEvidence: lines(methodology.requiredEvidence),
    };
  };
  const createMethodology = useMutation({
    mutationFn: () => ProjectService.createMethodology(methodologyPayload()),
    onSuccess: async () => {
      resetMethodology();
      await invalidateCatalog();
      toast.success("Methodology candidate added for review.");
    },
    onError: () => toast.error("The methodology candidate could not be saved."),
  });
  const updateMethodology = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      ProjectService.updateMethodology(id, data),
    onSuccess: async () => {
      resetMethodology();
      await invalidateCatalog();
      toast.success("Candidate source details updated.");
    },
    onError: () =>
      toast.error("The methodology candidate could not be updated."),
  });
  const reviewMethodology = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status:
        | "candidate"
        | "under_review"
        | "approved"
        | "rejected"
        | "retired";
    }) => ProjectService.reviewMethodology(id, { status }),
    onSuccess: async () => {
      await invalidateCatalog();
      toast.success("Methodology review status saved.");
    },
    onError: () =>
      toast.error(
        "The record may need a source, version, effective date, eligibility, and evidence criteria before approval.",
      ),
  });
  const invalidateRubrics = () =>
    queryClient.invalidateQueries({ queryKey: ["integrity-rubrics"] });
  const createRubric = useMutation({
    mutationFn: () =>
      ProjectService.createIntegrityRubric({
        version: rubricForm.version,
        criteria: rubricForm.criteria
          .split("\n")
          .map((value) => value.trim())
          .filter(Boolean),
      }),
    onSuccess: async () => {
      setRubricForm({ version: "", criteria: "" });
      await invalidateRubrics();
      toast.success("Integrity rubric added as a candidate.");
    },
    onError: () =>
      toast.error(
        "The rubric version could not be saved; its version must be unique.",
      ),
  });
  const reviewRubric = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "approved" | "retired";
    }) => ProjectService.reviewIntegrityRubric(id, { status }),
    onSuccess: async () => {
      await invalidateRubrics();
      toast.success("Integrity rubric status saved.");
    },
    onError: () => toast.error("The integrity rubric could not be updated."),
  });
  const recordIntegrity = useMutation({
    mutationFn: () =>
      ProjectService.createIntegrityAssessment(id, {
        assessmentMonth: `${integrityForm.month}-01`,
        grade: integrityForm.grade,
        rubricVersion: integrityForm.rubricVersion,
        evidenceReferences: integrityForm.evidenceReferences
          .split("\n")
          .map((value) => value.trim())
          .filter(Boolean),
        notes: integrityForm.notes || undefined,
      }),
    onSuccess: async () => {
      setIntegrityForm({
        month: "",
        grade: "",
        rubricVersion: "",
        evidenceReferences: "",
        notes: "",
      });
      await invalidate();
      toast.success("Monthly integrity assessment recorded.");
    },
    onError: () =>
      toast.error(
        "The monthly assessment could not be saved. Check whether a grade already exists for that month.",
      ),
  });
  const saveStage = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      ProjectService.upsertCertificationStage(id, data),
    onSuccess: async () => {
      await invalidate();
      toast.success("Certification stage updated.");
    },
    onError: () =>
      toast.error(
        "The stage update was not saved. Check the reviewer, prerequisite, and evidence requirements.",
      ),
  });
  const submitOwnedStage = useMutation({
    mutationFn: ({
      stageKey,
      evidenceReferences,
      comments,
    }: {
      stageKey: string;
      evidenceReferences: string[];
      comments?: string | null;
    }) =>
      ProjectService.submitOwnedCertificationStage(id, stageKey, {
        evidenceReferences,
        comments,
      }),
    onSuccess: async () => {
      await invalidate();
      toast.success("Stage submitted to a reviewer.");
    },
    onError: () =>
      toast.error(
        "The stage could not be submitted. Check its owner, prerequisites, evidence, and verification readiness.",
      ),
  });

  const readiness = readinessQuery.data?.data;
  const canManageStages = readiness?.canManageStages === true;
  const gaps = readiness?.gaps ?? [];
  const grades = readiness?.integrityHistory ?? [];
  const stages = readiness?.stages ?? [];
  const methodologies = catalogQuery.data?.data ?? [];
  const integrityRubrics = rubricsQuery.data?.data ?? [];
  const methodologyMatches = readiness?.methodologyMatches ?? [];

  return (
    <main className="mx-auto flex max-w-page flex-col gap-6 px-6 py-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Project readiness</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Review recorded requirements, monthly integrity assessments, candidate
          methods, and certification-stage history. Empty areas stay unfilled
          until a reviewer or project team adds source-backed information.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Requirements and gaps</CardTitle>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardDescription>
              Record a missing item or sync required unanswered assessment
              fields into traceable gaps.
            </CardDescription>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={syncAssessmentGaps.isPending}
              onClick={() => syncAssessmentGaps.mutate()}
            >
              {syncAssessmentGaps.isPending
                ? "Checking…"
                : "Sync assessment and methodology requirements"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            className="grid gap-3 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              createGap.mutate();
            }}
          >
            <div className="space-y-1 text-sm">
              Requirement title
              <Input
                aria-label="Requirement title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
                maxLength={240}
              />
            </div>
            <div className="space-y-1 text-sm">
              Pillar
              <Input
                aria-label="Requirement pillar"
                value={gapDetails.pillar}
                onChange={(event) =>
                  setGapDetails((current) => ({
                    ...current,
                    pillar: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Source question or clause
              <Input
                aria-label="Source question or clause reference"
                value={gapDetails.sourceReference}
                onChange={(event) =>
                  setGapDetails((current) => ({
                    ...current,
                    sourceReference: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Priority
              <select
                aria-label="Requirement priority"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                value={gapDetails.priority}
                onChange={(event) =>
                  setGapDetails((current) => ({
                    ...current,
                    priority: event.target.value,
                  }))
                }
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="space-y-1 text-sm">
              Assignee user ID
              <Input
                aria-label="Assignee user ID"
                value={gapDetails.assigneeId}
                onChange={(event) =>
                  setGapDetails((current) => ({
                    ...current,
                    assigneeId: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Due date
              <Input
                aria-label="Due date"
                type="datetime-local"
                value={gapDetails.dueAt}
                onChange={(event) =>
                  setGapDetails((current) => ({
                    ...current,
                    dueAt: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm md:col-span-2">
              Requirement detail
              <Textarea
                className="md:col-span-2"
                aria-label="Requirement detail"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={2}
              />
            </div>
            <Button type="submit" disabled={createGap.isPending}>
              {createGap.isPending ? "Saving…" : "Add requirement"}
            </Button>
          </form>
          {readinessQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading project records.
            </p>
          ) : null}
          {readinessQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Project readiness records could not be loaded.
            </p>
          ) : null}
          {!readinessQuery.isLoading && gaps.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No requirements or gaps have been recorded.
            </p>
          ) : null}
          {gaps.map((gap: any) => (
            <div key={gap.id} className="rounded-md border p-3">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-medium">{gap.title}</p>
                <div className="flex items-center gap-3">
                  <span className="text-xs capitalize text-muted-foreground">
                    {gap.priority}
                  </span>
                  <select
                    aria-label={`${gap.title} status`}
                    className="h-8 rounded-md border bg-background px-2 text-xs"
                    value={gap.status}
                    onChange={(event) =>
                      updateGap.mutate({
                        gapId: gap.id,
                        status: event.target.value as
                          | "open"
                          | "in_progress"
                          | "submitted_for_review"
                          | "resolved"
                          | "waived",
                      })
                    }
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In progress</option>
                    <option value="submitted_for_review">
                      Submitted for review
                    </option>
                    <option value="resolved">Resolved</option>
                    <option value="waived">Waived</option>
                  </select>
                </div>
              </div>
              {gap.description ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  {gap.description}
                </p>
              ) : null}
              {gap.sourceReference ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  Source: {gap.sourceReference}
                </p>
              ) : null}
              <p className="mt-1 text-xs text-muted-foreground">
                Evidence references: {gap.evidenceReferences?.length ?? 0}
                {gap.dueAt
                  ? ` · Due ${new Date(gap.dueAt).toLocaleDateString()}`
                  : ""}
              </p>
              <div className="mt-3 space-y-2">
                {(gap.comments ?? []).map((comment: any) => (
                  <p
                    key={comment.id}
                    className="rounded bg-muted/40 p-2 text-sm"
                  >
                    {comment.comment}
                  </p>
                ))}
                <div className="flex gap-2">
                  <Input
                    aria-label={`${gap.title} update`}
                    value={gapComments[gap.id] ?? ""}
                    onChange={(event) =>
                      setGapComments((current) => ({
                        ...current,
                        [gap.id]: event.target.value,
                      }))
                    }
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      !gapComments[gap.id]?.trim() || addGapComment.isPending
                    }
                    onClick={() =>
                      addGapComment.mutate({
                        gapId: gap.id,
                        comment: gapComments[gap.id].trim(),
                      })
                    }
                  >
                    Add update
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Explainable methodology matches</CardTitle>
          <CardDescription>
            Scoring-engine recommendations remain candidates until matched to an
            approved catalog record.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {methodologyMatches.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No methodology recommendations have been calculated for this
              project.
            </p>
          ) : (
            methodologyMatches.map((match: any) => (
              <div
                key={match.code ?? match.name}
                className="rounded-md border p-3"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-medium">
                    {match.code ? `${match.code} · ` : ""}
                    {match.name}
                  </p>
                  <span className="text-xs capitalize text-muted-foreground">
                    {match.reviewStatus}
                    {match.totalScore != null
                      ? ` · Match score ${match.totalScore}`
                      : ""}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {(match.applicabilityConditions ?? []).join(" · ")}
                </p>
                {match.breakdown ? (
                  <div
                    className="mt-3 flex flex-wrap gap-2"
                    role="group"
                    aria-label="Methodology match factors"
                  >
                    {Object.entries(match.breakdown).map(([factor, score]) => (
                      <span
                        key={factor}
                        className="rounded-sm bg-muted px-2 py-1 text-xs"
                      >
                        {factor
                          .replace(/([A-Z])/g, " $1")
                          .replace(/^./, (value: string) =>
                            value.toUpperCase(),
                          )}
                        : {String(score)}
                      </span>
                    ))}
                  </div>
                ) : null}
                {match.knownExclusions?.length ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Exclusions: {match.knownExclusions.join(" · ")}
                  </p>
                ) : null}
                {match.missingCatalogEvidence?.length ? (
                  <p className="mt-1 text-xs text-amber-700">
                    {match.missingCatalogEvidence.join(" · ")}
                  </p>
                ) : null}
                {match.catalogRequiredParameters?.length ||
                match.catalogRequiredEvidence?.length ? (
                  <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {match.catalogRequiredParameters?.length ? (
                      <p>
                        Parameters to confirm:{" "}
                        {match.catalogRequiredParameters.join(" · ")}
                      </p>
                    ) : null}
                    {match.catalogRequiredEvidence?.length ? (
                      <p>
                        Evidence to confirm:{" "}
                        {match.catalogRequiredEvidence.join(" · ")}
                      </p>
                    ) : null}
                    <p>Catalog version: {match.catalogVersion ?? ""}</p>
                  </div>
                ) : null}
              </div>
            ))
          )}
          {readiness?.scoring ? (
            <p className="text-xs text-muted-foreground">
              Calculated{" "}
              {new Date(readiness.scoring.calculatedAt).toLocaleString()} ·
              engine {readiness.scoring.scoringEngineVersion}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Methodology catalog</CardTitle>
          <CardDescription>
            Only records explicitly reviewed as approved are eligible for
            confirmed matching.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            id="methodology-candidate-form"
            className="grid gap-3 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (editingMethodologyId) {
                updateMethodology.mutate({
                  id: editingMethodologyId,
                  data: methodologyPayload(true),
                });
              } else {
                createMethodology.mutate();
              }
            }}
          >
            <div className="space-y-1 text-sm">
              Methodology code
              <Input
                aria-label="Methodology code"
                value={methodology.code}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    code: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Methodology name
              <Input
                aria-label="Methodology name"
                value={methodology.name}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                required
                maxLength={200}
              />
            </div>
            <div className="space-y-1 text-sm">
              Source organization
              <Input
                aria-label="Source organization"
                value={methodology.sourceName}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    sourceName: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Source URL
              <Input
                aria-label="Source URL"
                type="url"
                value={methodology.sourceUrl}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    sourceUrl: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Version
              <Input
                aria-label="Version"
                value={methodology.version}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    version: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Effective from
              <Input
                aria-label="Effective from"
                type="date"
                value={methodology.effectiveFrom}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    effectiveFrom: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Effective to
              <Input
                aria-label="Effective to"
                type="date"
                value={methodology.effectiveTo}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    effectiveTo: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Catalog owner user ID
              <Input
                aria-label="Catalog owner user ID"
                value={methodology.ownerId}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    ownerId: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Eligible activity types, one per line
              <Textarea
                aria-label="Eligible activity types, one per line"
                value={methodology.activityTypes}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    activityTypes: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Eligible geographies, one per line
              <Textarea
                aria-label="Eligible geographies, one per line"
                value={methodology.geographies}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    geographies: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-1">
                Applicability criteria, one per line
                <FieldHelp
                  label="About applicability criteria"
                  text="List the official conditions that determine whether a project can use this methodology. Keep the field blank until the source has been checked."
                />
              </div>
              <Textarea
                aria-label="Applicability criteria, one per line"
                value={methodology.applicabilityCriteria}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    applicabilityCriteria: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-1">
                Quantification approach
                <FieldHelp
                  label="About the quantification approach"
                  text="Record the official calculation method and assumptions from the source document. A project-specific eligibility decision is recorded separately."
                />
              </div>
              <Textarea
                aria-label="Quantification approach"
                value={methodology.quantificationApproach}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    quantificationApproach: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Required parameters, one per line
              <Textarea
                aria-label="Required parameters, one per line"
                value={methodology.requiredParameters}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    requiredParameters: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Required evidence, one per line
              <Textarea
                aria-label="Required evidence, one per line"
                value={methodology.requiredEvidence}
                onChange={(event) =>
                  setMethodology((current) => ({
                    ...current,
                    requiredEvidence: event.target.value,
                  }))
                }
              />
            </div>
            <Button
              type="submit"
              disabled={
                createMethodology.isPending || updateMethodology.isPending
              }
            >
              {createMethodology.isPending || updateMethodology.isPending
                ? "Saving…"
                : editingMethodologyId
                  ? "Save candidate details"
                  : "Add candidate"}
            </Button>
            {editingMethodologyId ? (
              <Button
                type="button"
                variant="outline"
                onClick={resetMethodology}
                disabled={updateMethodology.isPending}
              >
                Cancel edit
              </Button>
            ) : null}
          </form>
          {catalogQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">
              Loading methodology records.
            </p>
          ) : null}
          {!catalogQuery.isLoading && methodologies.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No methodology records have been added.
            </p>
          ) : null}
          {methodologies.map((method: any) => (
            <div
              key={method.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
            >
              <div>
                <p className="font-medium">{method.name}</p>
                <p className="text-xs text-muted-foreground">
                  {[method.sourceName, method.version]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <span className="rounded-full border px-2 py-1 text-xs capitalize">
                {method.reviewStatus.replace(/_/g, " ")}
              </span>
              {method.reviewStatus === "candidate" ||
              method.reviewStatus === "under_review" ? (
                <div className="flex gap-2">
                  {method.reviewStatus === "candidate" ? (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingMethodologyId(method.id);
                          setMethodology({
                            code: method.code ?? "",
                            name: method.name ?? "",
                            sourceName: method.sourceName ?? "",
                            sourceUrl: method.sourceUrl ?? "",
                            version: method.version ?? "",
                            activityTypes:
                              method.eligibleActivityTypes?.join("\n") ?? "",
                            geographies:
                              method.eligibleGeographies?.join("\n") ?? "",
                            applicabilityCriteria:
                              method.applicabilityCriteria?.join("\n") ?? "",
                            quantificationApproach:
                              method.quantificationApproach ?? "",
                            effectiveFrom: method.effectiveFrom ?? "",
                            effectiveTo: method.effectiveTo ?? "",
                            ownerId: method.ownerId ?? "",
                            requiredParameters:
                              method.requiredParameters?.join("\n") ?? "",
                            requiredEvidence:
                              method.requiredEvidence?.join("\n") ?? "",
                          });
                          document
                            .getElementById("methodology-candidate-form")
                            ?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                        }}
                      >
                        Edit candidate
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={reviewMethodology.isPending}
                        onClick={() =>
                          reviewMethodology.mutate({
                            id: method.id,
                            status: "under_review",
                          })
                        }
                      >
                        Start review
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={reviewMethodology.isPending}
                      onClick={() =>
                        reviewMethodology.mutate({
                          id: method.id,
                          status: "candidate",
                        })
                      }
                    >
                      Return to candidate
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    disabled={reviewMethodology.isPending}
                    onClick={() =>
                      reviewMethodology.mutate({
                        id: method.id,
                        status: "approved",
                      })
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={reviewMethodology.isPending}
                    onClick={() =>
                      reviewMethodology.mutate({
                        id: method.id,
                        status: "rejected",
                      })
                    }
                  >
                    Reject
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Integrity rubric versions</CardTitle>
          <CardDescription>
            Criteria are entered by the verification team, then approved before
            they can be used for monthly grades.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            className="grid gap-3 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              createRubric.mutate();
            }}
          >
            <div className="space-y-1 text-sm">
              Rubric version
              <Input
                aria-label="Rubric version"
                value={rubricForm.version}
                onChange={(event) =>
                  setRubricForm((current) => ({
                    ...current,
                    version: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-1 text-sm">
              Criteria, one per line
              <Textarea
                aria-label="Rubric criteria"
                value={rubricForm.criteria}
                onChange={(event) =>
                  setRubricForm((current) => ({
                    ...current,
                    criteria: event.target.value,
                  }))
                }
                required
              />
            </div>
            <Button type="submit" disabled={createRubric.isPending}>
              {createRubric.isPending ? "Saving…" : "Add rubric candidate"}
            </Button>
          </form>
          {integrityRubrics.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No integrity rubric versions have been added.
            </p>
          ) : (
            integrityRubrics.map((rubric: any) => (
              <div
                key={rubric.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
              >
                <div>
                  <p className="font-medium">{rubric.version}</p>
                  <p className="text-xs text-muted-foreground">
                    {rubric.criteria.join(" · ")}
                  </p>
                </div>
                <span className="text-xs capitalize text-muted-foreground">
                  {rubric.status}
                </span>
                {rubric.status === "candidate" ? (
                  <Button
                    type="button"
                    size="sm"
                    disabled={reviewRubric.isPending}
                    onClick={() =>
                      reviewRubric.mutate({ id: rubric.id, status: "approved" })
                    }
                  >
                    Approve rubric
                  </Button>
                ) : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monthly integrity history</CardTitle>
          <CardDescription>
            Grades are reviewer records tied to the rubric version and evidence
            references used that month.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            className="grid gap-3 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              recordIntegrity.mutate();
            }}
          >
            <div className="space-y-1 text-sm">
              Assessment month
              <Input
                aria-label="Assessment month"
                type="month"
                value={integrityForm.month}
                onChange={(event) =>
                  setIntegrityForm((current) => ({
                    ...current,
                    month: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-1 text-sm">
              Integrity grade
              <select
                aria-label="Integrity grade"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                value={integrityForm.grade}
                onChange={(event) =>
                  setIntegrityForm((current) => ({
                    ...current,
                    grade: event.target.value,
                  }))
                }
                required
              >
                <option value="" disabled></option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>
            <div className="space-y-1 text-sm">
              Approved rubric version
              <select
                aria-label="Approved rubric version"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                value={integrityForm.rubricVersion}
                onChange={(event) =>
                  setIntegrityForm((current) => ({
                    ...current,
                    rubricVersion: event.target.value,
                  }))
                }
                required
              >
                <option value="" disabled></option>
                {integrityRubrics
                  .filter((rubric: any) => rubric.status === "approved")
                  .map((rubric: any) => (
                    <option key={rubric.id} value={rubric.version}>
                      {rubric.version}
                    </option>
                  ))}
              </select>
            </div>
            <div className="space-y-1 text-sm">
              Evidence references, one per line
              <Textarea
                value={integrityForm.evidenceReferences}
                onChange={(event) =>
                  setIntegrityForm((current) => ({
                    ...current,
                    evidenceReferences: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1 text-sm">
              Reviewer notes
              <Textarea
                value={integrityForm.notes}
                onChange={(event) =>
                  setIntegrityForm((current) => ({
                    ...current,
                    notes: event.target.value,
                  }))
                }
              />
            </div>
            <Button type="submit" disabled={recordIntegrity.isPending}>
              {recordIntegrity.isPending ? "Saving…" : "Record monthly grade"}
            </Button>
          </form>
          {grades.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No integrity assessments have been recorded.
            </p>
          ) : (
            <div className="space-y-2">
              {grades.map((grade: any) => (
                <div
                  key={grade.id}
                  className="flex flex-wrap justify-between gap-2 rounded-md border p-3"
                >
                  <span>{grade.assessmentMonth}</span>
                  <span className="font-semibold">Grade {grade.grade}</span>
                  <span className="text-sm text-muted-foreground">
                    Rubric {grade.rubricVersion}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Certification stages</CardTitle>
          <CardDescription>
            Transitions are recorded with the acting reviewer, comments, and
            evidence references. A current-month A/B integrity record is
            required to submit verification.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {STAGES.map(([stageKey, label]) => {
            const stage = stages.find(
              (item: any) => item.stageKey === stageKey,
            );
            const status = stage?.status ?? "not_started";
            return (
              <div
                key={stageKey}
                className="grid gap-3 rounded-md border p-3 md:grid-cols-[1fr_auto_2fr_auto] md:items-center"
              >
                <div>
                  <p className="font-medium">{label}</p>
                  <p className="text-xs capitalize text-muted-foreground">
                    {status.replace(/_/g, " ")}
                  </p>
                </div>
                {canManageStages ? (
                  <select
                    aria-label={`${label} status`}
                    className="h-9 rounded-md border bg-background px-3 text-sm"
                    value={status}
                    onChange={(event) =>
                      setEvidenceByStage((current) => ({
                        ...current,
                        [`${stageKey}:status`]: event.target.value,
                      }))
                    }
                  >
                    {STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                ) : null}
                {canManageStages || stage?.ownerId === session?.user?.id ? (
                  <Input
                    aria-label={`${label} evidence references`}
                    value={evidenceByStage[stageKey] ?? ""}
                    onChange={(event) =>
                      setEvidenceByStage((current) => ({
                        ...current,
                        [stageKey]: event.target.value,
                      }))
                    }
                  />
                ) : null}
                {canManageStages ? (
                  <details className="md:col-span-4">
                    <summary className="cursor-pointer text-xs text-muted-foreground">
                      Stage owner, due date, prerequisites, evidence rules, and
                      notes
                    </summary>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <Input
                        aria-label={`${label} owner user ID`}
                        value={
                          stageDetails[stageKey]?.ownerId ??
                          stage?.ownerId ??
                          ""
                        }
                        onChange={(event) =>
                          setStageDetails((current) => ({
                            ...current,
                            [stageKey]: {
                              ...current[stageKey],
                              ownerId: event.target.value,
                              dueAt: current[stageKey]?.dueAt ?? "",
                              prerequisites:
                                current[stageKey]?.prerequisites ?? "",
                              requiredEvidence:
                                current[stageKey]?.requiredEvidence ?? "",
                              comments: current[stageKey]?.comments ?? "",
                              blocker: current[stageKey]?.blocker ?? "",
                            },
                          }))
                        }
                      />
                      <Input
                        aria-label={`${label} due date`}
                        type="datetime-local"
                        value={
                          stageDetails[stageKey]?.dueAt ??
                          (stage?.dueAt
                            ? new Date(stage.dueAt).toISOString().slice(0, 16)
                            : "")
                        }
                        onChange={(event) =>
                          setStageDetails((current) => ({
                            ...current,
                            [stageKey]: {
                              ownerId: current[stageKey]?.ownerId ?? "",
                              dueAt: event.target.value,
                              prerequisites:
                                current[stageKey]?.prerequisites ?? "",
                              requiredEvidence:
                                current[stageKey]?.requiredEvidence ?? "",
                              comments: current[stageKey]?.comments ?? "",
                              blocker: current[stageKey]?.blocker ?? "",
                            },
                          }))
                        }
                      />
                      <Textarea
                        aria-label={`${label} prerequisite stages, one per line`}
                        value={
                          stageDetails[stageKey]?.prerequisites ??
                          (stage?.prerequisites ?? []).join("\n")
                        }
                        onChange={(event) =>
                          setStageDetails((current) => ({
                            ...current,
                            [stageKey]: {
                              ownerId: current[stageKey]?.ownerId ?? "",
                              dueAt: current[stageKey]?.dueAt ?? "",
                              prerequisites: event.target.value,
                              requiredEvidence:
                                current[stageKey]?.requiredEvidence ?? "",
                              comments: current[stageKey]?.comments ?? "",
                              blocker: current[stageKey]?.blocker ?? "",
                            },
                          }))
                        }
                      />
                      <Textarea
                        aria-label={`${label} required evidence, one per line`}
                        value={
                          stageDetails[stageKey]?.requiredEvidence ??
                          (stage?.requiredEvidence ?? []).join("\n")
                        }
                        onChange={(event) =>
                          setStageDetails((current) => ({
                            ...current,
                            [stageKey]: {
                              ownerId: current[stageKey]?.ownerId ?? "",
                              dueAt: current[stageKey]?.dueAt ?? "",
                              prerequisites:
                                current[stageKey]?.prerequisites ?? "",
                              requiredEvidence: event.target.value,
                              comments: current[stageKey]?.comments ?? "",
                              blocker: current[stageKey]?.blocker ?? "",
                            },
                          }))
                        }
                      />
                      <Textarea
                        aria-label={`${label} comments`}
                        value={
                          stageDetails[stageKey]?.comments ??
                          stage?.comments ??
                          ""
                        }
                        onChange={(event) =>
                          setStageDetails((current) => ({
                            ...current,
                            [stageKey]: {
                              ownerId: current[stageKey]?.ownerId ?? "",
                              dueAt: current[stageKey]?.dueAt ?? "",
                              prerequisites:
                                current[stageKey]?.prerequisites ?? "",
                              requiredEvidence:
                                current[stageKey]?.requiredEvidence ?? "",
                              comments: event.target.value,
                              blocker: current[stageKey]?.blocker ?? "",
                            },
                          }))
                        }
                      />
                      <Textarea
                        aria-label={`${label} blocker`}
                        value={
                          stageDetails[stageKey]?.blocker ??
                          stage?.blocker ??
                          ""
                        }
                        onChange={(event) =>
                          setStageDetails((current) => ({
                            ...current,
                            [stageKey]: {
                              ownerId: current[stageKey]?.ownerId ?? "",
                              dueAt: current[stageKey]?.dueAt ?? "",
                              prerequisites:
                                current[stageKey]?.prerequisites ?? "",
                              requiredEvidence:
                                current[stageKey]?.requiredEvidence ?? "",
                              comments: current[stageKey]?.comments ?? "",
                              blocker: event.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                  </details>
                ) : null}
                {canManageStages ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saveStage.isPending}
                    onClick={() => {
                      const nextStatus =
                        evidenceByStage[`${stageKey}:status`] ?? status;
                      const evidenceReferences = (
                        evidenceByStage[stageKey] ?? ""
                      )
                        .split(/\n|,/)
                        .map((value) => value.trim())
                        .filter(Boolean);
                      const details = stageDetails[stageKey];
                      saveStage.mutate({
                        stageKey,
                        status: nextStatus,
                        ownerId: details
                          ? details.ownerId || null
                          : (stage?.ownerId ?? null),
                        dueAt: details?.dueAt
                          ? new Date(details.dueAt).toISOString()
                          : details
                            ? null
                            : (stage?.dueAt ?? null),
                        prerequisites: details
                          ? details.prerequisites
                              .split("\n")
                              .map((value) => value.trim())
                              .filter(Boolean)
                          : (stage?.prerequisites ?? []),
                        requiredEvidence: details
                          ? details.requiredEvidence
                              .split("\n")
                              .map((value) => value.trim())
                              .filter(Boolean)
                          : (stage?.requiredEvidence ?? []),
                        comments: details
                          ? details.comments || null
                          : (stage?.comments ?? null),
                        blocker: details
                          ? details.blocker || null
                          : (stage?.blocker ?? null),
                        reviewerDecision:
                          nextStatus === "accepted" ? "accepted" : null,
                        evidenceReferences,
                      });
                    }}
                  >
                    Save stage
                  </Button>
                ) : null}
                {stage?.ownerId && stage.ownerId === session?.user?.id ? (
                  <Button
                    type="button"
                    disabled={submitOwnedStage.isPending}
                    onClick={() => {
                      const evidenceReferences = (
                        evidenceByStage[stageKey] ?? ""
                      )
                        .split(/\n|,/)
                        .map((value) => value.trim())
                        .filter(Boolean);
                      submitOwnedStage.mutate({
                        stageKey,
                        evidenceReferences,
                        comments:
                          stageDetails[stageKey]?.comments ??
                          stage?.comments ??
                          null,
                      });
                    }}
                  >
                    {submitOwnedStage.isPending
                      ? "Submitting…"
                      : "Submit for review"}
                  </Button>
                ) : null}
                {stage?.reviewerDecision ? (
                  <p className="text-xs text-muted-foreground md:col-span-4">
                    Reviewer decision: {stage.reviewerDecision}
                  </p>
                ) : null}
                {stage?.comments ? (
                  <p className="text-xs text-muted-foreground md:col-span-4">
                    {stage.comments}
                  </p>
                ) : null}
                {stage?.history?.length ? (
                  <div className="space-y-1 md:col-span-4">
                    {stage.history.map((entry: any) => (
                      <p
                        key={entry.id}
                        className="text-xs text-muted-foreground"
                      >
                        {entry.fromStatus
                          ? entry.fromStatus.replace(/_/g, " ")
                          : "Created"}{" "}
                        → {entry.toStatus.replace(/_/g, " ")} ·{" "}
                        {new Date(entry.createdAt).toLocaleString()}
                        {entry.comments ? ` · ${entry.comments}` : ""}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </main>
  );
}
