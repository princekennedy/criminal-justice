export type ToastType = "success" | "info" | "warning" | "danger";

export interface Officer {
  name: string;
  badge: string;
  role: string;
  unit: string;
  photo: string | null;
  status: string;
  clockedIn: boolean;
  onBreak: boolean;
  shiftSeconds: number;
  apiId?: number;
  username?: string;
  email?: string;
  departmentId?: number | null;
  departmentName?: string | null;
  roles?: string[];
  permissions?: string[];
}

export interface BackendUser {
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
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: BackendUser;
}

export interface OfficerRosterEntry {
  id: string;
  apiId?: number;
  name: string;
  badge: string;
  unit: string;
  activeCases: number;
  status: string;
}

export interface CaseRecord {
  id: string;
  apiId?: number;
  type: string;
  source: string;
  date: string;
  location: string;
  arrestStatus: string;
  appearanceDate: string;
  prosecutor: string;
  defenseLawyer: string;
  assignedTeam: string;
  department: string;
  statement: string;
  files: string[];
  recordedBy: string;
}

export interface PriorArrest {
  date: string;
  charge: string;
  outcome: string;
}

export interface BiometricFingerprint {
  captured: boolean;
  hash: string;
}
export interface BiometricFacial {
  captured: boolean;
  score: string;
}
export interface BiometricVoice {
  captured: boolean;
  id: string;
}
export interface BiometricDna {
  captured: boolean;
  kit: string;
}

export interface Suspect {
  id: string;
  apiId?: number;
  apiCaseId?: number;
  caseId: string;
  name: string;
  idNumber: string;
  dob: string;
  nextOfKin: string;
  photo: string | null;
  priorArrests: PriorArrest[];
  biometrics: {
    fingerprint: BiometricFingerprint;
    facial: BiometricFacial;
    voice: BiometricVoice;
    dna: BiometricDna;
  };
}

export interface Victim {
  id: string;
  apiId?: number;
  apiCaseId?: number;
  caseId: string;
  role: string;
  name: string;
  idNumber: string;
  nextOfKin: string;
  photo: string | null;
  statement: string;
}

export interface EvidenceItem {
  id: string;
  apiId?: number;
  apiCaseId?: number;
  caseId: string;
  desc: string;
  bin: string;
  status: string;
}

export interface Belonging {
  id: string;
  apiId?: number;
  apiCaseId?: number;
  caseId: string;
  suspect: string;
  item: string;
  bin: string;
  status: string;
  returnedAt: string | null;
}

export interface TrafficReport {
  id: string;
  apiId?: number;
  date: string;
  location: string;
  plate: string;
  regStatus: string;
  licenseNo: string;
  licenseStatus: string;
  victimStatement: string;
  faultStatement: string;
  hospitalFiles: string[];
  scenePhotos: string[];
  court: string;
  judge: string;
  lawyers: string;
  settlement: string;
  insuranceStatus: string;
}

export interface TrafficVerification {
  found: boolean;
  plate: string;
  licenseNo: string;
  regStatus: string | null;
  licenseStatus: string | null;
  reportRef: string | null;
  location: string | null;
  reportDate: string | null;
}

export interface CivilCase {
  id: string;
  apiId?: number;
  category: string;
  title: string;
  parties: string;
  ref: string;
  registrar: string;
  status: string;
  details: string;
}

export interface DormantCase {
  id: string;
  apiId?: number;
  title: string;
  daysInactive: number;
  lastActivity: string;
  missing: string;
  assignedTo: string;
  severity: string;
}

export interface BoardMember {
  id: string;
  apiId?: number;
  name: string;
  role: string;
  approved: boolean;
}

export interface CloudVaultItem {
  id: string;
  apiId?: number;
  originalId: string;
  title: string;
  sourceModule: string;
  deletedBy: string;
  approvedBy: string;
  deletedAt: string;
  type: string;
}

export interface AuditEntry {
  apiId?: number;
  action: string;
  target: string;
  recordedBy: string;
  approvedBy: string;
  deletedBy: string;
  source: string;
  time: string;
}

export interface FieldLog {
  officer: string;
  location: string;
  coords: string;
  time: string;
  latitude?: number;
  longitude?: number;
}

export interface AdminUser {
  id: number;
  username: string;
  email?: string;
  fullName: string | null;
  badgeId: string | null;
  unit: string | null;
  photoUrl: string | null;
  active: boolean;
  departmentId?: number | null;
  departmentName?: string | null;
  roles: { id: number; code: string; name: string }[];
  createdAt?: string | null;
}

export interface AdminRole {
  id: number;
  code: string;
  name: string;
  description: string | null;
  permissions: { id: number; code: string; description: string | null }[];
}

export interface AdminPermission {
  id: number;
  code: string;
  description: string | null;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string | null;
  phone?: string | null;
  email?: string | null;
  active: boolean;
  createdAt?: string | null;
}

export interface AppSetting {
  key: string;
  value: string;
  description?: string | null;
  updatedAt?: string | null;
}

export interface DocumentMeta {
  id: number;
  entityType: string;
  entityId: number;
  fileName: string;
  contentType: string | null;
  sizeBytes: number | null;
  checksum?: string | null;
  uploadedBy: string | null;
  createdAt: string | null;
}

export interface TaskItem {
  id: number;
  entityType: string;
  entityId: number;
  title: string;
  description: string | null;
  status: string;
  priority: string | null;
  assignedTo: string | null;
  dueDate: string | null;
}

export type BiometricType = "fingerprint" | "facial" | "voice" | "dna";

export type ModalState =
  | { type: "confirmDelete"; caseId: string; title: string; sourceModule: string }
  | { type: "civil" }
  | null;

export interface PortalState {
  officer: Officer;
  officersRoster: OfficerRosterEntry[];
  cases: CaseRecord[];
  suspects: Suspect[];
  victims: Victim[];
  evidence: EvidenceItem[];
  belongings: Belonging[];
  trafficReports: TrafficReport[];
  civilCases: CivilCase[];
  dormantCases: DormantCase[];
  boardMembers: BoardMember[];
  pendingDeletionCaseId: string;
  cloudVault: CloudVaultItem[];
  auditLog: AuditEntry[];
  fieldLogs: FieldLog[];
  settings: AppSetting[];
}

export interface AdminData {
  users: AdminUser[];
  roles: AdminRole[];
  permissions: AdminPermission[];
  departments: Department[];
  loading: boolean;
}
