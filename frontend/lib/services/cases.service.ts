import { apiFetch } from "./http";
import type { BackendCase, CasePayload, PageResponse } from "@/lib/types";

export const casesService = {
  list(size = 100): Promise<PageResponse<BackendCase>> {
    return apiFetch<PageResponse<BackendCase>>(`/api/cases?size=${size}`);
  },
  create(body: CasePayload): Promise<BackendCase> {
    return apiFetch<BackendCase>("/api/cases", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  update(id: number, body: CasePayload): Promise<BackendCase> {
    return apiFetch<BackendCase>(`/api/cases/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
  delete(id: number): Promise<void> {
    return apiFetch<void>(`/api/cases/${id}`, { method: "DELETE" });
  },
};
