import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import type { ActivityLog } from "~/types";

export const activityKeys = {
  all: ["activity"] as const,
  list: (params: object) => [...activityKeys.all, "list", params] as const,
};

interface ActivityParams {
  module?: string;
  customerId?: string;
  entityType?: string;
  entityId?: string;
  limit?: number;
}

export function useActivity(params: ActivityParams = {}) {
  return useQuery({
    queryKey: activityKeys.list(params),
    queryFn: () => api.get<ActivityLog[]>("/admin/activity", { params }).then((r) => r.data),
    staleTime: 1000 * 30,
  });
}
