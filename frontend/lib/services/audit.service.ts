import { apiFetch } from "./http";
import type {
  BackendAuditLog,
  BackendBoardMember,
  BackendFieldLog,
  BackendUserDirectoryEntry,
  BackendVaultItem,
  PageResponse,
} from "@/lib/types";

export const fieldLogsService = {
  list(size = 100): Promise<PageResponse<BackendFieldLog>> {
    return apiFetch<PageResponse<BackendFieldLog>>(`/api/field-logs?size=${size}`);
  },
  create(body: {
    officerName: string;
    location: string;
    latitude: number;
    longitude: number;
    checkedAt?: string;
  }): Promise<BackendFieldLog> {
    return apiFetch<BackendFieldLog>("/api/field-logs", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
};

export const boardService = {
  list(size = 100): Promise<PageResponse<BackendBoardMember>> {
    return apiFetch<PageResponse<BackendBoardMember>>(`/api/board-members?size=${size}`);
  },
  update(id: number, body: { name: string; role?: string | null; approved: boolean }): Promise<BackendBoardMember> {
    return apiFetch<BackendBoardMember>(`/api/board-members/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
};

export const vaultService = {
  list(size = 100): Promise<PageResponse<BackendVaultItem>> {
    return apiFetch<PageResponse<BackendVaultItem>>(`/api/vault?size=${size}`);
  },
  create(body: {
    vaultRef?: string | null;
    originalId?: string | null;
    title: string;
    sourceModule?: string | null;
    payload?: Record<string, unknown> | null;
    deletedByName?: string | null;
    approvedByName?: string | null;
    vaultDeletedAt?: string | null;
  }): Promise<BackendVaultItem> {
    return apiFetch<BackendVaultItem>("/api/vault", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  delete(id: number): Promise<void> {
    return apiFetch<void>(`/api/vault/${id}`, { method: "DELETE" });
  },
};

export const auditService = {
  list(size = 100): Promise<PageResponse<BackendAuditLog>> {
    return apiFetch<PageResponse<BackendAuditLog>>(`/api/audit-logs?size=${size}&sort=createdAt,desc`);
  },
  create(body: {
    action: string;
    target?: string | null;
    recordedBy?: string | null;
    approvedBy?: string | null;
    deletedBy?: string | null;
    source?: string | null;
    logTime?: string | null;
  }): Promise<BackendAuditLog> {
    return apiFetch<BackendAuditLog>("/api/audit-logs", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
};

export const directoryService = {
  officers(): Promise<BackendUserDirectoryEntry[]> {
    return apiFetch<BackendUserDirectoryEntry[]>("/api/users/directory");
  },
};
