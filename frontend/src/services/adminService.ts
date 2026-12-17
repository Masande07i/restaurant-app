
import { api } from "./api";
import type { AdminDashboardResponse } from "../types/admin";

export const getDashboardStats = (
  token: string
): Promise<AdminDashboardResponse> => {
  return api("/dashboard", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
