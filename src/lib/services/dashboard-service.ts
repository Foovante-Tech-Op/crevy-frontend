// src/lib/services/dashboard-service.ts
import type {
  TDashboardAnalytics,
  TFinancialDashboard,
  TMrvDashboard,
  TOrganizationDashboard,
  TProjectOperationsDashboard,
  TSuperAdminDashboard,
} from "@/types/dashboard.types";
import { axiosClient } from "../axiosClient";

export const DashboardService = {
  getProjectDeveloperDashboard: async () => {
    const response = await axiosClient.get("/dashboards/project-developer");
    return response.data.data as {
      developer: { name?: string | null; code?: string | null } | null;
      projects: Array<{
        id: string;
        name: string;
        code: string;
        projectType: string;
        projectStatus: string;
        assessmentCompletion: number | null;
        assignedMethodologyStatus: string | null;
        createdAt: string;
      }>;
      assessments: Array<{
        projectId: string;
        moduleKey: string;
        status: string;
        updatedAt: string;
      }>;
      credits: Array<{
        projectId: string;
        totalIssued: string | null;
        totalAvailable: string | null;
        totalRetired: string | null;
      }>;
      activities: Array<{
        projectId: string;
        name: string;
        activityDate: string;
        activityStatus: string;
      }>;
    };
  },
  getOrganizationDashboard: async (): Promise<TOrganizationDashboard> => {
    const response = await axiosClient.get("/dashboards/organization");
    return response.data.data;
  },
  getProjectOperationsDashboard:
    async (): Promise<TProjectOperationsDashboard> => {
      const response = await axiosClient.get("/dashboards/admin");
      return response.data.data;
    },
  getMrvDashboard: async (): Promise<TMrvDashboard> => {
    const response = await axiosClient.get("/dashboards/mrv");
    return response.data.data;
  },
  getFinancialDashboard: async (): Promise<TFinancialDashboard> => {
    const response = await axiosClient.get("/dashboards/financials");
    return response.data.data;
  },
  getAnalytics: async (days: 30 | 90 | 180): Promise<TDashboardAnalytics> => {
    const response = await axiosClient.get("/dashboards/analytics", {
      params: { days },
    });
    return response.data.data;
  },
  /**
   * Super admin — global platform metrics (registry KPIs, financial vectors,
   * MRV pipeline counters, vetting queues, audit-log activity feed).
   *
   * Requires the `users:manage` permission; the backend caches the payload
   * for 2 minutes, so polling harder than that gains nothing.
   */
  getSuperAdminDashboard: async (): Promise<TSuperAdminDashboard> => {
    const response = await axiosClient.get("/dashboards/super-admin");
    return response.data.data;
  },
};
