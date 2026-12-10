// src/lib/services/project-service.tsx

import { format } from "date-fns";
import type { TCreateProject } from "@/constants/new-project";
import { axiosClient } from "../axiosClient";
import { slugify } from "../utils";

export type MeasurementDefinition = {
  id: string;
  projectId: string;
  name: string;
  unit: string;
  sourceType: "manual" | "device" | "file_import";
  siteId?: string | null;
  zoneName?: string | null;
  collectionFrequency: string | null;
  expectedIntervalMinutes?: number | null;
  evidenceRequired?: boolean;
  assignedCollectorId?: string | null;
  lastObservedAt?: string | null;
  freshness?: "current" | "overdue" | "unconfigured";
  isActive: boolean;
};

export type MeasurementObservation = {
  id: string;
  definitionId: string;
  metricName: string;
  unit: string;
  value: string;
  observedAt: string;
  sourceReference: string | null;
  notes: string | null;
  recordedBy: string;
  createdAt: string;
  qualityStatus?: "unreviewed" | "accepted" | "flagged" | "rejected";
  qualityNote?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
};

export type MissingMeasurementPeriod = {
  definitionId: string;
  gapStart: string;
  gapEnd: string;
  missingReadings: number;
};

export type MarketplaceProject = {
  id: string;
  name: string;
  code?: string | null;
  [key: string]: any;
};

export const ProjectService = {
  // ─── Projects ──────────────────────────────────────────────────────────────

  createProject: async (data: TCreateProject) => {
    const payload = {
      projectType: data.projectType,
      sector: data.sector,
      name: data.name,
      slug: slugify(data.name),
      country: data.country,
      region: data.region,
      gpsCoordinates: data.gpsCoordinates || undefined,
      startDate: format(data.startDate, "yyyy-MM-dd"),
      endDate: data.endDate ? format(data.endDate, "yyyy-MM-dd") : undefined,
      totalAreaHectares: data.totalAreaHectares,
      // Which of the developer's parcels this project runs on, and how much
      // of each. Omitted rather than sent empty: the backend treats absence
      // as "use the legacy single-parcel path" (reuse the developer's
      // existing parcel, or create one from gpsCoordinates), which is still
      // the right behaviour for a developer with no land captured yet.
      enrolledPlots: data.enrolledPlots?.length
        ? data.enrolledPlots
        : undefined,
      facilityName: data.facilityName || undefined,
      address: data.address || undefined,
      currency: data.currency, // Pass the {code, name} object
      projectTags: data.projectTags ?? [],
      description: data.description || "",
      sdgs: data.sdgs ?? [],
      projectOwnerId: data.projectOwnerId || undefined,
      assignedAdminId: data.assignedAdminId || undefined,
    };
    const response = await axiosClient.post("/projects", payload);
    return response.data;
  },

  updateProject: async (id: string, data: Partial<TCreateProject>) => {
    const response = await axiosClient.put(`/projects/${id}`, data);
    return response.data;
  },

  getProject: async (id: string) => {
    const response = await axiosClient.get(`/projects/${id}`);
    return response.data;
  },

  getProjectBySlug: async (slug: string) => {
    const response = await axiosClient.get(`/projects/slug/${slug}`);
    return response.data;
  },

  getProjects: async (params?: Record<string, unknown>) => {
    const response = await axiosClient.get("/projects", { params });
    return response.data;
  },

  deleteProject: async (id: string) => {
    const response = await axiosClient.delete(`/projects/${id}`);
    return response.data;
  },

  getMarketplaceProjects: async (params?: Record<string, unknown>) => {
    const response = await axiosClient.get("/projects/marketplace", {
      params,
    });
    return response.data;
  },

  getProjectMarketplaceDetail: async (id: string) => {
    // This will be used for the high-fidelity marketplace project detail page
    const response = await axiosClient.get(`/projects/marketplace/${id}`);
    return response.data as { success: boolean; data: MarketplaceProject };
  },

  getProjectPriceHistory: async (projectId: string) => {
    // Fetch average credit price per month over 12 months
    const response = await axiosClient.get(
      `/projects/${projectId}/price-history`,
    );
    return response.data;
  },

  // ─── Documents ─────────────────────────────────────────────────────────────

  /**
   * Upload a single project document.
   * The file is first uploaded to private R2 storage by the caller, then this
   * method stores its project-scoped object key and metadata on Crevy.
   *
   * Storage is wired through StorageService — pass the private object key.
   *
   */
  uploadDocument: async (
    projectId: string,
    payload: {
      documentType: string;
      fileName: string;
      fileUrl: string;
      fileSize: number;
      mimeType?: string;
      source?: string;
      stageKey?: string;
      metadata?: Record<string, unknown>;
      previousVersionId?: string;
    },
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/documents`,
      payload,
    );
    return response.data;
  },

  listDocuments: async (projectId: string) => {
    const response = await axiosClient.get(`/projects/${projectId}/documents`);
    return response.data;
  },

  getEvidenceDownload: async (projectId: string, documentId: string) => {
    const response = await axiosClient.get(
      `/projects/${projectId}/documents/${documentId}/download`,
    );
    return response.data;
  },

  setEvidenceStatus: async (
    projectId: string,
    documentId: string,
    status: "pending" | "verified" | "rejected" | "expired",
  ) => {
    const response = await axiosClient.patch(
      `/projects/${projectId}/documents/${documentId}/status`,
      { status },
    );
    return response.data;
  },

  archiveEvidence: async (projectId: string, documentId: string) => {
    const response = await axiosClient.delete(
      `/projects/${projectId}/documents/${documentId}`,
    );
    return response.data;
  },

  getVerificationPack: async (projectId: string) => {
    const response = await axiosClient.get(
      `/projects/${projectId}/verification-pack`,
    );
    return response.data;
  },

  // ─── Currencies ────────────────────────────────────────────────────────────

  getCurrencies: async () => {
    const response = await axiosClient.get("/currencies");
    return response.data;
  },

  // ─── MRV ───────────────────────────────────────────────────────────────────

  getProjectVerifications: async (projectId: string) => {
    const response = await axiosClient.get(
      `/mrv/verifications/project/${projectId}`,
    );
    return response.data;
  },

  getProjectAnchors: async (projectId: string) => {
    const response = await axiosClient.get(`/mrv/anchors/project/${projectId}`);
    return response.data;
  },

  getProjectIngestions: async (projectId: string) => {
    const response = await axiosClient.get(
      `/mrv/ingestions/project/${projectId}`,
    );
    return response.data;
  },

  getProjectTransactions: async (projectId: string) => {
    const response = await axiosClient.get("/credits/transactions", {
      params: { projectId },
    });
    return response.data;
  },

  simulateMrv: async (projectId: string) => {
    const response = await axiosClient.post(`/mrv/simulate/${projectId}`);
    return response.data;
  },

  // ─── Assessment Modules (Onboarding Redesign v2) ───────────────────────────

  getAssessmentManifest: async () => {
    const response = await axiosClient.get("/projects/assessment-manifest");
    return response.data;
  },

  listAssessments: async (projectId: string) => {
    const response = await axiosClient.get(
      `/projects/${projectId}/assessments`,
    );
    return response.data;
  },

  getAssessment: async (projectId: string, moduleKey: string) => {
    const response = await axiosClient.get(
      `/projects/${projectId}/assessments/${moduleKey}`,
    );
    return response.data;
  },

  upsertAssessment: async (
    projectId: string,
    moduleKey: string,
    body: Record<string, unknown>,
    status: "in_progress" | "submitted" = "in_progress",
  ) => {
    const response = await axiosClient.put(
      `/projects/${projectId}/assessments/${moduleKey}?status=${status}`,
      body,
    );
    return response.data;
  },

  getLatestScore: async (projectId: string) => {
    const response = await axiosClient.get(
      `/projects/${projectId}/assessment-score`,
    );
    return response.data;
  },

  recalculateScore: async (projectId: string) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/assessment-score/recalculate`,
    );
    return response.data;
  },

  // ─── Measurement collection ──────────────────────────────────────────────

  getProjectMeasurements: async (
    projectId: string,
    limit = 50,
    window: "24h" | "7d" | "30d" | "90d" = "30d",
    offset = 0,
  ) => {
    const response = await axiosClient.get(
      `/projects/${projectId}/measurements`,
      {
        params: { limit, window, offset },
      },
    );
    return response.data as {
      success: boolean;
      data: {
        definitions: MeasurementDefinition[];
        observations: MeasurementObservation[];
        missingPeriods: MissingMeasurementPeriod[];
        pagination: {
          limit: number;
          offset: number;
          hasMore: boolean;
          nextOffset: number | null;
          truncated: boolean;
        };
      };
    };
  },

  createMeasurementDefinition: async (
    projectId: string,
    data: {
      name: string;
      unit: string;
      sourceType: MeasurementDefinition["sourceType"];
      siteId?: string;
      zoneName?: string;
      collectionFrequency?: string;
      expectedIntervalMinutes?: number;
      evidenceRequired?: boolean;
      assignedCollectorId?: string;
    },
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/measurements/definitions`,
      data,
    );
    return response.data;
  },

  createMeasurementObservation: async (
    projectId: string,
    data: {
      definitionId: string;
      value: number;
      observedAt: string;
      sourceReference?: string;
      notes?: string;
    },
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/measurements/observations`,
      data,
    );
    return response.data;
  },

  listMeasurementSubmissions: async (projectId: string, status?: string) => {
    const response = await axiosClient.get(
      `/projects/${projectId}/measurement-submissions`,
      { params: { status, limit: 50 } },
    );
    return response.data;
  },

  createMeasurementSubmissionDraft: async (
    projectId: string,
    data: {
      collectedAt: string;
      siteId?: string | null;
      activityId?: number | null;
      notes?: string;
      items?: Array<{
        definitionId: string;
        value: number;
        observedAt: string;
        sourceReference?: string;
        notes?: string;
      }>;
      documentIds?: string[];
    },
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/measurement-submissions`,
      data,
    );
    return response.data;
  },

  updateMeasurementSubmissionDraft: async (
    projectId: string,
    submissionId: string,
    data: Record<string, unknown>,
  ) => {
    const response = await axiosClient.patch(
      `/projects/${projectId}/measurement-submissions/${submissionId}`,
      data,
    );
    return response.data;
  },

  submitMeasurementSubmission: async (
    projectId: string,
    submissionId: string,
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/measurement-submissions/${submissionId}/submit`,
    );
    return response.data;
  },

  reviewMeasurementSubmission: async (
    projectId: string,
    submissionId: string,
    data: {
      status: "accepted" | "changes_requested" | "rejected";
      reviewNotes?: string;
    },
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/measurement-submissions/${submissionId}/review`,
      data,
    );
    return response.data;
  },

  createProjectDocument: async (
    projectId: string,
    data: {
      documentType: string;
      fileName: string;
      fileUrl: string;
      fileSize: number;
      mimeType?: string;
    },
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/documents`,
      data,
    );
    return response.data;
  },

  getProjectReadiness: async (projectId: string) => {
    const response = await axiosClient.get(`/projects/${projectId}/readiness`);
    return response.data;
  },

  getMyWorkQueue: async () => {
    const response = await axiosClient.get("/projects/work-queue");
    return response.data;
  },

  getProjectActivities: async (projectId: string) => {
    const response = await axiosClient.get("/projects/activities", {
      params: { projectId, limit: 100 },
    });
    return response.data;
  },

  createProjectActivity: async (data: {
    projectId: string;
    name: string;
    activityDate: string;
    activityDescription?: string;
    activityStatus:
      | "planned"
      | "in_progress"
      | "completed"
      | "skipped"
      | "rejected";
    siteId?: string;
    processStage?: string;
    quantity?: number;
    unit?: string;
    sourceReference?: string;
  }) => {
    const response = await axiosClient.post("/projects/activities", data);
    return response.data;
  },

  getSensorCalibrations: async (projectId: string) => {
    const response = await axiosClient.get(
      `/projects/${projectId}/sensor-calibrations`,
    );
    return response.data;
  },

  createSensorCalibration: async (
    projectId: string,
    data: Record<string, unknown>,
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/sensor-calibrations`,
      data,
    );
    return response.data;
  },

  getMethodologyCatalog: async () => {
    const response = await axiosClient.get("/projects/methodologies");
    return response.data;
  },

  createMethodology: async (data: Record<string, unknown>) => {
    const response = await axiosClient.post("/projects/methodologies", data);
    return response.data;
  },

  updateMethodology: async (
    methodologyId: string,
    data: Record<string, unknown>,
  ) => {
    const response = await axiosClient.patch(
      `/projects/methodologies/${methodologyId}`,
      data,
    );
    return response.data;
  },

  reviewMethodology: async (
    methodologyId: string,
    data: {
      status:
        | "candidate"
        | "under_review"
        | "approved"
        | "rejected"
        | "retired";
      reviewNotes?: string;
    },
  ) => {
    const response = await axiosClient.patch(
      `/projects/methodologies/${methodologyId}/review`,
      data,
    );
    return response.data;
  },

  createProjectRequirement: async (
    projectId: string,
    data: Record<string, unknown>,
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/requirements`,
      data,
    );
    return response.data;
  },

  syncAssessmentGaps: async (projectId: string) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/requirements/sync-assessment`,
    );
    return response.data;
  },

  updateProjectRequirement: async (
    projectId: string,
    gapId: string,
    data: Record<string, unknown>,
  ) => {
    const response = await axiosClient.patch(
      `/projects/${projectId}/requirements/${gapId}`,
      data,
    );
    return response.data;
  },

  createProjectRequirementComment: async (
    projectId: string,
    gapId: string,
    data: { comment: string; evidenceReferences?: string[] },
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/requirements/${gapId}/comments`,
      data,
    );
    return response.data;
  },

  createIntegrityAssessment: async (
    projectId: string,
    data: Record<string, unknown>,
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/integrity-assessments`,
      data,
    );
    return response.data;
  },

  getIntegrityRubrics: async () => {
    const response = await axiosClient.get("/projects/integrity-rubrics");
    return response.data;
  },

  createIntegrityRubric: async (data: {
    version: string;
    criteria: string[];
  }) => {
    const response = await axiosClient.post(
      "/projects/integrity-rubrics",
      data,
    );
    return response.data;
  },

  reviewIntegrityRubric: async (
    rubricId: string,
    data: { status: "approved" | "retired"; reviewNotes?: string },
  ) => {
    const response = await axiosClient.patch(
      `/projects/integrity-rubrics/${rubricId}/review`,
      data,
    );
    return response.data;
  },

  upsertCertificationStage: async (
    projectId: string,
    data: Record<string, unknown>,
  ) => {
    const response = await axiosClient.put(
      `/projects/${projectId}/certification-stages`,
      data,
    );
    return response.data;
  },

  submitOwnedCertificationStage: async (
    projectId: string,
    stageKey: string,
    data: { comments?: string | null; evidenceReferences: string[] },
  ) => {
    const response = await axiosClient.post(
      `/projects/${projectId}/certification-stages/${stageKey}/submit`,
      data,
    );
    return response.data;
  },

  updateClassification: async (
    projectId: string,
    data: Partial<{
      industrySector: string;
      activity: string;
      product: string;
      carbonMechanism: string;
      creditType: string;
      economySubClassification: string[];
    }>,
  ) => {
    const response = await axiosClient.patch(
      `/projects/${projectId}/classification`,
      data,
    );
    return response.data;
  },
};
