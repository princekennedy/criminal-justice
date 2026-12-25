export type DirectoryOfficer = {
  id: number;
  fullName: string | null;
  badgeId: string | null;
  unit: string | null;
  departmentName: string | null;
  roles: string[];
  active: boolean;
};

export type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export type LoginResponse = {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: {
    id: number;
    username: string;
    email: string;
    fullName: string | null;
    badgeId: string | null;
    unit: string | null;
    photoUrl: string | null;
    departmentId: number | null;
    departmentName: string | null;
    roles: string[];
    permissions: string[];
  };
};

export type CaseResponse = {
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
};

export type CaseRequest = {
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
};

export type SuspectResponse = {
  id: number;
  refNumber: string | null;
  caseId: number;
  name: string;
  idNumber: string | null;
  dob: string | null;
  nextOfKin: string | null;
  photoUrl: string | null;
  biometrics: Record<string, unknown> | null;
  priorArrests: {
    id: number;
    arrestDate: string | null;
    charge: string | null;
    outcome: string | null;
  }[];
  createdAt: string | null;
};

export type SuspectRequest = {
  refNumber?: string | null;
  caseId: number;
  name: string;
  idNumber?: string | null;
  dob?: string | null;
  nextOfKin?: string | null;
  photoUrl?: string | null;
  biometrics?: Record<string, unknown> | null;
  priorArrests?: { arrestDate?: string | null; charge?: string | null; outcome?: string | null }[];
};

export type VictimResponse = {
  id: number;
  refNumber: string | null;
  caseId: number;
  role: "VICTIM" | "WITNESS";
  name: string;
  idNumber: string | null;
  nextOfKin: string | null;
  photoUrl: string | null;
  statement: string | null;
  createdAt: string | null;
};

export type VictimRequest = {
  refNumber?: string | null;
  caseId: number;
  role?: "VICTIM" | "WITNESS";
  name: string;
  idNumber?: string | null;
  nextOfKin?: string | null;
  photoUrl?: string | null;
  statement?: string | null;
};

export type EvidenceResponse = {
  id: number;
  refNumber: string | null;
  caseId: number;
  description: string;
  storageBin: string | null;
  status: string | null;
  createdAt: string | null;
};

export type EvidenceRequest = {
  refNumber?: string | null;
  caseId: number;
  description: string;
  storageBin?: string | null;
  status?: string | null;
};

export type BelongingResponse = {
  id: number;
  refNumber: string | null;
  caseId: number;
  suspectName: string | null;
  item: string;
  storageBin: string | null;
  status: string | null;
  returnedAt: string | null;
  createdAt: string | null;
};

export type BelongingRequest = {
  refNumber?: string | null;
  caseId: number;
  suspectName?: string | null;
  item: string;
  storageBin?: string | null;
  status?: string | null;
  returnedAt?: string | null;
};

export type TrafficReportResponse = {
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
};

export type TrafficReportRequest = Partial<Omit<TrafficReportResponse, "id" | "createdAt">>;

export type CivilCaseResponse = {
  id: number;
  refNumber: string;
  category: string;
  title: string;
  parties: string | null;
  registrar: string | null;
  status: string | null;
  details: string | null;
  createdAt: string | null;
};

export type CivilCaseRequest = {
  refNumber?: string | null;
  category: string;
  title: string;
  parties?: string | null;
  registrar?: string | null;
  status?: string | null;
  details?: string | null;
};

export type DormantCaseResponse = {
  id: number;
  refNumber: string | null;
  title: string;
  daysInactive: number;
  lastActivity: string | null;
  missingItem: string | null;
  assignedTo: string | null;
  severity: string | null;
  createdAt: string | null;
};

export type DormantCaseRequest = {
  refNumber?: string | null;
  title: string;
  daysInactive?: number;
  lastActivity?: string | null;
  missingItem?: string | null;
  assignedTo?: string | null;
  severity?: string | null;
};

export type BoardMemberResponse = {
  id: number;
  name: string;
  role: string | null;
  approved: boolean;
  createdAt: string | null;
};

export type AuditLogResponse = {
  id: number;
  action: string;
  target: string | null;
  recordedBy: string | null;
  approvedBy: string | null;
  deletedBy: string | null;
  source: string | null;
  logTime: string | null;
  createdAt: string | null;
};

export type AuditLogRequest = {
  action: string;
  target?: string | null;
  recordedBy?: string | null;
  approvedBy?: string | null;
  deletedBy?: string | null;
  source?: string | null;
  logTime?: string | null;
};

export type FieldLogResponse = {
  id: number;
  officerName: string;
  location: string;
  latitude: number;
  longitude: number;
  checkedAt: string;
  createdAt: string | null;
};

export type FieldLogRequest = {
  officerName: string;
  location: string;
  latitude: number;
  longitude: number;
  checkedAt?: string | null;
};

export type VaultResponse = {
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
};

export type VaultRequest = {
  vaultRef?: string | null;
  originalId?: string | null;
  title: string;
  sourceModule?: string | null;
  payload?: Record<string, unknown> | null;
  deletedByName?: string | null;
  approvedByName?: string | null;
  vaultDeletedAt?: string | null;
};

export type DocumentResponse = {
  id: number;
  entityType: string;
  entityId: number;
  fileName: string;
  contentType: string | null;
  sizeBytes: number | null;
  checksum: string | null;
  uploadedBy: string | null;
  createdAt: string | null;
};

export type TaskResponse = {
  id: number;
  entityType: string;
  entityId: number;
  title: string;
  description: string | null;
  status: "OPEN" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | null;
  assignedTo: string | null;
  dueDate: string | null;
  createdAt: string | null;
};

export type TaskRequest = {
  entityType: string;
  entityId: number;
  title: string;
  description?: string | null;
  status?: "OPEN" | "IN_PROGRESS" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | null;
  assignedToId?: number | null;
  dueDate?: string | null;
};

export type AdminUserResponse = {
  id: number;
  username: string;
  email: string;
  fullName: string | null;
  badgeId: string | null;
  unit: string | null;
  photoUrl: string | null;
  departmentId: number | null;
  departmentName: string | null;
  active: boolean;
  roles: AdminRoleResponse[];
  createdAt: string | null;
};

export type AdminUserRequest = {
  username: string;
  email: string;
  password?: string | null;
  fullName?: string | null;
  badgeId?: string | null;
  unit?: string | null;
  photoUrl?: string | null;
  departmentId?: number | null;
  active?: boolean;
  roleIds?: number[];
};

export type AdminUserUpdateRequest = Partial<Omit<AdminUserRequest, "username" | "password">>;

export type AdminRoleResponse = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  permissions: { id: number; code: string; description: string | null }[];
};

export type AdminRoleRequest = {
  code: string;
  name: string;
  description?: string | null;
  permissionIds?: number[];
};

export type AdminRoleUpdateRequest = {
  name?: string | null;
  description?: string | null;
  permissionIds?: number[];
};

export type DepartmentResponse = {
  id: number;
  name: string;
  code: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  active: boolean;
  createdAt: string | null;
};

export type DepartmentRequest = {
  name: string;
  code: string;
  description?: string | null;
  phone?: string | null;
  email?: string | null;
  active?: boolean;
};

export type SettingResponse = {
  key: string;
  value: string;
  description: string | null;
  updatedAt: string | null;
};

export function getApiUrl(): string {
  if (typeof window !== "undefined") {
    const runtime = (window as Window & { __ENV__?: { API_URL?: string } }).__ENV__?.API_URL;
    return runtime || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  }
  return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
}

const TOKEN_KEY = "shieldops-access-token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  formData?: FormData;
  signal?: AbortSignal;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(`${getApiUrl().replace(/\/$/, "")}${path}`, {
      method: options.method ?? "GET",
      headers,
      body,
      signal: options.signal,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the ShieldOps API. Check that the backend is running.");
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const problem = await response.json();
      if (typeof problem?.detail === "string") message = problem.detail;
      else if (typeof problem?.title === "string") message = problem.title;
    } catch {
      if (response.status === 401) message = "Session expired. Please sign in again.";
      else if (response.status === 403) message = "You do not have permission for this action.";
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

const qs = (params: Record<string, string | number | undefined | null>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const str = search.toString();
  return str ? `?${str}` : "";
};

const pageParams = (page = 0, size = 500) => qs({ page, size });

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<LoginResponse>("/api/auth/login", { method: "POST", body: { email, password } }),
    me: () => request<LoginResponse["user"]>("/api/auth/me"),
  },
  directory: () => request<DirectoryOfficer[]>("/api/users/directory"),
  cases: {
    list: () => request<Page<CaseResponse>>(`/api/cases${pageParams()}`),
    create: (body: CaseRequest) => request<CaseResponse>("/api/cases", { method: "POST", body }),
    update: (id: number, body: CaseRequest) =>
      request<CaseResponse>(`/api/cases/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/cases/${id}`, { method: "DELETE" }),
  },
  suspects: {
    list: () => request<SuspectResponse[]>("/api/suspects"),
    create: (body: SuspectRequest) => request<SuspectResponse>("/api/suspects", { method: "POST", body }),
    update: (id: number, body: SuspectRequest) =>
      request<SuspectResponse>(`/api/suspects/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/suspects/${id}`, { method: "DELETE" }),
  },
  victims: {
    list: () => request<VictimResponse[]>("/api/victims"),
    create: (body: VictimRequest) => request<VictimResponse>("/api/victims", { method: "POST", body }),
    update: (id: number, body: VictimRequest) =>
      request<VictimResponse>(`/api/victims/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/victims/${id}`, { method: "DELETE" }),
  },
  evidence: {
    list: () => request<EvidenceResponse[]>("/api/evidence"),
    create: (body: EvidenceRequest) => request<EvidenceResponse>("/api/evidence", { method: "POST", body }),
    update: (id: number, body: EvidenceRequest) =>
      request<EvidenceResponse>(`/api/evidence/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/evidence/${id}`, { method: "DELETE" }),
  },
  belongings: {
    list: () => request<BelongingResponse[]>("/api/belongings"),
    create: (body: BelongingRequest) =>
      request<BelongingResponse>("/api/belongings", { method: "POST", body }),
    update: (id: number, body: BelongingRequest) =>
      request<BelongingResponse>(`/api/belongings/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/belongings/${id}`, { method: "DELETE" }),
  },
  trafficReports: {
    list: () => request<Page<TrafficReportResponse>>(`/api/traffic-reports${pageParams()}`),
    create: (body: TrafficReportRequest) =>
      request<TrafficReportResponse>("/api/traffic-reports", { method: "POST", body }),
    update: (id: number, body: TrafficReportRequest) =>
      request<TrafficReportResponse>(`/api/traffic-reports/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/traffic-reports/${id}`, { method: "DELETE" }),
  },
  civilCases: {
    list: () => request<Page<CivilCaseResponse>>(`/api/civil-cases${pageParams()}`),
    create: (body: CivilCaseRequest) =>
      request<CivilCaseResponse>("/api/civil-cases", { method: "POST", body }),
    update: (id: number, body: CivilCaseRequest) =>
      request<CivilCaseResponse>(`/api/civil-cases/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/civil-cases/${id}`, { method: "DELETE" }),
  },
  dormantCases: {
    list: () => request<Page<DormantCaseResponse>>(`/api/dormant-cases${pageParams()}`),
    create: (body: DormantCaseRequest) =>
      request<DormantCaseResponse>("/api/dormant-cases", { method: "POST", body }),
    update: (id: number, body: DormantCaseRequest) =>
      request<DormantCaseResponse>(`/api/dormant-cases/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/dormant-cases/${id}`, { method: "DELETE" }),
  },
  boardMembers: {
    list: () => request<Page<BoardMemberResponse>>(`/api/board-members${pageParams()}`),
    create: (body: { name: string; role?: string | null; approved?: boolean }) =>
      request<BoardMemberResponse>("/api/board-members", { method: "POST", body }),
    update: (id: number, body: { name: string; role?: string | null; approved?: boolean }) =>
      request<BoardMemberResponse>(`/api/board-members/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/board-members/${id}`, { method: "DELETE" }),
  },
  auditLogs: {
    list: () => request<Page<AuditLogResponse>>(`/api/audit-logs${pageParams()}`),
    create: (body: AuditLogRequest) =>
      request<AuditLogResponse>("/api/audit-logs", { method: "POST", body }),
  },
  fieldLogs: {
    list: () => request<Page<FieldLogResponse>>(`/api/field-logs${pageParams()}`),
    create: (body: FieldLogRequest) =>
      request<FieldLogResponse>("/api/field-logs", { method: "POST", body }),
    remove: (id: number) => request<void>(`/api/field-logs/${id}`, { method: "DELETE" }),
  },
  vault: {
    list: () => request<Page<VaultResponse>>(`/api/vault${pageParams()}`),
    create: (body: VaultRequest) => request<VaultResponse>("/api/vault", { method: "POST", body }),
    update: (id: number, body: VaultRequest) =>
      request<VaultResponse>(`/api/vault/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/vault/${id}`, { method: "DELETE" }),
  },
  documents: {
    list: (entityType: string, entityId: number) =>
      request<DocumentResponse[]>(`/api/documents${qs({ entityType, entityId })}`),
    upload: (entityType: string, entityId: number, file: File) => {
      const formData = new FormData();
      formData.append("entityType", entityType);
      formData.append("entityId", String(entityId));
      formData.append("file", file);
      return request<DocumentResponse>("/api/documents", { method: "POST", formData });
    },
    downloadUrl: (id: number) => `${getApiUrl().replace(/\/$/, "")}/api/documents/${id}/download`,
    remove: (id: number) => request<void>(`/api/documents/${id}`, { method: "DELETE" }),
  },
  tasks: {
    list: (entityType?: string, entityId?: number) =>
      request<TaskResponse[]>(`/api/tasks${qs({ entityType, entityId })}`),
    create: (body: TaskRequest) => request<TaskResponse>("/api/tasks", { method: "POST", body }),
    update: (id: number, body: TaskRequest) =>
      request<TaskResponse>(`/api/tasks/${id}`, { method: "PUT", body }),
    remove: (id: number) => request<void>(`/api/tasks/${id}`, { method: "DELETE" }),
  },
  admin: {
    users: {
      list: () => request<Page<AdminUserResponse>>(`/api/admin/users${pageParams()}`),
      create: (body: AdminUserRequest) =>
        request<AdminUserResponse>("/api/admin/users", { method: "POST", body }),
      update: (id: number, body: AdminUserUpdateRequest) =>
        request<AdminUserResponse>(`/api/admin/users/${id}`, { method: "PUT", body }),
      assignRoles: (id: number, roleIds: number[]) =>
        request<AdminUserResponse>(`/api/admin/users/${id}/roles`, { method: "PUT", body: roleIds }),
      remove: (id: number) => request<void>(`/api/admin/users/${id}`, { method: "DELETE" }),
    },
    roles: {
      list: () => request<AdminRoleResponse[]>("/api/admin/roles"),
      create: (body: AdminRoleRequest) =>
        request<AdminRoleResponse>("/api/admin/roles", { method: "POST", body }),
      update: (id: number, body: AdminRoleUpdateRequest) =>
        request<AdminRoleResponse>(`/api/admin/roles/${id}`, { method: "PUT", body }),
    },
    permissions: () =>
      request<{ id: number; code: string; description: string | null }[]>("/api/admin/permissions"),
    departments: {
      list: () => request<Page<DepartmentResponse>>(`/api/admin/departments${pageParams()}`),
      create: (body: DepartmentRequest) =>
        request<DepartmentResponse>("/api/admin/departments", { method: "POST", body }),
      update: (id: number, body: Partial<DepartmentRequest>) =>
        request<DepartmentResponse>(`/api/admin/departments/${id}`, { method: "PUT", body }),
      remove: (id: number) => request<void>(`/api/admin/departments/${id}`, { method: "DELETE" }),
    },
    settings: {
      list: () => request<SettingResponse[]>("/api/settings"),
      upsert: (key: string, value: string, description?: string | null) =>
        request<SettingResponse>(`/api/admin/settings/${encodeURIComponent(key)}`, {
          method: "PUT",
          body: { value, description },
        }),
    },
  },
};

export const getAccessToken = getToken;
export const setAccessToken = setToken;
export const clearAccessToken = clearToken;
export const authApi = api.auth;
