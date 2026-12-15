"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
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
  createDataTableColumnHelper,
  DataTable,
} from "@/components/ui/data-table";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  type MeasurementDefinition,
  type MeasurementObservation,
  ProjectService,
} from "@/lib/services/project-service";
import { StorageService } from "@/lib/services/storage-service";

type ProjectOption = {
  id: string;
  name: string | null;
  code: string;
};

type DefinitionFormValues = {
  name: string;
  unit: string;
  sourceType: "" | MeasurementDefinition["sourceType"];
  collectionFrequency: string;
  expectedIntervalMinutes: string;
  evidenceRequired: boolean;
  assignedCollectorId: string;
};

type ObservationFormValues = {
  definitionId: string;
  value: string;
  observedAt: string;
  sourceReference: string;
  notes: string;
};

type ProcessActivityForm = {
  name: string;
  activityDate: string;
  processStage: string;
  quantity: string;
  unit: string;
  sourceReference: string;
  activityDescription: string;
};
type CalibrationForm = {
  instrumentIdentifier: string;
  measuredParameter: string;
  calibratedAt: string;
  nextDueAt: string;
  calibrationMethod: string;
};

const observationColumnHelper =
  createDataTableColumnHelper<MeasurementObservation>();
const observationColumns = [
  observationColumnHelper.accessor("metricName", { header: "Metric" }),
  observationColumnHelper.accessor("value", {
    header: "Value",
    cell: ({ row }) => `${row.original.value} ${row.original.unit}`,
  }),
  observationColumnHelper.accessor("observedAt", {
    header: "Observed at",
    cell: ({ row }) =>
      format(new Date(row.original.observedAt), "dd MMM yyyy, HH:mm"),
  }),
  observationColumnHelper.accessor("sourceReference", {
    header: "Source reference",
    cell: ({ getValue }) => getValue() ?? "",
  }),
  observationColumnHelper.accessor("qualityStatus", {
    header: "Quality",
    cell: ({ getValue }) => getValue()?.replace(/_/g, " ") ?? "unreviewed",
  }),
];

const PROCESS_STAGES = [
  ["residue_collection", "Residue collection"],
  ["weighbridge_intake", "Weighbridge intake"],
  ["conditioning_processing", "Conditioning and processing"],
  ["output", "Output"],
  ["distribution", "Distribution"],
  ["avoided_emissions_impact", "Avoided emissions impact"],
] as const;

const definitionDefaults: DefinitionFormValues = {
  name: "",
  unit: "",
  sourceType: "",
  collectionFrequency: "",
  expectedIntervalMinutes: "",
  evidenceRequired: false,
  assignedCollectorId: "",
};

const observationDefaults: ObservationFormValues = {
  definitionId: "",
  value: "",
  observedAt: "",
  sourceReference: "",
  notes: "",
};

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response &&
    typeof error.response.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message;
  }

  return "The record could not be saved.";
};

export default function DataCollectionPage() {
  const queryClient = useQueryClient();
  const [projectId, setProjectId] = useState("");
  const [timeWindow, setTimeWindow] = useState<"24h" | "7d" | "30d" | "90d">(
    "30d",
  );
  const [observationsOffset, setObservationsOffset] = useState(0);
  const [siteId, setSiteId] = useState("");
  const [definitionZone, setDefinitionZone] = useState("");
  const [draftId, setDraftId] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidenceDocumentId, setEvidenceDocumentId] = useState("");
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [processActivity, setProcessActivity] = useState<ProcessActivityForm>({
    name: "",
    activityDate: "",
    processStage: "",
    quantity: "",
    unit: "",
    sourceReference: "",
    activityDescription: "",
  });
  const [calibration, setCalibration] = useState<CalibrationForm>({
    instrumentIdentifier: "",
    measuredParameter: "",
    calibratedAt: "",
    nextDueAt: "",
    calibrationMethod: "",
  });
  const definitionForm = useForm<DefinitionFormValues>({
    defaultValues: definitionDefaults,
  });
  const observationForm = useForm<ObservationFormValues>({
    defaultValues: observationDefaults,
  });

  const projectsQuery = useQuery({
    queryKey: ["projects", "measurement-collection"],
    queryFn: () => ProjectService.getProjects({ limit: 100 }),
  });
  const projectDetailQuery = useQuery({
    queryKey: ["project-detail", projectId, "measurement-context"],
    queryFn: () => ProjectService.getProject(projectId),
    enabled: Boolean(projectId),
  });
  const measurementsQuery = useQuery({
    queryKey: [
      "project-measurements",
      projectId,
      timeWindow,
      observationsOffset,
    ],
    queryFn: () =>
      ProjectService.getProjectMeasurements(
        projectId,
        100,
        timeWindow,
        observationsOffset,
      ),
    enabled: Boolean(projectId),
  });
  const draftsQuery = useQuery({
    queryKey: ["measurement-submissions", projectId, "draft"],
    queryFn: () =>
      ProjectService.listMeasurementSubmissions(projectId, "draft"),
    enabled: Boolean(projectId),
  });
  const reviewQueueQuery = useQuery({
    queryKey: ["measurement-submissions", projectId, "submitted"],
    queryFn: () =>
      ProjectService.listMeasurementSubmissions(projectId, "submitted"),
    enabled: Boolean(projectId),
  });
  const activitiesQuery = useQuery({
    queryKey: ["project-activities", projectId],
    queryFn: () => ProjectService.getProjectActivities(projectId),
    enabled: Boolean(projectId),
  });
  const calibrationQuery = useQuery({
    queryKey: ["sensor-calibrations", projectId],
    queryFn: () => ProjectService.getSensorCalibrations(projectId),
    enabled: Boolean(projectId),
  });

  const invalidateMeasurements = () =>
    queryClient.invalidateQueries({
      queryKey: ["project-measurements", projectId],
    });

  const definitionMutation = useMutation({
    mutationFn: (values: DefinitionFormValues) => {
      if (!projectId || !values.sourceType) {
        return Promise.reject(new Error("Complete the required fields."));
      }

      return ProjectService.createMeasurementDefinition(projectId, {
        name: values.name,
        unit: values.unit,
        sourceType: values.sourceType,
        siteId: siteId || undefined,
        zoneName: definitionZone || undefined,
        collectionFrequency: values.collectionFrequency || undefined,
        expectedIntervalMinutes: values.expectedIntervalMinutes
          ? Number(values.expectedIntervalMinutes)
          : undefined,
        evidenceRequired: values.evidenceRequired,
        assignedCollectorId: values.assignedCollectorId || undefined,
      });
    },
    onSuccess: async () => {
      definitionForm.reset(definitionDefaults);
      setDefinitionZone("");
      await invalidateMeasurements();
      toast.success("Measurement definition created.");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const observationMutation = useMutation({
    mutationFn: (values: ObservationFormValues) => {
      if (!projectId) {
        return Promise.reject(new Error("Select a project first."));
      }

      const observedAt = new Date(values.observedAt);
      if (Number.isNaN(observedAt.getTime())) {
        return Promise.reject(new Error("Enter a valid observation time."));
      }

      return ProjectService.createMeasurementObservation(projectId, {
        definitionId: values.definitionId,
        value: Number(values.value),
        observedAt: observedAt.toISOString(),
        sourceReference: values.sourceReference || undefined,
        notes: values.notes || undefined,
      });
    },
    onSuccess: async () => {
      observationForm.reset(observationDefaults);
      await invalidateMeasurements();
      toast.success("Measurement observation recorded.");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const saveDraftMutation = useMutation({
    mutationFn: async (values: ObservationFormValues) => {
      const observedAt = new Date(values.observedAt);
      if (
        !projectId ||
        !values.definitionId ||
        Number.isNaN(observedAt.getTime())
      ) {
        throw new Error(
          "Select a project and metric, then enter a valid observation time.",
        );
      }
      const item = {
        definitionId: values.definitionId,
        value: Number(values.value),
        observedAt: observedAt.toISOString(),
        sourceReference: values.sourceReference || undefined,
        notes: values.notes || undefined,
      };
      let documentId = evidenceDocumentId;
      if (evidenceFile && !documentId) {
        const fileUrl = await StorageService.uploadFile(
          evidenceFile,
          `project_doc/${projectId}/measurement-evidence/`,
        );
        const uploaded = await ProjectService.createProjectDocument(projectId, {
          documentType: "measurement_evidence",
          fileName: evidenceFile.name,
          fileUrl,
          fileSize: evidenceFile.size,
          mimeType: evidenceFile.type || undefined,
        });
        documentId = uploaded.data.id as string;
        setEvidenceDocumentId(documentId);
      }
      if (draftId) {
        return ProjectService.updateMeasurementSubmissionDraft(
          projectId,
          draftId,
          {
            siteId: siteId || null,
            items: [item],
            documentIds: documentId ? [documentId] : [],
          },
        );
      }
      return ProjectService.createMeasurementSubmissionDraft(projectId, {
        collectedAt: new Date().toISOString(),
        siteId: siteId || undefined,
        items: [item],
        documentIds: documentId ? [documentId] : [],
      });
    },
    onSuccess: async (response) => {
      const savedId = response.data?.id as string | undefined;
      if (savedId) setDraftId(savedId);
      await queryClient.invalidateQueries({
        queryKey: ["measurement-submissions", projectId],
      });
      toast.success("Draft saved. You can return to it before submitting.");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const submitDraftMutation = useMutation({
    mutationFn: async (values: ObservationFormValues) => {
      const saved = await saveDraftMutation.mutateAsync(values);
      const savedId = (saved.data?.id ?? draftId) as string | undefined;
      if (!savedId || !projectId)
        throw new Error("The draft could not be prepared for submission.");
      return ProjectService.submitMeasurementSubmission(projectId, savedId);
    },
    onSuccess: async () => {
      setDraftId("");
      setEvidenceFile(null);
      setEvidenceDocumentId("");
      observationForm.reset(observationDefaults);
      await queryClient.invalidateQueries({
        queryKey: ["measurement-submissions", projectId],
      });
      await invalidateMeasurements();
      toast.success("Measurement submission sent for review.");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const reviewMutation = useMutation({
    mutationFn: ({
      submissionId,
      status,
    }: {
      submissionId: string;
      status: "accepted" | "changes_requested" | "rejected";
    }) =>
      ProjectService.reviewMeasurementSubmission(projectId, submissionId, {
        status,
        reviewNotes: reviewNotes[submissionId] || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["measurement-submissions", projectId],
      });
      toast.success("Submission review saved.");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const activityMutation = useMutation({
    mutationFn: () => {
      if (
        !projectId ||
        !processActivity.name.trim() ||
        !processActivity.activityDate ||
        !processActivity.processStage
      ) {
        throw new Error("Enter an activity name, date, and process stage.");
      }
      if (Boolean(processActivity.quantity) !== Boolean(processActivity.unit)) {
        throw new Error("Enter both quantity and unit, or leave both empty.");
      }
      return ProjectService.createProjectActivity({
        projectId,
        name: processActivity.name.trim(),
        activityDate: processActivity.activityDate,
        processStage: processActivity.processStage,
        activityStatus: "completed",
        siteId: siteId || undefined,
        quantity: processActivity.quantity
          ? Number(processActivity.quantity)
          : undefined,
        unit: processActivity.unit || undefined,
        sourceReference: processActivity.sourceReference || undefined,
        activityDescription: processActivity.activityDescription || undefined,
      });
    },
    onSuccess: async () => {
      setProcessActivity({
        name: "",
        activityDate: "",
        processStage: "",
        quantity: "",
        unit: "",
        sourceReference: "",
        activityDescription: "",
      });
      await queryClient.invalidateQueries({
        queryKey: ["project-activities", projectId],
      });
      toast.success("Operational activity recorded.");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : getErrorMessage(error),
      ),
  });
  const missingReadingGapMutation = useMutation({
    mutationFn: (definition: MeasurementDefinition) =>
      ProjectService.createProjectRequirement(projectId, {
        title: `Overdue measurement: ${definition.name}`,
        description: `No reading was received within the configured ${definition.expectedIntervalMinutes}-minute interval.`,
        pillar: "monitoring",
        sourceReference: `measurement_definition:${definition.id}`,
        priority: "high",
        assigneeId: definition.assignedCollectorId || undefined,
      }),
    onSuccess: () =>
      toast.success("Measurement gap added to project readiness."),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const calibrationMutation = useMutation({
    mutationFn: () => {
      if (
        !calibration.instrumentIdentifier.trim() ||
        !calibration.measuredParameter.trim() ||
        !calibration.calibratedAt
      ) {
        throw new Error(
          "Enter an instrument, parameter, and calibration date.",
        );
      }
      return ProjectService.createSensorCalibration(projectId, {
        instrumentIdentifier: calibration.instrumentIdentifier.trim(),
        siteId: siteId || undefined,
        measuredParameter: calibration.measuredParameter.trim(),
        calibratedAt: new Date(calibration.calibratedAt).toISOString(),
        nextDueAt: calibration.nextDueAt
          ? new Date(calibration.nextDueAt).toISOString()
          : undefined,
        calibrationMethod: calibration.calibrationMethod || undefined,
      });
    },
    onSuccess: async () => {
      setCalibration({
        instrumentIdentifier: "",
        measuredParameter: "",
        calibratedAt: "",
        nextDueAt: "",
        calibrationMethod: "",
      });
      await queryClient.invalidateQueries({
        queryKey: ["sensor-calibrations", projectId],
      });
      toast.success("Calibration record saved.");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : getErrorMessage(error),
      ),
  });

  const projects = (projectsQuery.data?.data ?? []) as ProjectOption[];
  const definitions = measurementsQuery.data?.data.definitions ?? [];
  const observations = measurementsQuery.data?.data.observations ?? [];
  const observationsPagination = measurementsQuery.data?.data.pagination;
  const missingPeriods = measurementsQuery.data?.data.missingPeriods ?? [];
  const drafts = draftsQuery.data?.data ?? [];
  const reviewQueue = reviewQueueQuery.data?.data ?? [];
  const activities = activitiesQuery.data?.data ?? [];
  const calibrations = calibrationQuery.data?.data ?? [];
  const projectSite = projectDetailQuery.data?.data?.site;

  return (
    <main className="mx-auto flex max-w-page flex-col gap-6 px-6 py-12">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Data Collection
        </h1>
        <p className="mt-2 text-muted-foreground">
          Define the metrics approved for a project, then record their observed
          values.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Project</CardTitle>
          <CardDescription>
            Measurements are kept within the selected project.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="measurement-project">Project</FieldLabel>
              <Select
                value={projectId}
                onValueChange={(value) => {
                  setProjectId(value);
                  setObservationsOffset(0);
                  setSiteId("");
                  setDraftId("");
                  setEvidenceFile(null);
                  setEvidenceDocumentId("");
                  observationForm.reset(observationDefaults);
                }}
              >
                <SelectTrigger id="measurement-project" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name || project.code}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {projectSite?.id ? (
                <Field className="mt-4">
                  <FieldLabel htmlFor="measurement-site">
                    Site or facility
                  </FieldLabel>
                  <Select value={siteId} onValueChange={setSiteId}>
                    <SelectTrigger id="measurement-site" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value={projectSite.id}>
                          {projectSite.facilityName || projectSite.siteType}
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              ) : null}
              {projectsQuery.isLoading ? (
                <FieldDescription>Loading projects.</FieldDescription>
              ) : null}
              {projectsQuery.isError ? (
                <div className="flex flex-wrap items-center gap-3" role="alert">
                  <FieldDescription>
                    {projectsQuery.data
                      ? "The project list could not be refreshed. Showing the last loaded list."
                      : "Projects could not be loaded."}
                  </FieldDescription>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => projectsQuery.refetch()}
                    disabled={projectsQuery.isFetching}
                  >
                    {projectsQuery.isFetching ? "Retrying…" : "Retry"}
                  </Button>
                </div>
              ) : null}
              {!projectsQuery.isLoading &&
              !projectsQuery.isError &&
              projects.length === 0 ? (
                <FieldDescription>
                  No accessible projects are available.
                </FieldDescription>
              ) : null}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      {projectId ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Define a metric</CardTitle>
              <CardDescription>
                Use the monitoring plan&apos;s exact metric name and unit.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={definitionForm.handleSubmit((values) =>
                  definitionMutation.mutate(values),
                )}
              >
                <FieldGroup>
                  <Field
                    data-invalid={Boolean(definitionForm.formState.errors.name)}
                  >
                    <FieldLabel htmlFor="measurement-name">
                      Metric name
                    </FieldLabel>
                    <Input
                      id="measurement-name"
                      aria-invalid={Boolean(
                        definitionForm.formState.errors.name,
                      )}
                      {...definitionForm.register("name", {
                        required: "Metric name is required.",
                      })}
                    />
                    <FieldError>
                      {definitionForm.formState.errors.name?.message}
                    </FieldError>
                  </Field>
                  <Field
                    data-invalid={Boolean(definitionForm.formState.errors.unit)}
                  >
                    <FieldLabel htmlFor="measurement-unit">Unit</FieldLabel>
                    <Input
                      id="measurement-unit"
                      aria-invalid={Boolean(
                        definitionForm.formState.errors.unit,
                      )}
                      {...definitionForm.register("unit", {
                        required: "Unit is required.",
                      })}
                    />
                    <FieldError>
                      {definitionForm.formState.errors.unit?.message}
                    </FieldError>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="measurement-zone">
                      Site zone or process area
                    </FieldLabel>
                    <Input
                      id="measurement-zone"
                      value={definitionZone}
                      onChange={(event) =>
                        setDefinitionZone(event.target.value)
                      }
                      maxLength={120}
                    />
                  </Field>
                  <Field
                    data-invalid={Boolean(
                      definitionForm.formState.errors.sourceType,
                    )}
                  >
                    <FieldLabel htmlFor="measurement-source-type">
                      Source type
                    </FieldLabel>
                    <Controller
                      control={definitionForm.control}
                      name="sourceType"
                      rules={{ required: "Source type is required." }}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            id="measurement-source-type"
                            className="w-full"
                            aria-invalid={Boolean(
                              definitionForm.formState.errors.sourceType,
                            )}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="manual">
                                Manual entry
                              </SelectItem>
                              <SelectItem value="device">
                                Connected device
                              </SelectItem>
                              <SelectItem value="file_import">
                                File import
                              </SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError>
                      {definitionForm.formState.errors.sourceType?.message}
                    </FieldError>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="measurement-frequency">
                      Collection frequency
                    </FieldLabel>
                    <Input
                      id="measurement-frequency"
                      {...definitionForm.register("collectionFrequency")}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="measurement-interval">
                      Expected interval (minutes)
                    </FieldLabel>
                    <Input
                      id="measurement-interval"
                      type="number"
                      min="1"
                      {...definitionForm.register("expectedIntervalMinutes")}
                    />
                    <FieldDescription>
                      Used to show whether the latest reading is overdue.
                    </FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="measurement-collector">
                      Assigned collector user ID
                    </FieldLabel>
                    <Input
                      id="measurement-collector"
                      {...definitionForm.register("assignedCollectorId")}
                    />
                  </Field>
                  <Field className="flex-row items-center gap-3">
                    <Input
                      id="measurement-evidence-required"
                      type="checkbox"
                      className="size-4"
                      {...definitionForm.register("evidenceRequired")}
                    />
                    <FieldLabel htmlFor="measurement-evidence-required">
                      Require an evidence file before submission
                    </FieldLabel>
                  </Field>
                  <Button type="submit" disabled={definitionMutation.isPending}>
                    {definitionMutation.isPending ? (
                      <LoaderCircle
                        data-icon="inline-start"
                        className="animate-spin"
                      />
                    ) : null}
                    Save metric
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Record an observation</CardTitle>
              <CardDescription>
                A recorded observation cannot be edited in this phase.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={observationForm.handleSubmit((values) =>
                  observationMutation.mutate(values),
                )}
              >
                <FieldGroup>
                  <Field
                    data-invalid={Boolean(
                      observationForm.formState.errors.definitionId,
                    )}
                  >
                    <FieldLabel htmlFor="observation-definition">
                      Metric
                    </FieldLabel>
                    <Controller
                      control={observationForm.control}
                      name="definitionId"
                      rules={{ required: "Select a metric." }}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            id="observation-definition"
                            className="w-full"
                            aria-invalid={Boolean(
                              observationForm.formState.errors.definitionId,
                            )}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {definitions
                                .filter(
                                  (definition) =>
                                    definition.isActive &&
                                    definition.sourceType === "manual",
                                )
                                .map((definition) => (
                                  <SelectItem
                                    key={definition.id}
                                    value={definition.id}
                                  >
                                    {definition.name} ({definition.unit})
                                    {definition.freshness === "overdue"
                                      ? " · Overdue"
                                      : ""}
                                  </SelectItem>
                                ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError>
                      {observationForm.formState.errors.definitionId?.message}
                    </FieldError>
                  </Field>
                  <Field
                    data-invalid={Boolean(
                      observationForm.formState.errors.value,
                    )}
                  >
                    <FieldLabel htmlFor="observation-value">Value</FieldLabel>
                    <Input
                      id="observation-value"
                      inputMode="decimal"
                      aria-invalid={Boolean(
                        observationForm.formState.errors.value,
                      )}
                      {...observationForm.register("value", {
                        required: "Value is required.",
                        validate: (value) =>
                          Number.isFinite(Number(value)) || "Enter a number.",
                      })}
                    />
                    <FieldError>
                      {observationForm.formState.errors.value?.message}
                    </FieldError>
                  </Field>
                  <Field
                    data-invalid={Boolean(
                      observationForm.formState.errors.observedAt,
                    )}
                  >
                    <FieldLabel htmlFor="observation-time">
                      Observed at
                    </FieldLabel>
                    <Input
                      id="observation-time"
                      type="datetime-local"
                      aria-invalid={Boolean(
                        observationForm.formState.errors.observedAt,
                      )}
                      {...observationForm.register("observedAt", {
                        required: "Observation time is required.",
                      })}
                    />
                    <FieldError>
                      {observationForm.formState.errors.observedAt?.message}
                    </FieldError>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="observation-source-reference">
                      Source reference
                    </FieldLabel>
                    <Input
                      id="observation-source-reference"
                      {...observationForm.register("sourceReference")}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="observation-notes">Notes</FieldLabel>
                    <Textarea
                      id="observation-notes"
                      {...observationForm.register("notes")}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="measurement-evidence">
                      Evidence file
                    </FieldLabel>
                    <Input
                      id="measurement-evidence"
                      type="file"
                      onChange={(event) => {
                        setEvidenceFile(event.target.files?.[0] ?? null);
                        setEvidenceDocumentId("");
                      }}
                    />
                    {evidenceFile ? (
                      <FieldDescription>{evidenceFile.name}</FieldDescription>
                    ) : null}
                  </Field>
                  <Button
                    type="submit"
                    disabled={
                      observationMutation.isPending || definitions.length === 0
                    }
                  >
                    {observationMutation.isPending ? (
                      <LoaderCircle
                        data-icon="inline-start"
                        className="animate-spin"
                      />
                    ) : null}
                    Record observation
                  </Button>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={
                        saveDraftMutation.isPending ||
                        !observationForm.watch("definitionId")
                      }
                      onClick={observationForm.handleSubmit((values) =>
                        saveDraftMutation.mutate(values),
                      )}
                    >
                      {draftId ? "Update draft" : "Save draft"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={
                        submitDraftMutation.isPending ||
                        !observationForm.watch("definitionId")
                      }
                      onClick={observationForm.handleSubmit((values) =>
                        submitDraftMutation.mutate(values),
                      )}
                    >
                      Submit for review
                    </Button>
                  </div>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {projectId ? (
        <Card>
          <CardHeader>
            <CardTitle>Monitoring plan and freshness</CardTitle>
            <CardDescription>
              Intervals, collectors, and evidence rules come from each project
              metric definition.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {definitions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No metrics have been configured.
              </p>
            ) : (
              definitions.map((definition) => (
                <div
                  key={definition.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
                >
                  <div>
                    <p className="font-medium">
                      {definition.name} ({definition.unit})
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {definition.siteId
                        ? `${projectSite?.facilityName || projectSite?.siteType || "Project site"}${definition.zoneName ? ` · ${definition.zoneName}` : ""} · `
                        : ""}
                      {definition.collectionFrequency ?? ""}
                      {definition.assignedCollectorId
                        ? ` · Collector ${definition.assignedCollectorId}`
                        : ""}
                      {definition.evidenceRequired
                        ? " · Evidence required"
                        : ""}
                    </p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {definition.lastObservedAt
                        ? `Last reading ${format(new Date(definition.lastObservedAt), "dd MMM yyyy, HH:mm")}`
                        : ""}{" "}
                      {definition.freshness?.replace(/_/g, " ")}
                    </p>
                  </div>
                  {definition.freshness === "overdue" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={missingReadingGapMutation.isPending}
                      onClick={() =>
                        missingReadingGapMutation.mutate(definition)
                      }
                    >
                      Create gap
                    </Button>
                  ) : null}
                </div>
              ))
            )}
            {missingPeriods.length > 0 ? (
              <section
                className="space-y-2 border-t pt-4"
                aria-labelledby="missing-periods-title"
              >
                <h3 id="missing-periods-title" className="text-sm font-medium">
                  Missing collection periods
                </h3>
                {missingPeriods.map((period) => {
                  const definition = definitions.find(
                    (item) => item.id === period.definitionId,
                  );
                  return (
                    <div
                      key={`${period.definitionId}-${period.gapStart}`}
                      className="rounded-md border p-3"
                    >
                      <p className="font-medium">
                        {definition
                          ? `${definition.name} (${definition.unit})`
                          : "Metric"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {period.missingReadings} expected reading
                        {period.missingReadings === 1 ? "" : "s"} missing
                        between{" "}
                        {format(
                          new Date(period.gapStart),
                          "dd MMM yyyy, HH:mm",
                        )}{" "}
                        and{" "}
                        {format(new Date(period.gapEnd), "dd MMM yyyy, HH:mm")}.
                      </p>
                    </div>
                  );
                })}
              </section>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {projectId ? (
        <Card>
          <CardHeader>
            <CardTitle>Material-flow activity</CardTitle>
            <CardDescription>
              Record project activities across the six operational stages.
              Values and source references remain blank until entered from
              project records.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              className="grid gap-3 md:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                activityMutation.mutate();
              }}
            >
              <Field>
                <FieldLabel htmlFor="process-activity-name">
                  Activity
                </FieldLabel>
                <Input
                  id="process-activity-name"
                  value={processActivity.name}
                  onChange={(event) =>
                    setProcessActivity((value) => ({
                      ...value,
                      name: event.target.value,
                    }))
                  }
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="process-activity-date">
                  Activity date
                </FieldLabel>
                <Input
                  id="process-activity-date"
                  type="date"
                  value={processActivity.activityDate}
                  onChange={(event) =>
                    setProcessActivity((value) => ({
                      ...value,
                      activityDate: event.target.value,
                    }))
                  }
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="process-stage">Process stage</FieldLabel>
                <Select
                  value={processActivity.processStage}
                  onValueChange={(processStage) =>
                    setProcessActivity((value) => ({ ...value, processStage }))
                  }
                >
                  <SelectTrigger id="process-stage" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {PROCESS_STAGES.map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel htmlFor="process-quantity">Quantity</FieldLabel>
                  <Input
                    id="process-quantity"
                    type="number"
                    min="0"
                    step="any"
                    value={processActivity.quantity}
                    onChange={(event) =>
                      setProcessActivity((value) => ({
                        ...value,
                        quantity: event.target.value,
                      }))
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="process-unit">Unit</FieldLabel>
                  <Input
                    id="process-unit"
                    value={processActivity.unit}
                    onChange={(event) =>
                      setProcessActivity((value) => ({
                        ...value,
                        unit: event.target.value,
                      }))
                    }
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="process-source-reference">
                  Source reference
                </FieldLabel>
                <Input
                  id="process-source-reference"
                  value={processActivity.sourceReference}
                  onChange={(event) =>
                    setProcessActivity((value) => ({
                      ...value,
                      sourceReference: event.target.value,
                    }))
                  }
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="process-notes">Notes</FieldLabel>
                <Textarea
                  id="process-notes"
                  value={processActivity.activityDescription}
                  onChange={(event) =>
                    setProcessActivity((value) => ({
                      ...value,
                      activityDescription: event.target.value,
                    }))
                  }
                />
              </Field>
              <Button type="submit" disabled={activityMutation.isPending}>
                {activityMutation.isPending ? "Saving…" : "Record activity"}
              </Button>
            </form>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {PROCESS_STAGES.map(([key, label]) => {
                const stageActivities = activities.filter(
                  (activity: any) => activity.processStage === key,
                );
                return (
                  <section
                    key={key}
                    className="rounded-md border p-3"
                    aria-label={label}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">{label}</h3>
                      <span className="text-xs text-muted-foreground">
                        {stageActivities.length}
                      </span>
                    </div>
                    {stageActivities.map((activity: any) => (
                      <div key={activity.id} className="border-t py-2">
                        <p className="text-sm font-medium">{activity.name}</p>
                        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                          <span>
                            {activity.quantity != null
                              ? `${activity.quantity} ${activity.unit}`
                              : ""}
                          </span>
                          <time>{activity.activityDate}</time>
                        </div>
                      </div>
                    ))}
                  </section>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {projectId ? (
        <Card>
          <CardHeader>
            <CardTitle>Instrument calibration</CardTitle>
            <CardDescription>
              Keep calibration dates and certificate references for any
              instrument used to collect project measurements.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              className="grid gap-3 md:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                calibrationMutation.mutate();
              }}
            >
              <Field>
                <FieldLabel htmlFor="calibration-instrument">
                  Instrument identifier
                </FieldLabel>
                <Input
                  id="calibration-instrument"
                  value={calibration.instrumentIdentifier}
                  onChange={(event) =>
                    setCalibration((value) => ({
                      ...value,
                      instrumentIdentifier: event.target.value,
                    }))
                  }
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="calibration-parameter">
                  Measured parameter
                </FieldLabel>
                <Input
                  id="calibration-parameter"
                  value={calibration.measuredParameter}
                  onChange={(event) =>
                    setCalibration((value) => ({
                      ...value,
                      measuredParameter: event.target.value,
                    }))
                  }
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="calibration-date">
                  Calibrated at
                </FieldLabel>
                <Input
                  id="calibration-date"
                  type="datetime-local"
                  value={calibration.calibratedAt}
                  onChange={(event) =>
                    setCalibration((value) => ({
                      ...value,
                      calibratedAt: event.target.value,
                    }))
                  }
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="calibration-due">Next due at</FieldLabel>
                <Input
                  id="calibration-due"
                  type="datetime-local"
                  value={calibration.nextDueAt}
                  onChange={(event) =>
                    setCalibration((value) => ({
                      ...value,
                      nextDueAt: event.target.value,
                    }))
                  }
                />
              </Field>
              <Field className="md:col-span-2">
                <FieldLabel htmlFor="calibration-method">
                  Method or certificate reference
                </FieldLabel>
                <Textarea
                  id="calibration-method"
                  value={calibration.calibrationMethod}
                  onChange={(event) =>
                    setCalibration((value) => ({
                      ...value,
                      calibrationMethod: event.target.value,
                    }))
                  }
                />
              </Field>
              <Button type="submit" disabled={calibrationMutation.isPending}>
                {calibrationMutation.isPending
                  ? "Saving…"
                  : "Record calibration"}
              </Button>
            </form>
            {calibrations.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No calibration records have been recorded.
              </p>
            ) : (
              <div className="space-y-2">
                {calibrations.map((record: any) => (
                  <div
                    key={record.id}
                    className="flex flex-wrap justify-between gap-2 rounded-md border p-3"
                  >
                    <p className="font-medium">
                      {record.instrumentIdentifier} · {record.measuredParameter}
                    </p>
                    <time className="text-sm text-muted-foreground">
                      {format(new Date(record.calibratedAt), "dd MMM yyyy")}
                    </time>
                    <p className="text-sm text-muted-foreground">
                      {record.nextDueAt
                        ? `Due ${format(new Date(record.nextDueAt), "dd MMM yyyy")}`
                        : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      {projectId ? (
        <Card>
          <CardHeader>
            <CardTitle>Saved drafts</CardTitle>
            <CardDescription>
              Continue a saved measurement submission or submit it when ready.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {draftsQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">Loading drafts.</p>
            ) : drafts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No saved drafts for this project.
              </p>
            ) : (
              <div className="space-y-2">
                {drafts.map((draft: any) => (
                  <div
                    key={draft.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {draft.items
                          ?.map((item: any) => item.metricName)
                          .join(", ") || "Measurement submission"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Collected{" "}
                        {format(
                          new Date(draft.collectedAt),
                          "dd MMM yyyy, HH:mm",
                        )}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const item = draft.items?.[0];
                        setDraftId(draft.id);
                        setEvidenceDocumentId(draft.documents?.[0]?.id ?? "");
                        if (item) {
                          observationForm.reset({
                            definitionId: item.definitionId,
                            value: String(item.value),
                            observedAt: format(
                              new Date(item.observedAt),
                              "yyyy-MM-dd'T'HH:mm",
                            ),
                            sourceReference: item.sourceReference ?? "",
                            notes: item.notes ?? "",
                          });
                        }
                      }}
                    >
                      Resume
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      {projectId ? (
        <Card>
          <CardHeader>
            <CardTitle>Submitted measurements</CardTitle>
            <CardDescription>
              Authorized reviewers can accept a submission or return it with a
              reason.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {reviewQueueQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">
                Loading submitted records.
              </p>
            ) : null}
            {!reviewQueueQuery.isLoading && reviewQueue.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No submissions are awaiting review.
              </p>
            ) : null}
            {reviewQueue.map((submission: any) => (
              <div
                key={submission.id}
                className="space-y-3 rounded-md border p-4"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-medium">
                    {submission.items
                      ?.map(
                        (item: any) =>
                          `${item.metricName}: ${item.value} ${item.unit}`,
                      )
                      .join(" · ")}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {format(
                      new Date(submission.submittedAt),
                      "dd MMM yyyy, HH:mm",
                    )}
                  </span>
                </div>
                <Textarea
                  aria-label="Review note"
                  value={reviewNotes[submission.id] ?? ""}
                  onChange={(event) =>
                    setReviewNotes((current) => ({
                      ...current,
                      [submission.id]: event.target.value,
                    }))
                  }
                  rows={2}
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={reviewMutation.isPending}
                    onClick={() =>
                      reviewMutation.mutate({
                        submissionId: submission.id,
                        status: "accepted",
                      })
                    }
                  >
                    Accept
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={
                      reviewMutation.isPending ||
                      !reviewNotes[submission.id]?.trim()
                    }
                    onClick={() =>
                      reviewMutation.mutate({
                        submissionId: submission.id,
                        status: "changes_requested",
                      })
                    }
                  >
                    Request changes
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={
                      reviewMutation.isPending ||
                      !reviewNotes[submission.id]?.trim()
                    }
                    onClick={() =>
                      reviewMutation.mutate({
                        submissionId: submission.id,
                        status: "rejected",
                      })
                    }
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {projectId ? (
        <Card>
          <CardHeader>
            <CardTitle>Recorded observations</CardTitle>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardDescription>
                Filter readings by collection window.
              </CardDescription>
              <Select
                value={timeWindow}
                onValueChange={(value: "24h" | "7d" | "30d" | "90d") => {
                  setTimeWindow(value);
                  setObservationsOffset(0);
                }}
              >
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="24h">Last 24 hours</SelectItem>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {measurementsQuery.isError && !measurementsQuery.data ? (
              <div className="flex flex-wrap items-center gap-3" role="alert">
                <p className="text-sm text-muted-foreground">
                  Measurements could not be loaded for this project.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => measurementsQuery.refetch()}
                  disabled={measurementsQuery.isFetching}
                >
                  {measurementsQuery.isFetching ? "Retrying…" : "Retry"}
                </Button>
              </div>
            ) : measurementsQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">
                Loading measurements.
              </p>
            ) : observations.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No observations have been recorded for this project.
              </p>
            ) : (
              <DataTable
                columns={observationColumns}
                data={observations}
                pageSize={0}
                showViewOptions={false}
                showPagination={false}
                density="compact"
                getRowId={(observation) => observation.id}
                className="gap-0"
              />
            )}
            {observationsPagination &&
            (observationsPagination.hasMore || observationsOffset > 0) ? (
              <div className="mt-4 flex items-center justify-between border-t pt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {observationsOffset + 1}–
                  {observationsOffset + observations.length} readings
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      observationsOffset === 0 || measurementsQuery.isFetching
                    }
                    onClick={() =>
                      setObservationsOffset((offset) =>
                        Math.max(0, offset - 100),
                      )
                    }
                    aria-label="Previous observations"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      !observationsPagination.hasMore ||
                      measurementsQuery.isFetching
                    }
                    onClick={() =>
                      setObservationsOffset(
                        observationsPagination.nextOffset ??
                          observationsOffset + 100,
                      )
                    }
                    aria-label="Next observations"
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            ) : null}
            {measurementsQuery.isError && measurementsQuery.data ? (
              <p className="mt-3 text-sm text-muted-foreground" role="status">
                Could not refresh measurements. Showing the last loaded results.
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </main>
  );
}
