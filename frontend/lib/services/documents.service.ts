import { apiFetch, getApiUrl } from "./http";
import type { DocumentResponse } from "@/lib/types";

export const documentsService = {
  list(entityType: string, entityId: number): Promise<DocumentResponse[]> {
    const params = new URLSearchParams({ entityType, entityId: String(entityId) });
    return apiFetch<DocumentResponse[]>(`/api/documents?${params.toString()}`);
  },
  upload(entityType: string, entityId: number, file: File): Promise<DocumentResponse> {
    const form = new FormData();
    form.append("file", file);
    const params = new URLSearchParams({ entityType, entityId: String(entityId) });
    return apiFetch<DocumentResponse>(`/api/documents?${params.toString()}`, {
      method: "POST",
      body: form,
    });
  },
  downloadUrl(id: number): string {
    return `${getApiUrl()}/api/documents/${id}/download`;
  },
  delete(id: number): Promise<void> {
    return apiFetch<void>(`/api/documents/${id}`, { method: "DELETE" });
  },
};
