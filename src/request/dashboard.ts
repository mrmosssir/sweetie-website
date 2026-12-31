import request from "@/request/core";
import type { DashboardSummary } from "@/types/dashboard";

export const getAdminDashboardApi = async (): Promise<DashboardSummary> => {
  const response = await request.get<DashboardSummary>("/admin/dashboard", {
    meta: { admin: true },
  });
  return response.data;
};
