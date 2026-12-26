/* Backend DTOs and request payloads — shared by services and context */

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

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

export interface BelongingPayload {
  refNumber?: string | null;
  caseId: number;
  suspectName?: string | null;
  item: string;
  storageBin?: string | null;
  status?: string | null;
  returnedAt?: string | null;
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

export interface TrafficVerificationResponse {
  found: boolean;
  plate: string;
  licenseNo: string;
  regStatus: string | null;
  licenseStatus: string | null;
  reportRef: string | null;
  location: string | null;
  reportDate: string | null;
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

export interface UserCreatePayload {
  username: string;
  email: string;
  password: string;
  fullName?: string | null;
  badgeId?: string | null;
  unit?: string | null;
  photoUrl?: string | null;
  departmentId?: number | null;
  active?: boolean;
  roleIds?: number[];
}

export interface UserUpdatePayload {
  email?: string | null;
  fullName?: string | null;
  badgeId?: string | null;
  unit?: string | null;
  photoUrl?: string | null;
  departmentId?: number | null;
  active?: boolean;
  roleIds?: number[];
}

export interface RoleCreatePayload {
  code: string;
  name: string;
  description?: string | null;
  permissionIds?: number[];
}

export interface RoleUpdatePayload {
  name?: string;
  description?: string | null;
  permissionIds?: number[];
}

export interface DepartmentPayload {
  name: string;
  code: string;
  description?: string | null;
  phone?: string | null;
  email?: string | null;
  active?: boolean;
}

export interface DepartmentUpdatePayload {
  name?: string;
  code?: string;
  description?: string | null;
  phone?: string | null;
  email?: string | null;
  active?: boolean;
}

export interface SettingResponse {
  key: string;
  value: string;
  description: string | null;
  updatedAt: string | null;
}

export interface SettingUpdatePayload {
  value: string;
  description?: string | null;
}

export interface DocumentResponse {
  id: number;
  entityType: string;
  entityId: number;
  fileName: string;
  contentType: string | null;
  sizeBytes: number | null;
  checksum: string | null;
  uploadedBy: string | null;
  createdAt: string | null;
}
