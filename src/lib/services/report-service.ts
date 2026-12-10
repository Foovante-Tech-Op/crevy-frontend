import { axiosClient } from "../axiosClient";

export type ESGReportRecord = {
  id: string;
  reportingPeriodStart: string;
  reportingPeriodEnd: string;
  totalTco2e: string | null;
  status: "pending" | "completed" | "failed";
  reportType: "periodic" | "on_demand";
  createdAt: string;
  downloadUrl: string | null;
};

export type RetirementCertificateRecord = {
  id: string;
  creditId: string;
  tco2eAmount: string;
  generatedAt: string;
  projectName: string;
  projectCode: string;
  downloadUrl: string | null;
};

export const ReportService = {
  getESGHistory: async (params?: Record<string, unknown>) => {
    const response = await axiosClient.get("/reports/esg/history", { params });
    return response.data.data as ESGReportRecord[];
  },

  getRetirementCertificates: async (params?: Record<string, unknown>) => {
    const response = await axiosClient.get("/reports/certificates/history", {
      params,
    });
    return response.data.data as RetirementCertificateRecord[];
  },
};
