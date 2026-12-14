import { axiosClient } from "../axiosClient";

export type ContractRecord = {
  id: string;
  contractRef: string;
  contractType: string;
  status: string;
  startDate: string;
  endDate: string | null;
  committedCredits: string | null;
  methodology: string | null;
  partnerName: string;
  projectName: string;
  projectCode: string;
  developerName: string;
};

export type ContractsSummary = {
  activeCount: number;
  committedCredits: string;
  volumeByType: { type: string; volume: number; count: number }[];
};

export type PayoutRecord = {
  id: string;
  paymentRef: string;
  projectDeveloperName: string;
  projectName: string;
  projectCode: string;
  payoutMethod: string;
  payoutStatus: "pending" | "completed" | "failed";
  payoutDate: string;
  payoutAmount: string;
  currencyCode: string;
  transactionId: string;
};

export type PayoutsSummary = {
  year: number;
  totalsByCurrency: { code: string; amount: string }[];
  pendingByCurrency: { code: string; amount: string }[];
  monthlyCounts: {
    month: string;
    status: PayoutRecord["payoutStatus"];
    count: number;
  }[];
};

export const FinancialsService = {
  getContracts: async (params?: Record<string, unknown>) => {
    const response = await axiosClient.get("/financials/contracts", { params });
    return response.data.data as ContractRecord[];
  },

  getContractsSummary: async () => {
    const response = await axiosClient.get("/financials/contracts/summary");
    return response.data.data as ContractsSummary;
  },

  getContractById: async (id: string) => {
    const response = await axiosClient.get(`/financials/contracts/${id}`);
    return response.data.data as ContractRecord;
  },

  createContract: async (payload: unknown) => {
    const response = await axiosClient.post("/financials/contracts", payload);
    return response.data.data;
  },

  getPayouts: async (params?: Record<string, unknown>) => {
    const response = await axiosClient.get("/financials/payouts", { params });
    return response.data.data as PayoutRecord[];
  },

  getPayoutsSummary: async () => {
    const response = await axiosClient.get("/financials/payouts/summary");
    return response.data.data as PayoutsSummary;
  },

  getPayoutById: async (id: string) => {
    const response = await axiosClient.get(`/financials/payouts/${id}`);
    return response.data.data as PayoutRecord;
  },

  createPayout: async (payload: unknown) => {
    const response = await axiosClient.post("/financials/payouts", payload);
    return response.data.data;
  },

  getFinancialRecords: async (params?: Record<string, unknown>) => {
    const response = await axiosClient.get("/financials/records", { params });
    return response.data.data;
  },
};
