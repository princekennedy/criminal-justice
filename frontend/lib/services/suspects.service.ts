import { apiFetch } from "./http";
import type { BackendSuspect, SuspectPayload } from "@/lib/types";

export const suspectsService = {
  list(caseId?: number): Promise<BackendSuspect[]> {
    return apiFetch<BackendSuspect[]>(caseId ? `/api/suspects?caseId=${caseId}` : "/api/suspects");
  },
  create(body: SuspectPayload): Promise<BackendSuspect> {
    return apiFetch<BackendSuspect>("/api/suspects", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  update(id: number, body: SuspectPayload): Promise<BackendSuspect> {
    return apiFetch<BackendSuspect>(`/api/suspects/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
  delete(id: number): Promise<void> {
    return apiFetch<void>(`/api/suspects/${id}`, { method: "DELETE" });
  },
};
