// src/types/dashboard.types.ts
//
// Response shapes for GET /api/v2/dashboards/*.
// Mirrors DashboardService in the backend (src/v2/dashboards/services/
// dashboard.service.ts). Numeric aggregates come back as strings because
// Postgres SUM() over numeric columns is serialised as a string by pg —
// don't assume they are numbers.

export interface TDashboardActivityItem {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  icon: string;
}

export interface TSuperAdminVettingProject {
  id: string;
  projectReference: string | null;
  originator: string;
  methodology: string;
  status: string;
  createdAt: string;
}

export interface TSuperAdminVettingIdentity {
  id: string;
  identityReference: string | null;
  entityName: string;
  roleRequest: string;
  kycStatus: string;
  ownerEmail: string;
  submittedAt: string;
}

export interface TSuperAdminDashboard {
  hero: {
    pendingProjects: number;
    pendingKyc: number;
    totalPending: number;
  };
  kpi: {
    totalCreditsIssued: { value: string; unit: string };
    registryValueByCurrency: { code: string; amount: string }[];
    activeProjects: { value: string; unit: string };
    pendingGovernance: { value: string; unit: string };
  };
  financial: {
    platformRevenueMtdByCurrency: { code: string; amount: string }[];
    payoutQueue: {
      count: number;
      outstandingByCurrency: { code: string; amount: string }[];
    };
    creditsAcquiredMtd: {
      quantity: string;
      unit: string;
    };
  };
  trends: {
    userRegistrations: {
      unit: "accounts";
      timezone: "UTC";
      available: boolean;
      points: { period: string; value: number }[];
    };
    creditsIssued: {
      unit: "tCO₂e";
      timezone: "UTC";
      available: boolean;
      points: { period: string; value: number }[];
    };
  };
  mrvPipeline: Record<
    "ingest" | "verify" | "anchor" | "issue",
    { count: number; href: string }
  >;
  vetting: {
    projects: TSuperAdminVettingProject[];
    identities: TSuperAdminVettingIdentity[];
  };
  activityFeed: TDashboardActivityItem[];
}

export interface TDashboardAnalytics {
  periodDays: 30 | 90 | 180;
  generatedAt: string;
  projectsByStatus: { status: string; count: number }[];
  measurementReadings: {
    total: number;
    previousPeriodTotal: number;
    /** Fractional change vs. the immediately preceding equal-length period. */
    periodDelta: number | null;
    accepted: number;
    acceptedPercent: number | null;
    qualityByStatus: { status: string; count: number }[];
    trend: { period: string; count: number }[];
    comparisonSeries?: {
      source: "project_measurement_observation";
      unit: "readings";
      timezone: "UTC";
      bucketDays: 1 | 7 | 30;
      currentWindow: { start: string; end: string };
      previousWindow: { start: string; end: string };
      hasObservations: boolean;
      points: {
        period: string;
        previousPeriod: string;
        currentCount: number;
        previousCount: number;
      }[];
    };
  };
  certificationStages: {
    byStatus: { status: string; count: number }[];
    overdue: number;
  };
  verificationResults: { status: string; count: number }[];
  activeUsersByRoleMonth: {
    month: string;
    role: string;
    activeUsers: number;
  }[];
  operational: {
    olderOpenGaps: number;
    staleCertificationStages: number;
    activeCertificationStages: number;
    latestIntegrityGrades: { grade: string; count: number }[];
    gradeABeforeVerification: number;
    methodologyAssignments: { status: string; count: number }[];
    methodologyCatalog: { status: string; count: number }[];
    facilitiesByType: { siteType: string; count: number }[];
    measurementFreshness: {
      activeDefinitions: number;
      configuredDefinitions: number;
      overdueDefinitions: number;
      deviceDefinitions: number;
      fileImportDefinitions: number;
    };
    onboardingWithin14Days: {
      percentage: number | null;
      unavailableReason: string | null;
    };
    submissionTimeliness: {
      percentage: number | null;
      unavailableReason: string | null;
    };
  };
}

export interface TProjectOperationsDashboard {
  kpi: {
    assignedOriginators: number;
    underReview: number;
    siteVisits: number;
    pendingKyc: number;
  };
}

export interface TMrvDashboard {
  kpi: {
    pendingAudits: number;
    yieldToIssue: number;
    aiConfidenceAvg: string | null;
    anomalousFlags: number;
  };
}

export interface TFinancialDashboard {
  kpi: {
    pendingPayouts: number;
    outstandingByCurrency: { code: string; amount: string }[];
    platformRevenueByCurrency: { code: string; amount: string }[];
    activeFrameworks: number;
  };
}

export interface TOrganizationDashboard {
  organization: {
    id: string;
    name: string | null | undefined;
    memberCount: number;
    carbonNeutralityTargets: unknown;
  } | null;
  portfolio: {
    id: string;
    name: string | null;
    code: string | null;
    sector: string | null;
    projectStatus: string | null;
    registryStatus: string | null;
  }[];
  creditHoldings: {
    totalPurchased: string;
    completedPurchases: number;
    totalRetired: string;
    spendByCurrency: { code: string; amount: string }[];
  } | null;
  transactions: {
    id: string;
    transactionRef: string;
    quantity: string;
    amount: string;
    currency: string;
    status: string;
    transactionDate: string;
  }[];
  esgMetrics: { status?: string; createdAt?: string } | null;
  netZero: {
    percentage: number | null;
    current: number;
    goal: number | null;
    unit: string;
  };
  scope3Liability: { remaining: number | null; unit: string };
}
