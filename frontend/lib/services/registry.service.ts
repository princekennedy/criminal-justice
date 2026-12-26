import { apiFetch } from "./http";
import type {
  BackendBelonging,
  BackendCivilCase,
  BackendDormantCase,
  BackendEvidence,
  BackendTrafficReport,
  BackendVictim,
  BelongingPayload,
  CivilCasePayload,
  PageResponse,
  TrafficVerificationResponse,
} from "@/lib/types";

export const victimsService = {
  list(caseId?: number): Promise<BackendVictim[]> {
    return apiFetch<BackendVictim[]>(caseId ? `/api/victims?caseId=${caseId}` : "/api/victims");
  },
};

export const evidenceService = {
  list(caseId?: number): Promise<BackendEvidence[]> {
    return apiFetch<BackendEvidence[]>(caseId ? `/api/evidence?caseId=${caseId}` : "/api/evidence");
  },
};

export const belongingsService = {
  list(caseId?: number): Promise<BackendBelonging[]> {
    return apiFetch<BackendBelonging[]>(caseId ? `/api/belongings?caseId=${caseId}` : "/api/belongings");
  },
  update(id: number, body: BelongingPayload): Promise<BackendBelonging> {
    return apiFetch<BackendBelonging>(`/api/belongings/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
};

export const trafficService = {
  list(size = 100): Promise<PageResponse<BackendTrafficReport>> {
    return apiFetch<PageResponse<BackendTrafficReport>>(`/api/traffic-reports?size=${size}`);
  },
  verifyRegistry(plate: string, licenseNo: string): Promise<TrafficVerificationResponse> {
    const params = new URLSearchParams();
    if (plate.trim()) params.set("plate", plate.trim().toUpperCase());
    if (licenseNo.trim()) params.set("licenseNo", licenseNo.trim().toUpperCase());
    return apiFetch<TrafficVerificationResponse>(`/api/traffic-reports/verify?${params.toString()}`);
  },
};

export const civilService = {
  list(size = 100): Promise<PageResponse<BackendCivilCase>> {
    return apiFetch<PageResponse<BackendCivilCase>>(`/api/civil-cases?size=${size}`);
  },
  create(body: CivilCasePayload): Promise<BackendCivilCase> {
    return apiFetch<BackendCivilCase>("/api/civil-cases", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  update(id: number, body: CivilCasePayload): Promise<BackendCivilCase> {
    return apiFetch<BackendCivilCase>(`/api/civil-cases/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
  delete(id: number): Promise<void> {
    return apiFetch<void>(`/api/civil-cases/${id}`, { method: "DELETE" });
  },
};

export const dormantService = {
  list(size = 100): Promise<PageResponse<BackendDormantCase>> {
    return apiFetch<PageResponse<BackendDormantCase>>(`/api/dormant-cases?size=${size}`);
  },
  delete(id: number): Promise<void> {
    return apiFetch<void>(`/api/dormant-cases/${id}`, { method: "DELETE" });
  },
};
