import type {
  BelongingRequest,
  BelongingResponse,
  CaseRequest,
  CaseResponse,
  CivilCaseRequest,
  CivilCaseResponse,
  DirectoryOfficer,
  DormantCaseRequest,
  DormantCaseResponse,
  EvidenceRequest,
  EvidenceResponse,
  FieldLogResponse,
  SuspectRequest,
  SuspectResponse,
  TrafficReportRequest,
  TrafficReportResponse,
  VictimRequest,
  VictimResponse,
  AuditLogResponse,
  VaultResponse,
  BoardMemberResponse,
} from "./api";
import type {
  AuditEntry,
  Belonging,
  BoardMember,
  CaseRecord,
  CivilCase,
  CloudVaultItem,
  DormantCase,
  EvidenceItem,
  FieldLog,
  OfficerRosterEntry,
  PortalState,
  Suspect,
  TrafficReport,
  Victim,
} from "./types";

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", { dateStyle: "medium" });
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function str(value: unknown): string {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(str).filter(Boolean) : [];
}

function biometric(object: Record<string, unknown>, field: string) {
  const raw = record(object[field]);
  return {
    captured: raw.captured === true || Boolean(str(raw.hash || raw.score || raw.id || raw.kit || raw.capturedAt)),
    hash: str(raw.hash),
    score: str(raw.score),
    id: str(raw.id),
    kit: str(raw.kit),
    capturedAt: str(raw.capturedAt),
  };
}

export function mapCase(r: CaseResponse, files: string[] = []): CaseRecord {
  return {
    id: r.refNumber,
    apiId: r.id,
    type: r.type,
    source: r.source ?? "",
    date: formatDateTime(r.createdAt),
    location: r.location ?? "",
    arrestStatus: r.arrestStatus ?? "",
    appearanceDate: formatDateTime(r.appearanceDate),
    prosecutor: r.prosecutor ?? "",
    defenseLawyer: r.defenseLawyer ?? "",
    assignedTeam: r.assignedTeam ?? "",
    department: r.department ?? "",
    statement: r.statement ?? "",
    files,
    recordedBy: r.recordedBy ?? "",
  };
}

export function toCaseRequest(c: CaseRecord): CaseRequest {
  return {
    refNumber: c.id || undefined,
    type: c.type,
    source: c.source || null,
    arrestStatus: c.arrestStatus || null,
    location: c.location || null,
    appearanceDate: c.appearanceDate ? new Date(c.appearanceDate.replace(" ", "T")).toISOString() : null,
    prosecutor: c.prosecutor || null,
    defenseLawyer: c.defenseLawyer || null,
    assignedTeam: c.assignedTeam || null,
    department: c.department || null,
    statement: c.statement || null,
    recordedBy: c.recordedBy || null,
  };
}

export function mapSuspect(r: SuspectResponse, caseRef: string): Suspect {
  const bio = record(r.biometrics);
  const fp = biometric(bio, "fingerprint");
  const face = biometric(bio, "facial");
  const voice = biometric(bio, "voice");
  const dna = biometric(bio, "dna");
  return {
    id: r.refNumber || `SUS-${r.id}`,
    apiId: r.id,
    apiCaseId: r.caseId,
    caseId: caseRef,
    name: r.name,
    idNumber: r.idNumber ?? "",
    dob: r.dob ?? "",
    nextOfKin: r.nextOfKin ?? "",
    photo: r.photoUrl ?? null,
    priorArrests: r.priorArrests.map((p) => ({
      date: p.arrestDate ?? "",
      charge: p.charge ?? "",
      outcome: p.outcome ?? "",
    })),
    biometrics: {
      fingerprint: { captured: fp.captured, hash: fp.hash },
      facial: { captured: face.captured, score: face.score },
      voice: { captured: voice.captured, id: voice.id },
      dna: { captured: dna.captured, kit: dna.kit },
    },
  };
}

export function toSuspectRequest(s: Suspect): SuspectRequest {
  return {
    refNumber: s.apiId ? s.id : undefined,
    caseId: s.apiCaseId!,
    name: s.name,
    idNumber: s.idNumber || null,
    dob: s.dob || null,
    nextOfKin: s.nextOfKin || null,
    photoUrl: s.photo,
    biometrics: {
      fingerprint: { captured: s.biometrics.fingerprint.captured, hash: s.biometrics.fingerprint.hash },
      facial: { captured: s.biometrics.facial.captured, score: s.biometrics.facial.score },
      voice: { captured: s.biometrics.voice.captured, id: s.biometrics.voice.id },
      dna: { captured: s.biometrics.dna.captured, kit: s.biometrics.dna.kit },
    },
    priorArrests: s.priorArrests.map((p) => ({
      arrestDate: p.date || null,
      charge: p.charge || null,
      outcome: p.outcome || null,
    })),
  };
}

export function mapVictim(r: VictimResponse, caseRef: string): Victim {
  return {
    id: r.refNumber || `${r.role.toLowerCase()}-${r.id}`,
    apiId: r.id,
    apiCaseId: r.caseId,
    caseId: caseRef,
    role: r.role === "WITNESS" ? "Witness" : "Victim",
    name: r.name,
    idNumber: r.idNumber ?? "",
    nextOfKin: r.nextOfKin ?? "",
    photo: r.photoUrl ?? null,
    statement: r.statement ?? "",
  };
}

export function toVictimRequest(v: Victim): VictimRequest {
  return {
    refNumber: v.apiId ? v.id : undefined,
    caseId: v.apiCaseId!,
    role: v.role === "Witness" ? "WITNESS" : "VICTIM",
    name: v.name,
    idNumber: v.idNumber || null,
    nextOfKin: v.nextOfKin || null,
    photoUrl: v.photo,
    statement: v.statement || null,
  };
}

export function mapEvidence(r: EvidenceResponse, caseRef: string): EvidenceItem {
  return {
    id: r.refNumber || `EV-${r.id}`,
    apiId: r.id,
    apiCaseId: r.caseId,
    caseId: caseRef,
    desc: r.description,
    bin: r.storageBin ?? "",
    status: r.status ?? "",
  };
}

export function toEvidenceRequest(e: EvidenceItem): EvidenceRequest {
  return {
    refNumber: e.apiId ? e.id : undefined,
    caseId: e.apiCaseId!,
    description: e.desc,
    storageBin: e.bin || null,
    status: e.status || null,
  };
}

export function mapBelonging(r: BelongingResponse, caseRef: string): Belonging {
  return {
    id: r.refNumber || `PB-${r.id}`,
    apiId: r.id,
    apiCaseId: r.caseId,
    caseId: caseRef,
    suspect: r.suspectName ?? "",
    item: r.item,
    bin: r.storageBin ?? "",
    status: r.status ?? "",
    returnedAt: formatDateTime(r.returnedAt) || null,
  };
}

export function toBelongingRequest(b: Belonging): BelongingRequest {
  return {
    refNumber: b.apiId ? b.id : undefined,
    caseId: b.apiCaseId!,
    suspectName: b.suspect || null,
    item: b.item,
    storageBin: b.bin || null,
    status: b.status || null,
    returnedAt: b.returnedAt ? new Date(b.returnedAt.replace(" ", "T")).toISOString() : null,
  };
}

export function mapTrafficReport(r: TrafficReportResponse): TrafficReport {
  return {
    id: r.refNumber,
    apiId: r.id,
    date: formatDate(r.reportDate),
    location: r.location ?? "",
    plate: r.plate ?? "",
    regStatus: r.regStatus ?? "",
    licenseNo: r.licenseNo ?? "",
    licenseStatus: r.licenseStatus ?? "",
    victimStatement: r.victimStatement ?? "",
    faultStatement: r.faultStatement ?? "",
    hospitalFiles: r.hospitalFiles ?? [],
    scenePhotos: r.scenePhotos ?? [],
    court: r.court ?? "",
    judge: r.judge ?? "",
    lawyers: r.lawyers ?? "",
    settlement: r.settlement ?? "",
    insuranceStatus: r.insuranceStatus ?? "",
  };
}

export function toTrafficReportRequest(t: TrafficReport): TrafficReportRequest {
  return {
    refNumber: t.id || undefined,
    reportDate: t.date ? new Date(t.date).toISOString().slice(0, 10) : null,
    location: t.location || null,
    plate: t.plate || null,
    regStatus: t.regStatus || null,
    licenseNo: t.licenseNo || null,
    licenseStatus: t.licenseStatus || null,
    victimStatement: t.victimStatement || null,
    faultStatement: t.faultStatement || null,
    hospitalFiles: t.hospitalFiles,
    scenePhotos: t.scenePhotos,
    court: t.court || null,
    judge: t.judge || null,
    lawyers: t.lawyers || null,
    settlement: t.settlement || null,
    insuranceStatus: t.insuranceStatus || null,
  };
}

export function mapCivilCase(r: CivilCaseResponse): CivilCase {
  return {
    id: r.refNumber,
    apiId: r.id,
    category: r.category,
    title: r.title,
    parties: r.parties ?? "",
    ref: r.refNumber,
    registrar: r.registrar ?? "",
    status: r.status ?? "",
    details: r.details ?? "",
  };
}

export function toCivilCaseRequest(c: Partial<CivilCase> & { category: string; title: string }): CivilCaseRequest {
  return {
    refNumber: c.apiId ? c.id : undefined,
    category: c.category,
    title: c.title,
    parties: c.parties || null,
    registrar: c.registrar || null,
    status: c.status || null,
    details: c.details || null,
  };
}

export function mapDormantCase(r: DormantCaseResponse): DormantCase {
  return {
    id: r.refNumber || `DM-${r.id}`,
    apiId: r.id,
    title: r.title,
    daysInactive: r.daysInactive,
    lastActivity: formatDate(r.lastActivity),
    missing: r.missingItem ?? "",
    assignedTo: r.assignedTo ?? "",
    severity: r.severity ?? "",
  };
}

export function toDormantCaseRequest(d: DormantCase): DormantCaseRequest {
  return {
    refNumber: d.apiId ? d.id : undefined,
    title: d.title,
    daysInactive: d.daysInactive,
    lastActivity: d.lastActivity || null,
    missingItem: d.missing || null,
    assignedTo: d.assignedTo || null,
    severity: d.severity || null,
  };
}

export function mapBoardMember(r: BoardMemberResponse): BoardMember {
  return {
    id: `bm-${r.id}`,
    apiId: r.id,
    name: r.name,
    role: r.role ?? "",
    approved: r.approved,
  };
}

export function mapVaultItem(r: VaultResponse): CloudVaultItem {
  const payload = record(r.payload);
  return {
    id: r.vaultRef,
    apiId: r.id,
    originalId: r.originalId ?? "",
    title: r.title,
    sourceModule: r.sourceModule ?? "",
    deletedBy: r.deletedByName ?? "",
    approvedBy: r.approvedByName ?? "",
    deletedAt: formatDateTime(r.vaultDeletedAt),
    type: str(payload.type || "Record"),
  };
}

export function mapAuditEntry(r: AuditLogResponse): AuditEntry {
  return {
    apiId: r.id,
    action: r.action,
    target: r.target ?? "",
    recordedBy: r.recordedBy ?? "",
    approvedBy: r.approvedBy ?? "",
    deletedBy: r.deletedBy ?? "",
    source: r.source ?? "",
    time: formatDateTime(r.logTime ?? r.createdAt),
  };
}

export function mapFieldLog(r: FieldLogResponse): FieldLog {
  return {
    officer: r.officerName,
    location: r.location,
    coords: `${r.latitude.toFixed(4)}, ${r.longitude.toFixed(4)}`,
    time: formatDateTime(r.checkedAt),
    latitude: r.latitude,
    longitude: r.longitude,
  };
}

export function mapDirectoryOfficer(d: DirectoryOfficer, cases: CaseRecord[]): OfficerRosterEntry {
  const name = d.fullName || d.username || d.badgeId || `Officer #${d.id}`;
  return {
    id: `off-${d.id}`,
    apiId: d.id,
    name,
    badge: d.badgeId || "—",
    unit: d.unit || d.departmentName || "Unassigned",
    activeCases: cases.filter((c) => c.assignedTeam.includes(name)).length,
    status: d.active ? "Active" : "Inactive",
  };
}

export function emptyState(): PortalState {
  return {
    officer: {
      name: "",
      badge: "",
      role: "",
      unit: "",
      photo: null,
      status: "On Duty",
      clockedIn: true,
      onBreak: false,
      shiftSeconds: 0,
    },
    officersRoster: [],
    cases: [],
    suspects: [],
    victims: [],
    evidence: [],
    belongings: [],
    trafficReports: [],
    civilCases: [],
    dormantCases: [],
    boardMembers: [],
    pendingDeletionCaseId: "",
    cloudVault: [],
    auditLog: [],
    fieldLogs: [],
  };
}

export { strings };
