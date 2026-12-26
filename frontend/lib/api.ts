import type {
  AdminPermission,
  AdminRole,
  AdminUser,
  BackendUser,
  Department,
  LoginResponse,
} from "./types";

const TOKEN_KEY = "shieldops-access-token";

export function getApiUrl(): string {
  if (typeof window !== "undefined") {
    const runtime = (window as Window & { __ENV__?: { API_URL?: string } }).__ENV__?.API_URL;
    return runtime || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  }
  return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAccessToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export function unwrapList<T>(data: PageResponse<T> | { content: T[] } | T[]): T[] {
  return Array.isArray(data) ? data : data.content ?? [];
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  auth = true
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${getApiUrl()}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("json")) {
        const body = (await res.json()) as {
          detail?: string;
          message?: string;
          error?: string;
          title?: string;
        };
        message = body.detail || body.message || body.error || body.title || message;
      } else {
        const text = await res.text();
        if (text) message = text;
      }
    } catch {
      // keep default message
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

/* ---------- Auth ---------- */

export const authApi = {
  login(email: string, password: string): Promise<LoginResponse> {
    return apiFetch<LoginResponse>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false
    );
  },

  me(): Promise<BackendUser> {
    return apiFetch<BackendUser>("/api/auth/me");
  },
};

/* ---------- Backend DTOs ---------- */

export interface BackendCase {
  id: number;
  refNumber: string;
  type: string;
  source: string | null;
  arrestStatus: string | null;
  location: string | null;
  appearanceDate: string | null;
  prosecutor: string | null;
  defenseLawyer: string | null;
  assignedTeam: string | null;
  department: string | null;
  statement: string | null;
  recordedBy: string | null;
  createdAt: string | null;
}

export interface CasePayload {
  refNumber?: string | null;
  type: string;
  source?: string | null;
  arrestStatus?: string | null;
  location?: string | null;
  appearanceDate?: string | null;
  prosecutor?: string | null;
  defenseLawyer?: string | null;
  assignedTeam?: string | null;
  department?: string | null;
  statement?: string | null;
  recordedBy?: string | null;
}

export interface BackendPriorArrest {
  id?: number;
  arrestDate: string | null;
  charge: string | null;
  outcome: string | null;
}

export interface BackendSuspect {
  id: number;
  refNumber: string | null;
  caseId: number;
  name: string;
  idNumber: string | null;
  dob: string | null;
  nextOfKin: string | null;
  photoUrl: string | null;
  biometrics: Record<string, unknown> | null;
  priorArrests: BackendPriorArrest[];
  createdAt: string | null;
}

export interface SuspectPayload {
  refNumber?: string | null;
  caseId: number;
  name: string;
  idNumber?: string | null;
  dob?: string | null;
  nextOfKin?: string | null;
  photoUrl?: string | null;
  biometrics?: Record<string, unknown> | null;
  priorArrests?: { arrestDate: string | null; charge: string | null; outcome: string | null }[];
}

export interface BackendVictim {
  id: number;
  refNumber: string | null;
  caseId: number;
  role: "VICTIM" | "WITNESS" | string;
  name: string;
  idNumber: string | null;
  nextOfKin: string | null;
  photoUrl: string | null;
  statement: string | null;
  createdAt: string | null;
}

export interface BackendEvidence {
  id: number;
  refNumber: string | null;
  caseId: number;
  description: string;
  storageBin: string | null;
  status: string | null;
  createdAt: string | null;
}

export interface BackendBelonging {
  id: number;
  refNumber: string | null;
  caseId: number;
  suspectName: string | null;
  item: string;
  storageBin: string | null;
  status: string | null;
  returnedAt: string | null;
  createdAt: string | null;
}

export interface BackendTrafficReport {
  id: number;
  refNumber: string;
  reportDate: string | null;
  location: string | null;
  plate: string | null;
  regStatus: string | null;
  licenseNo: string | null;
  licenseStatus: string | null;
  victimStatement: string | null;
  faultStatement: string | null;
  hospitalFiles: string[] | null;
  scenePhotos: string[] | null;
  court: string | null;
  judge: string | null;
  lawyers: string | null;
  settlement: string | null;
  insuranceStatus: string | null;
  createdAt: string | null;
}

export interface BackendCivilCase {
  id: number;
  refNumber: string;
  category: string;
  title: string;
  parties: string | null;
  registrar: string | null;
  status: string | null;
  details: string | null;
  createdAt: string | null;
}

export interface CivilCasePayload {
  refNumber?: string | null;
  category: string;
  title: string;
  parties?: string | null;
  registrar?: string | null;
  status?: string | null;
  details?: string | null;
}

export interface BackendDormantCase {
  id: number;
  refNumber: string | null;
  title: string;
  daysInactive: number;
  lastActivity: string | null;
  missingItem: string | null;
  assignedTo: string | null;
  severity: string | null;
  createdAt: string | null;
}

export interface BackendFieldLog {
  id: number;
  officerName: string;
  location: string;
  latitude: number;
  longitude: number;
  checkedAt: string;
  createdAt: string | null;
}

export interface BackendBoardMember {
  id: number;
  name: string;
  role: string | null;
  approved: boolean;
  createdAt: string | null;
}

export interface BackendVaultItem {
  id: number;
  vaultRef: string;
  originalId: string | null;
  title: string;
  sourceModule: string | null;
  payload: Record<string, unknown> | null;
  deletedByName: string | null;
  approvedByName: string | null;
  vaultDeletedAt: string | null;
  createdAt: string | null;
}

export interface BackendAuditLog {
  id: number;
  action: string;
  target: string | null;
  recordedBy: string | null;
  approvedBy: string | null;
  deletedBy: string | null;
  source: string | null;
  logTime: string | null;
  createdAt: string | null;
}

export interface BackendUserDirectoryEntry {
  id: number;
  fullName: string | null;
  badgeId: string | null;
  unit: string | null;
  departmentName: string | null;
  roles: string[];
  active: boolean;
}

/* ---------- Domain API clients ---------- */

export const casesApi = {
  list: (size = 100) => apiFetch<PageResponse<BackendCase>>(`/api/cases?size=${size}`),
  create: (body: CasePayload) =>
    apiFetch<BackendCase>("/api/cases", { method: "POST", body: JSON.stringify(body) }),
  update: (id: number, body: CasePayload) =>
    apiFetch<BackendCase>(`/api/cases/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id: number) => apiFetch<void>(`/api/cases/${id}`, { method: "DELETE" }),
};

export const suspectsApi = {
  list: (caseId?: number) =>
    apiFetch<BackendSuspect[]>(caseId ? `/api/suspects?caseId=${caseId}` : "/api/suspects"),
  create: (body: SuspectPayload) =>
    apiFetch<BackendSuspect>("/api/suspects", { method: "POST", body: JSON.stringify(body) }),
  update: (id: number, body: SuspectPayload) =>
    apiFetch<BackendSuspect>(`/api/suspects/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id: number) => apiFetch<void>(`/api/suspects/${id}`, { method: "DELETE" }),
};

export const victimsApi = {
  list: (caseId?: number) =>
    apiFetch<BackendVictim[]>(caseId ? `/api/victims?caseId=${caseId}` : "/api/victims"),
};

export const evidenceApi = {
  list: (caseId?: number) =>
    apiFetch<BackendEvidence[]>(caseId ? `/api/evidence?caseId=${caseId}` : "/api/evidence"),
};

export const belongingsApi = {
  list: (caseId?: number) =>
    apiFetch<BackendBelonging[]>(caseId ? `/api/belongings?caseId=${caseId}` : "/api/belongings"),
  update: (
    id: number,
    body: {
      refNumber?: string | null;
      caseId: number;
      suspectName?: string | null;
      item: string;
      storageBin?: string | null;
      status?: string | null;
      returnedAt?: string | null;
    }
  ) =>
    apiFetch<BackendBelonging>(`/api/belongings/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
};

export const trafficApi = {
  list: (size = 100) =>
    apiFetch<PageResponse<BackendTrafficReport>>(`/api/traffic-reports?size=${size}`),
};

export const civilApi = {
  list: (size = 100) =>
    apiFetch<PageResponse<BackendCivilCase>>(`/api/civil-cases?size=${size}`),
  create: (body: CivilCasePayload) =>
    apiFetch<BackendCivilCase>("/api/civil-cases", { method: "POST", body: JSON.stringify(body) }),
  update: (id: number, body: CivilCasePayload) =>
    apiFetch<BackendCivilCase>(`/api/civil-cases/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  delete: (id: number) => apiFetch<void>(`/api/civil-cases/${id}`, { method: "DELETE" }),
};

export const dormantApi = {
  list: (size = 100) =>
    apiFetch<PageResponse<BackendDormantCase>>(`/api/dormant-cases?size=${size}`),
  delete: (id: number) => apiFetch<void>(`/api/dormant-cases/${id}`, { method: "DELETE" }),
};

export const fieldLogsApi = {
  list: (size = 100) =>
    apiFetch<PageResponse<BackendFieldLog>>(`/api/field-logs?size=${size}`),
  create: (body: {
    officerName: string;
    location: string;
    latitude: number;
    longitude: number;
    checkedAt?: string;
  }) =>
    apiFetch<BackendFieldLog>("/api/field-logs", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const boardApi = {
  list: (size = 100) =>
    apiFetch<PageResponse<BackendBoardMember>>(`/api/board-members?size=${size}`),
  update: (id: number, body: { name: string; role?: string | null; approved: boolean }) =>
    apiFetch<BackendBoardMember>(`/api/board-members/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
};

export const vaultApi = {
  list: (size = 100) => apiFetch<PageResponse<BackendVaultItem>>(`/api/vault?size=${size}`),
  create: (body: {
    vaultRef?: string | null;
    originalId?: string | null;
    title: string;
    sourceModule?: string | null;
    payload?: Record<string, unknown> | null;
    deletedByName?: string | null;
    approvedByName?: string | null;
    vaultDeletedAt?: string | null;
  }) =>
    apiFetch<BackendVaultItem>("/api/vault", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  delete: (id: number) => apiFetch<void>(`/api/vault/${id}`, { method: "DELETE" }),
};

export const auditApi = {
  list: (size = 100) =>
    apiFetch<PageResponse<BackendAuditLog>>(`/api/audit-logs?size=${size}&sort=createdAt,desc`),
  create: (body: {
    action: string;
    target?: string | null;
    recordedBy?: string | null;
    approvedBy?: string | null;
    deletedBy?: string | null;
    source?: string | null;
    logTime?: string | null;
  }) =>
    apiFetch<BackendAuditLog>("/api/audit-logs", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const directoryApi = {
  officers: () => apiFetch<BackendUserDirectoryEntry[]>("/api/users/directory"),
};

export const adminApi = {
  listUsers: (size = 100) =>
    apiFetch<PageResponse<AdminUser>>(`/api/admin/users?size=${size}`),
  createUser: (body: {
    username: string;
    email: string;
    password: string;
    fullName?: string | null;
    badgeId?: string | null;
    unit?: string | null;
    departmentId?: number | null;
    active?: boolean;
    roleIds?: number[];
  }) =>
    apiFetch<AdminUser>("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateUser: (
    id: number,
    body: {
      email?: string | null;
      fullName?: string | null;
      badgeId?: string | null;
      unit?: string | null;
      departmentId?: number | null;
      active?: boolean;
      roleIds?: number[];
    }
  ) =>
    apiFetch<AdminUser>(`/api/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  deleteUser: (id: number) =>
    apiFetch<void>(`/api/admin/users/${id}`, { method: "DELETE" }),
  listRoles: () => apiFetch<AdminRole[]>("/api/admin/roles"),
  listPermissions: () => apiFetch<AdminPermission[]>("/api/admin/permissions"),
  listDepartments: (size = 100) =>
    apiFetch<PageResponse<Department>>(`/api/admin/departments?size=${size}`),
  createDepartment: (body: {
    name: string;
    code: string;
    description?: string | null;
    phone?: string | null;
    email?: string | null;
    active?: boolean;
  }) =>
    apiFetch<Department>("/api/admin/departments", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteDepartment: (id: number) =>
    apiFetch<void>(`/api/admin/departments/${id}`, { method: "DELETE" }),
};
