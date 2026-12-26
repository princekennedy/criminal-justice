"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ApiError,
  auditService,
  authService,
  belongingsService,
  boardService,
  casesService,
  civilService,
  clearAccessToken,
  departmentsService,
  directoryService,
  documentsService,
  dormantService,
  evidenceService,
  fieldLogsService,
  getAccessToken,
  setAccessToken,
  settingsService,
  suspectsService,
  trafficService,
  unwrapList,
  userService,
  vaultService,
  victimsService,
  type BackendAuditLog,
  type BackendBelonging,
  type BackendBoardMember,
  type BackendCase,
  type BackendCivilCase,
  type BackendDormantCase,
  type BackendEvidence,
  type BackendFieldLog,
  type BackendSuspect,
  type BackendTrafficReport,
  type BackendUserDirectoryEntry,
  type BackendVaultItem,
  type BackendVictim,
  type DepartmentPayload,
  type DepartmentUpdatePayload,
  type RoleCreatePayload,
  type RoleUpdatePayload,
  type UserCreatePayload,
  type UserUpdatePayload,
} from "./services";
import type {
  AdminData,
  AuditEntry,
  BackendUser,
  Belonging,
  BiometricType,
  BoardMember,
  CaseRecord,
  CivilCase,
  CloudVaultItem,
  DormantCase,
  EvidenceItem,
  FieldLog,
  ModalState,
  Officer,
  OfficerRosterEntry,
  PortalState,
  Suspect,
  ToastType,
  TrafficReport,
  TrafficVerification,
  Victim,
} from "./types";

export interface ToastItem {
  id: number;
  msg: string;
  type: ToastType;
}

interface PortalContextValue {
  state: PortalState;
  adminData: AdminData;
  loggedIn: boolean;
  hydrated: boolean;
  loadingData: boolean;
  toasts: ToastItem[];
  modal: ModalState;
  toast: (msg: string, type?: ToastType) => void;
  hasPermission: (permission: string) => boolean;
  isSuperAdmin: boolean;
  minBoardApprovals: number;
  refreshData: () => Promise<void>;
  openModal: (modal: NonNullable<ModalState>) => void;
  closeModal: () => void;
  login: (email: string, password: string) => Promise<BackendUser>;
  logout: () => void;
  toggleBreak: () => void;
  toggleClock: () => void;
  addAudit: (
    action: string,
    target: string,
    approvedBy?: string,
    deletedBy?: string,
    source?: string
  ) => Promise<void>;
  autoAssignNext: () => void;
  createCase: (c: CaseRecord, files?: File[]) => Promise<boolean>;
  saveBiometric: (suspectId: string, type: BiometricType, value: string) => Promise<void>;
  markReturned: (id: string) => void;
  saveCivil: (data: { category: string; title: string; parties: string; details: string }) => void;
  updateCivil: (data: CivilCase) => Promise<void>;
  reassignDormant: (id: string) => void;
  checkInGPS: () => void;
  verifyTrafficRegistry: (plate: string, licenseNo: string) => Promise<TrafficVerification>;
  toggleBoardApproval: (bmId: string) => void;
  initiateBoardDelete: (caseId: string) => void;
  confirmDelete: (caseId: string) => void;
  restoreFromVault: (vaultId: string) => void;
  setPendingDeletionCaseId: (id: string) => void;
  loadAdminData: () => Promise<void>;
  createUser: (body: UserCreatePayload) => Promise<boolean>;
  updateUser: (id: number, body: UserUpdatePayload) => Promise<boolean>;
  deleteUser: (id: number) => Promise<boolean>;
  createRole: (body: RoleCreatePayload) => Promise<boolean>;
  updateRole: (id: number, body: RoleUpdatePayload) => Promise<boolean>;
  createDepartment: (body: DepartmentPayload) => Promise<boolean>;
  updateDepartment: (id: number, body: DepartmentUpdatePayload) => Promise<boolean>;
  deleteDepartment: (id: number) => Promise<boolean>;
  saveSetting: (key: string, value: string, description?: string) => Promise<boolean>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function emptyOfficer(): Officer {
  return {
    name: "",
    badge: "",
    role: "",
    unit: "",
    photo: null,
    status: "Off Duty",
    clockedIn: false,
    onBreak: false,
    shiftSeconds: 0,
  };
}

function emptyState(): PortalState {
  return {
    officer: emptyOfficer(),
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
    settings: [],
  };
}

function mapUserToOfficer(user: BackendUser): Officer {
  const primaryRole = user.roles[0] ?? "Officer";
  return {
    name: user.fullName || user.username || user.email,
    badge: user.badgeId || "—",
    role: primaryRole,
    unit: user.unit || user.departmentName || "—",
    photo: user.photoUrl,
    status: "On Duty",
    clockedIn: true,
    onBreak: false,
    shiftSeconds: 0,
    apiId: user.id,
    username: user.username,
    email: user.email,
    departmentId: user.departmentId,
    departmentName: user.departmentName,
    roles: user.roles,
    permissions: user.permissions,
  };
}

function formatIso(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

function formatIsoTime(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatTime(secs: number): string {
  const h = String(Math.floor(secs / 3600)).padStart(2, "0");
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function mapCase(c: BackendCase): CaseRecord {
  return {
    id: c.refNumber,
    apiId: c.id,
    type: c.type,
    source: c.source || "Station Intake",
    date: formatIso(c.createdAt),
    location: c.location || "—",
    arrestStatus: c.arrestStatus || "Under Investigation",
    appearanceDate: c.appearanceDate ? formatIso(c.appearanceDate) : "TBD",
    prosecutor: c.prosecutor || "Pending",
    defenseLawyer: c.defenseLawyer || "None Recorded",
    assignedTeam: c.assignedTeam || "Unassigned",
    department: c.department || "Station Intake",
    statement: c.statement || "",
    files: [],
    recordedBy: c.recordedBy || "System",
  };
}

function mapSuspect(s: BackendSuspect, caseRefById: Map<number, string>): Suspect {
  const bio = (s.biometrics || {}) as Record<string, Record<string, unknown>>;
  return {
    id: s.refNumber || `SUS-${s.id}`,
    apiId: s.id,
    apiCaseId: s.caseId,
    caseId: caseRefById.get(s.caseId) || `CASE-${s.caseId}`,
    name: s.name,
    idNumber: s.idNumber || "—",
    dob: s.dob || "—",
    nextOfKin: s.nextOfKin || "—",
    photo: s.photoUrl,
    priorArrests: (s.priorArrests || []).map((p) => ({
      date: p.arrestDate || "—",
      charge: p.charge || "—",
      outcome: p.outcome || "—",
    })),
    biometrics: {
      fingerprint: {
        captured: Boolean(bio.fingerprint?.captured),
        hash: String(bio.fingerprint?.hash || ""),
      },
      facial: {
        captured: Boolean(bio.facial?.captured),
        score: String(bio.facial?.score || ""),
      },
      voice: {
        captured: Boolean(bio.voice?.captured),
        id: String(bio.voice?.id || ""),
      },
      dna: {
        captured: Boolean(bio.dna?.captured),
        kit: String(bio.dna?.kit || ""),
      },
    },
  };
}

function mapVictim(v: BackendVictim, caseRefById: Map<number, string>): Victim {
  return {
    id: v.refNumber || `VIC-${v.id}`,
    apiId: v.id,
    apiCaseId: v.caseId,
    caseId: caseRefById.get(v.caseId) || `CASE-${v.caseId}`,
    role: v.role === "WITNESS" ? "Witness" : "Victim",
    name: v.name,
    idNumber: v.idNumber || "—",
    nextOfKin: v.nextOfKin || "—",
    photo: v.photoUrl,
    statement: v.statement || "",
  };
}

function mapEvidence(e: BackendEvidence, caseRefById: Map<number, string>): EvidenceItem {
  return {
    id: e.refNumber || `EV-${e.id}`,
    apiId: e.id,
    apiCaseId: e.caseId,
    caseId: caseRefById.get(e.caseId) || `CASE-${e.caseId}`,
    desc: e.description,
    bin: e.storageBin || "Unassigned",
    status: e.status || "Stored",
  };
}

function mapBelonging(b: BackendBelonging, caseRefById: Map<number, string>): Belonging {
  return {
    id: b.refNumber || `PB-${b.id}`,
    apiId: b.id,
    apiCaseId: b.caseId,
    caseId: caseRefById.get(b.caseId) || `CASE-${b.caseId}`,
    suspect: b.suspectName || "Unknown",
    item: b.item,
    bin: b.storageBin || "Locker",
    status: b.status || "Stored",
    returnedAt: b.returnedAt ? formatIso(b.returnedAt) : null,
  };
}

function mapTraffic(t: BackendTrafficReport): TrafficReport {
  return {
    id: t.refNumber,
    apiId: t.id,
    date: t.reportDate || formatIso(t.createdAt),
    location: t.location || "—",
    plate: t.plate || "—",
    regStatus: t.regStatus || "Unknown",
    licenseNo: t.licenseNo || "—",
    licenseStatus: t.licenseStatus || "Unknown",
    victimStatement: t.victimStatement || "",
    faultStatement: t.faultStatement || "",
    hospitalFiles: t.hospitalFiles || [],
    scenePhotos: t.scenePhotos || [],
    court: t.court || "Pending",
    judge: t.judge || "Pending",
    lawyers: t.lawyers || "None Recorded",
    settlement: t.settlement || "Pending",
    insuranceStatus: t.insuranceStatus || "Pending",
  };
}

function mapCivil(c: BackendCivilCase): CivilCase {
  return {
    id: c.refNumber,
    apiId: c.id,
    category: c.category,
    title: c.title,
    parties: c.parties || "—",
    ref: c.refNumber,
    registrar: c.registrar || "—",
    status: c.status || "Registered",
    details: c.details || "",
  };
}

function mapDormant(d: BackendDormantCase): DormantCase {
  return {
    id: d.refNumber || `DM-${d.id}`,
    apiId: d.id,
    title: d.title,
    daysInactive: d.daysInactive,
    lastActivity: d.lastActivity || "—",
    missing: d.missingItem || "—",
    assignedTo: d.assignedTo || "Unassigned",
    severity: d.severity || "Medium",
  };
}

function mapBoard(b: BackendBoardMember): BoardMember {
  return {
    id: `bm-${b.id}`,
    apiId: b.id,
    name: b.name,
    role: b.role || "Board Member",
    approved: b.approved,
  };
}

function mapVault(v: BackendVaultItem): CloudVaultItem {
  return {
    id: v.vaultRef || `CVLT-${v.id}`,
    apiId: v.id,
    originalId: v.originalId || "—",
    title: v.title,
    sourceModule: v.sourceModule || "Criminal Cases",
    deletedBy: v.deletedByName || "—",
    approvedBy: v.approvedByName || "—",
    deletedAt: v.vaultDeletedAt ? formatIso(v.vaultDeletedAt) : formatIso(v.createdAt),
    type: String((v.payload && v.payload.type) || "Record"),
  };
}

function mapAudit(a: BackendAuditLog): AuditEntry {
  return {
    apiId: a.id,
    action: a.action,
    target: a.target || "—",
    recordedBy: a.recordedBy || "—",
    approvedBy: a.approvedBy || "—",
    deletedBy: a.deletedBy || "—",
    source: a.source || "—",
    time: formatIso(a.logTime || a.createdAt),
  };
}

function mapFieldLog(f: BackendFieldLog): FieldLog {
  return {
    officer: f.officerName,
    location: f.location,
    coords: `${f.latitude.toFixed(4)}, ${f.longitude.toFixed(4)}`,
    time: formatIsoTime(f.checkedAt),
  };
}

function mapRoster(
  entries: BackendUserDirectoryEntry[],
  cases: CaseRecord[]
): OfficerRosterEntry[] {
  return entries.map((u) => {
    const name = u.fullName || `User #${u.id}`;
    const activeCases = cases.filter((c) => c.assignedTeam.includes(name)).length;
    return {
      id: `off-${u.id}`,
      name,
      badge: u.badgeId || "—",
      unit: u.unit || u.departmentName || "—",
      activeCases,
      status: activeCases === 0 ? "Available" : "Active",
    };
  });
}

function toIsoOrNull(input?: string | null): string | null {
  if (!input || input === "TBD" || input === "—") return null;
  const d = new Date(input);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export { formatTime };

export function PortalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PortalState>(() => emptyState());
  const [adminData, setAdminData] = useState<AdminData>({
    users: [],
    roles: [],
    permissions: [],
    departments: [],
    loading: false,
  });
  const [loggedIn, setLoggedIn] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const toastId = useRef(0);

  const toast = useCallback((msg: string, type: ToastType = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg, type }]);
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 3400);
  }, []);

  const hasPermission = useCallback(
    (permission: string) => Boolean(state.officer.permissions?.includes(permission)),
    [state.officer.permissions]
  );

  const isSuperAdmin =
    state.officer.roles?.includes("Super Admin") ||
    state.officer.roles?.includes("SUPER_ADMIN") ||
    hasPermission("admin:users");

  const minBoardApprovals = Number(
    state.settings.find((s) => s.key === "board.min_approvals")?.value || 3
  ) || 3;

  const loadDomainData = useCallback(async (user: BackendUser) => {
    const perms = new Set(user.permissions || []);
    const can = (p: string) => perms.has(p);
    setLoadingData(true);
    try {
      const [
        casesRes,
        suspectsRes,
        victimsRes,
        evidenceRes,
        belongingsRes,
        trafficRes,
        civilRes,
        dormantRes,
        fieldLogsRes,
        boardRes,
        vaultRes,
        auditRes,
        directoryRes,
        settingsRes,
      ] = await Promise.allSettled([
        can("cases:read") ? casesService.list() : Promise.resolve({ content: [] as BackendCase[] }),
        can("suspects:read") ? suspectsService.list() : Promise.resolve([] as BackendSuspect[]),
        can("victims:read") ? victimsService.list() : Promise.resolve([] as BackendVictim[]),
        can("evidence:read") ? evidenceService.list() : Promise.resolve([] as BackendEvidence[]),
        can("belongings:read") ? belongingsService.list() : Promise.resolve([] as BackendBelonging[]),
        can("traffic:read")
          ? trafficService.list()
          : Promise.resolve({ content: [] as BackendTrafficReport[] }),
        can("civil:read")
          ? civilService.list()
          : Promise.resolve({ content: [] as BackendCivilCase[] }),
        can("dormant:read")
          ? dormantService.list()
          : Promise.resolve({ content: [] as BackendDormantCase[] }),
        can("fieldlogs:read")
          ? fieldLogsService.list()
          : Promise.resolve({ content: [] as BackendFieldLog[] }),
        can("board:manage")
          ? boardService.list()
          : Promise.resolve({ content: [] as BackendBoardMember[] }),
        can("vault:manage")
          ? vaultService.list()
          : Promise.resolve({ content: [] as BackendVaultItem[] }),
        can("audit:read")
          ? auditService.list()
          : Promise.resolve({ content: [] as BackendAuditLog[] }),
        directoryService.officers(),
        settingsService.list(),
      ]);

      const rawCases =
        casesRes.status === "fulfilled" ? unwrapList(casesRes.value) : [];
      const caseRefById = new Map<number, string>();
      rawCases.forEach((c) => caseRefById.set(c.id, c.refNumber));
      const mappedCases = rawCases.map(mapCase);

      const mappedSuspects =
        suspectsRes.status === "fulfilled"
          ? suspectsRes.value.map((s) => mapSuspect(s, caseRefById))
          : [];
      const mappedVictims =
        victimsRes.status === "fulfilled"
          ? victimsRes.value.map((v) => mapVictim(v, caseRefById))
          : [];
      const mappedEvidence =
        evidenceRes.status === "fulfilled"
          ? evidenceRes.value.map((e) => mapEvidence(e, caseRefById))
          : [];
      const mappedBelongings =
        belongingsRes.status === "fulfilled"
          ? belongingsRes.value.map((b) => mapBelonging(b, caseRefById))
          : [];
      const mappedTraffic =
        trafficRes.status === "fulfilled"
          ? unwrapList(trafficRes.value).map(mapTraffic)
          : [];
      const mappedCivil =
        civilRes.status === "fulfilled"
          ? unwrapList(civilRes.value).map(mapCivil)
          : [];
      const mappedDormant =
        dormantRes.status === "fulfilled"
          ? unwrapList(dormantRes.value).map(mapDormant)
          : [];
      const mappedFieldLogs =
        fieldLogsRes.status === "fulfilled"
          ? unwrapList(fieldLogsRes.value).map(mapFieldLog)
          : [];
      const mappedBoard =
        boardRes.status === "fulfilled"
          ? unwrapList(boardRes.value).map(mapBoard)
          : [];
      const mappedVault =
        vaultRes.status === "fulfilled"
          ? unwrapList(vaultRes.value).map(mapVault)
          : [];
      const mappedAudit =
        auditRes.status === "fulfilled"
          ? unwrapList(auditRes.value).map(mapAudit)
          : [];
      const mappedRoster =
        directoryRes.status === "fulfilled"
          ? mapRoster(directoryRes.value, mappedCases)
          : [];
      const mappedSettings = settingsRes.status === "fulfilled" ? settingsRes.value : [];

      setState((s) => ({
        ...s,
        officer: mapUserToOfficer(user),
        officersRoster: mappedRoster,
        cases: mappedCases,
        suspects: mappedSuspects,
        victims: mappedVictims,
        evidence: mappedEvidence,
        belongings: mappedBelongings,
        trafficReports: mappedTraffic,
        civilCases: mappedCivil,
        dormantCases: mappedDormant,
        fieldLogs: mappedFieldLogs,
        boardMembers: mappedBoard,
        cloudVault: mappedVault,
        auditLog: mappedAudit,
        settings: mappedSettings,
        pendingDeletionCaseId: s.pendingDeletionCaseId || mappedCases[0]?.id || "",
      }));
    } finally {
      setLoadingData(false);
    }
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const user = await authService.me();
      await loadDomainData(user);
    } catch {
      // ignore if session expired
    }
  }, [loadDomainData]);

  // Restore session from backend using stored JWT access token
  useEffect(() => {
    let active = true;
    const token = getAccessToken();
    if (!token) {
      setHydrated(true);
      return;
    }

    authService
      .me()
      .then(async (user) => {
        if (!active) return;
        setState((s) => ({ ...s, officer: mapUserToOfficer(user) }));
        setLoggedIn(true);
        await loadDomainData(user);
      })
      .catch(() => {
        if (!active) return;
        clearAccessToken();
        setState(emptyState());
        setLoggedIn(false);
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, [loadDomainData]);

  const openModal = useCallback((m: NonNullable<ModalState>) => setModal(m), []);
  const closeModal = useCallback(() => setModal(null), []);

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      const msg = err instanceof ApiError ? err.message : fallback;
      toast(msg, "danger");
    },
    [toast]
  );

  const addAudit = useCallback(
    async (action: string, target: string, approvedBy?: string, deletedBy?: string, source?: string) => {
      if (!state.officer.permissions?.includes("audit:create")) return;
      try {
        const created = await auditService.create({
          action,
          target,
          recordedBy: state.officer.name,
          approvedBy: approvedBy || "Pending / N/A",
          deletedBy: deletedBy || "—",
          source: source || "—",
          logTime: new Date().toISOString(),
        });
        setState((s) => ({ ...s, auditLog: [mapAudit(created), ...s.auditLog] }));
      } catch {
        // audit must not block the primary operation
      }
    },
    [state.officer.name, state.officer.permissions]
  );

  const login = useCallback(
    async (email: string, password: string): Promise<BackendUser> => {
      const res = await authService.login(email.trim(), password);
      setAccessToken(res.accessToken);
      const officer = mapUserToOfficer(res.user);
      setState({ ...emptyState(), officer });
      setLoggedIn(true);
      setHydrated(true);
      void loadDomainData(res.user);
      toast(`Logged in as ${officer.name} (${officer.role})`, "success");
      return res.user;
    },
    [loadDomainData, toast]
  );

  const logout = useCallback(() => {
    clearAccessToken();
    setLoggedIn(false);
    setModal(null);
    setState(emptyState());
    setAdminData({ users: [], roles: [], permissions: [], departments: [], loading: false });
  }, []);

  const toggleBreak = useCallback(() => {
    setState((s) => {
      if (!s.officer.clockedIn) {
        window.setTimeout(() => toast("Clock in first to start a break.", "warning"), 0);
        return s;
      }
      const onBreak = !s.officer.onBreak;
      const status = onBreak ? "Out on Break" : "On Duty";
      window.setTimeout(
        () =>
          toast(
            onBreak ? "Out on Break — shift timer paused." : "Back On Duty — shift timer resumed.",
            onBreak ? "warning" : "success"
          ),
        0
      );
      return { ...s, officer: { ...s.officer, onBreak, status } };
    });
  }, [toast]);

  const toggleClock = useCallback(() => {
    setState((s) => {
      const clockedIn = !s.officer.clockedIn;
      const status = clockedIn ? "On Duty" : "Off Duty";
      window.setTimeout(
        () => toast(clockedIn ? "Clocked in." : "Clocked out for shift.", "info"),
        0
      );
      return { ...s, officer: { ...s.officer, clockedIn, onBreak: false, status } };
    });
  }, [toast]);

  const autoAssignNext = useCallback(() => {
    const avail = state.officersRoster.find((o) => o.activeCases === 0);
    const unassigned = state.cases.find((c) => c.assignedTeam === "Unassigned");
    if (!avail) {
      toast("No available officers with 0 active cases.", "warning");
      return;
    }
    if (!unassigned) {
      toast("All current cases are already assigned!", "info");
      return;
    }
    const newTeam = `${avail.name} (${avail.unit})`;
    const run = async () => {
      try {
        if (unassigned.apiId != null) {
          await casesService.update(unassigned.apiId, {
            refNumber: unassigned.id,
            type: unassigned.type,
            source: unassigned.source,
            arrestStatus: unassigned.arrestStatus,
            location: unassigned.location,
            appearanceDate: toIsoOrNull(unassigned.appearanceDate),
            prosecutor: unassigned.prosecutor,
            defenseLawyer: unassigned.defenseLawyer,
            assignedTeam: newTeam,
            department: unassigned.department,
            statement: unassigned.statement,
            recordedBy: unassigned.recordedBy,
          });
        }
        setState((s) => ({
          ...s,
          officersRoster: s.officersRoster.map((o) =>
            o.id === avail.id ? { ...o, activeCases: o.activeCases + 1, status: "Active" } : o
          ),
          cases: s.cases.map((c) =>
            c.id === unassigned.id ? { ...c, assignedTeam: newTeam } : c
          ),
        }));
        await addAudit(
          "Auto-Assign Rotation",
          `${unassigned.id} → ${avail.name}`,
          "System Rotation",
          "—",
          "Dashboard & Rotation"
        );
        toast(`Auto-assigned ${unassigned.id} to ${avail.name}!`, "success");
      } catch (err) {
        handleApiError(err, "Failed to assign case.");
      }
    };
    void run();
  }, [state.officersRoster, state.cases, toast, addAudit, handleApiError]);

  const createCase = useCallback(
    async (c: CaseRecord, files?: File[]) => {
      const run = async () => {
        try {
          const created = await casesService.create({
            type: c.type,
            source: c.source,
            arrestStatus: c.arrestStatus,
            location: c.location,
            appearanceDate: toIsoOrNull(c.appearanceDate),
            prosecutor: c.prosecutor,
            defenseLawyer: c.defenseLawyer,
            assignedTeam: c.assignedTeam,
            department: c.department,
            statement: c.statement,
            recordedBy: state.officer.name,
          });
          const canUpload = hasPermission("documents:upload");
          let uploadedNames: string[] = [];
          if (files?.length && canUpload) {
            try {
              const uploaded = await Promise.all(
                files.map((file) => documentsService.upload("CASE", created.id, file))
              );
              uploadedNames = uploaded.map((d) => d.fileName);
            } catch (err) {
              handleApiError(err, "Case saved, but one or more documents failed to upload.");
            }
          } else if (files?.length) {
            toast("Case saved without uploads: documents:upload permission required.", "warning");
          }
          const mapped = mapCase(created);
          mapped.files = uploadedNames;
          setState((s) => ({
            ...s,
            cases: [mapped, ...s.cases],
            pendingDeletionCaseId: s.pendingDeletionCaseId || mapped.id,
          }));
          await addAudit(
            "Case Created",
            `${mapped.id} (${mapped.type})`,
            state.officer.name,
            "—",
            "New Case Intake"
          );
          toast(`Case ${mapped.id} saved!`, "success");
          return true;
        } catch (err) {
          handleApiError(err, "Failed to save case.");
          return false;
        }
      };
      return run();
    },
    [state.officer.name, hasPermission, addAudit, toast, handleApiError]
  );

  const saveBiometric = useCallback(
    async (suspectId: string, type: BiometricType, value: string) => {
      const target = state.suspects.find((x) => x.id === suspectId);
      if (!target || target.apiId == null || target.apiCaseId == null) {
        toast("Suspect record is not linked to a server case.", "danger");
        return;
      }
      const trimmed = value.trim();
      if (!trimmed) {
        toast("Enter the captured biometric reference before saving.", "warning");
        return;
      }
      const fieldByType: Record<BiometricType, string> = {
        fingerprint: "hash",
        facial: "score",
        voice: "id",
        dna: "kit",
      };
      const b = {
        ...target.biometrics,
        [type]: { captured: true, [fieldByType[type]]: trimmed },
      };
      try {
        const updated = await suspectsService.update(target.apiId, {
          refNumber: target.id,
          caseId: target.apiCaseId,
          name: target.name,
          idNumber: target.idNumber,
          dob: target.dob === "—" ? null : target.dob,
          nextOfKin: target.nextOfKin,
          photoUrl: target.photo,
          biometrics: b as unknown as Record<string, unknown>,
          priorArrests: target.priorArrests.map((p) => ({
            arrestDate: p.date === "—" ? null : p.date,
            charge: p.charge,
            outcome: p.outcome,
          })),
        });
        const caseRefById = new Map(state.cases.map((c) => [c.apiId ?? -1, c.id]));
        const mapped = mapSuspect(updated, caseRefById);
        setState((s) => ({
          ...s,
          suspects: s.suspects.map((x) => (x.id === suspectId ? mapped : x)),
        }));
        await addAudit(
          "Biometric Recorded",
          `${suspectId} (${target.name}) (${type.toUpperCase()})`,
          state.officer.name,
          "—",
          "Accused & Biometrics"
        );
        toast(`${type.toUpperCase()} record saved!`, "success");
      } catch (err) {
        handleApiError(err, "Failed to update biometric record.");
      }
    },
    [state.suspects, state.cases, state.officer.name, toast, addAudit, handleApiError]
  );

  const markReturned = useCallback(
    (id: string) => {
      const target = state.belongings.find((x) => x.id === id);
      if (!target) return;
      const nowIso = new Date().toISOString();
      const run = async () => {
        try {
          if (target.apiId != null && target.apiCaseId != null) {
            await belongingsService.update(target.apiId, {
              refNumber: target.id,
              caseId: target.apiCaseId,
              suspectName: target.suspect,
              item: target.item,
              storageBin: target.bin,
              status: "Returned to Owner",
              returnedAt: nowIso,
            });
          }
          setState((s) => ({
            ...s,
            belongings: s.belongings.map((b) =>
              b.id === id
                ? { ...b, status: "Returned to Owner", returnedAt: formatIso(nowIso) }
                : b
            ),
          }));
          await addAudit(
            "Property Returned",
            target.item,
            state.officer.name,
            "—",
            "Evidence & Belongings"
          );
          toast("Item marked returned & signed off.", "success");
        } catch (err) {
          handleApiError(err, "Failed to update belonging.");
        }
      };
      void run();
    },
    [state.belongings, state.officer.name, addAudit, toast, handleApiError]
  );

  const saveCivil = useCallback(
    (data: { category: string; title: string; parties: string; details: string }) => {
      const run = async () => {
        try {
          const created = await civilService.create({
            category: data.category,
            title: data.title || "New Civil Matter",
            parties: data.parties || "Recorded Parties",
            registrar: state.officer.name,
            status: "Registered",
            details: data.details || "Filed via Civil Registry.",
          });
          const mapped = mapCivil(created);
          setState((s) => ({ ...s, civilCases: [mapped, ...s.civilCases] }));
          await addAudit(
            "Civil Matter Filed",
            mapped.id,
            state.officer.name,
            "—",
            "Civil Cases & Registry"
          );
          closeModal();
          toast(`Civil matter ${mapped.id} registered!`, "success");
        } catch (err) {
          handleApiError(err, "Failed to register civil matter.");
        }
      };
      void run();
    },
    [state.officer.name, closeModal, addAudit, toast, handleApiError]
  );

  const updateCivil = useCallback(
    async (data: CivilCase) => {
      if (data.apiId == null) {
        toast("Civil record is not linked to a server record.", "danger");
        return;
      }
      try {
        const updated = await civilService.update(data.apiId, {
          category: data.category,
          title: data.title,
          parties: data.parties,
          registrar: data.registrar,
          status: data.status,
          details: data.details,
        });
        const mapped = mapCivil(updated);
        setState((s) => ({
          ...s,
          civilCases: s.civilCases.map((x) => (x.apiId === mapped.apiId ? mapped : x)),
        }));
        await addAudit(
          "Civil Matter Updated",
          mapped.id,
          state.officer.name,
          "—",
          "Civil Cases & Registry"
        );
        toast(`Civil matter ${mapped.id} updated!`, "success");
      } catch (err) {
        handleApiError(err, "Failed to update civil matter.");
      }
    },
    [state.officer.name, addAudit, toast, handleApiError]
  );

  const reassignDormant = useCallback(
    (id: string) => {
      const item = state.dormantCases.find((x) => x.id === id);
      if (!item) return;
      const avail =
        state.officersRoster.find((o) => o.activeCases === 0) ?? state.officersRoster[0];
      const assignedTeam = avail ? `${avail.name} (${avail.unit})` : state.officer.name;

      const run = async () => {
        try {
          const created = await casesService.create({
            type: `${item.title} (Reactivated)`,
            source: "Dormant Recovery",
            arrestStatus: "Under Investigation",
            location: "See original file",
            prosecutor: "Pending",
            defenseLawyer: "None",
            assignedTeam,
            department: "CID Review",
            statement: `Reactivated from Dormant Queue (${item.id}). Missing item: ${item.missing}`,
            recordedBy: state.officer.name,
          });
          if (item.apiId != null) {
            await dormantService.delete(item.apiId);
          }
          const mapped = mapCase(created);
          setState((s) => ({
            ...s,
            dormantCases: s.dormantCases.filter((x) => x.id !== id),
            officersRoster: avail
              ? s.officersRoster.map((o) =>
                  o.id === avail.id ? { ...o, activeCases: o.activeCases + 1 } : o
                )
              : s.officersRoster,
            cases: [mapped, ...s.cases],
          }));
          await addAudit(
            "Dormant Reactivated",
            `${item.id} → ${assignedTeam}`,
            state.officer.name,
            "—",
            "Dormant & Unresolved"
          );
          toast(`${item.id} reactivated and moved to active cases!`, "success");
        } catch (err) {
          handleApiError(err, "Failed to reactivate dormant case.");
        }
      };
      void run();
    },
    [state.dormantCases, state.officersRoster, state.officer.name, addAudit, toast, handleApiError]
  );

  const checkInGPS = useCallback(() => {
    const push = (lat: number, lng: number) => {
      const coords = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      const location = `${state.officer.unit} Sector`;
      const run = async () => {
        try {
          const created = await fieldLogsService.create({
            officerName: state.officer.name,
            location,
            latitude: lat,
            longitude: lng,
            checkedAt: new Date().toISOString(),
          });
          setState((s) => ({
            ...s,
            officer: { ...s.officer, status: "In Field" },
            fieldLogs: [mapFieldLog(created), ...s.fieldLogs],
          }));
          toast(`GPS recorded: ${coords}`, "success");
        } catch (err) {
          handleApiError(err, "Failed to record GPS check-in.");
        }
      };
      void run();
    };
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast("Geolocation is unavailable on this device.", "warning");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => push(p.coords.latitude, p.coords.longitude),
      () => toast("Could not obtain device GPS coordinates. Check location permissions.", "danger")
    );
  }, [state.officer.name, state.officer.unit, toast, handleApiError]);

  const verifyTrafficRegistry = useCallback(
    async (plate: string, licenseNo: string): Promise<TrafficVerification> => {
      try {
        return await trafficService.verifyRegistry(plate, licenseNo);
      } catch (err) {
        handleApiError(err, "Failed to verify traffic registry.");
        throw err;
      }
    },
    [handleApiError]
  );

  const toggleBoardApproval = useCallback(
    (bmId: string) => {
      const isSuper =
        state.officer.role === "Super Admin" ||
        state.officer.roles?.includes("Super Admin") ||
        state.officer.roles?.includes("SUPER_ADMIN") ||
        state.officer.permissions?.includes("board:manage");
      if (!isSuper) {
        toast("Only Super Admin can collect board sign-offs.", "danger");
        return;
      }
      const bm = state.boardMembers.find((b) => b.id === bmId);
      if (!bm) return;
      const next = !bm.approved;
      const run = async () => {
        try {
          if (bm.apiId != null) {
            await boardService.update(bm.apiId, { name: bm.name, role: bm.role, approved: next });
          }
          setState((s) => ({
            ...s,
            boardMembers: s.boardMembers.map((b) =>
              b.id === bmId ? { ...b, approved: next } : b
            ),
          }));
        } catch (err) {
          handleApiError(err, "Failed to update board approval.");
        }
      };
      void run();
    },
    [state.officer, state.boardMembers, toast, handleApiError]
  );

  const initiateBoardDelete = useCallback(
    (caseId: string) => {
      const c = state.cases.find((x) => x.id === caseId);
      if (!c) return;
      setModal({
        type: "confirmDelete",
        caseId,
        title: `${c.id} (${c.type})`,
        sourceModule: "Criminal Cases",
      });
    },
    [state.cases]
  );

  const confirmDelete = useCallback(
    (caseId: string) => {
      closeModal();
      const c = state.cases.find((x) => x.id === caseId);
      if (!c) return;
      const count = state.boardMembers.filter((b) => b.approved).length;
      const total = state.boardMembers.length || 5;
      const approvalLabel = `${count}/${total} Board Members`;

      const run = async () => {
        try {
          const vaultCreated = await vaultService.create({
            originalId: c.id,
            title: c.type,
            sourceModule: "Criminal Cases",
            payload: { type: "Case Record", refNumber: c.id, statement: c.statement },
            deletedByName: state.officer.name,
            approvedByName: approvalLabel,
            vaultDeletedAt: new Date().toISOString(),
          });
          if (c.apiId != null) {
            await casesService.delete(c.apiId);
          }
          // Reset board approvals in backend
          await Promise.allSettled(
            state.boardMembers
              .filter((b) => b.approved && b.apiId != null)
              .map((b) => boardService.update(b.apiId!, { name: b.name, role: b.role, approved: false }))
          );
          setState((s) => ({
            ...s,
            cases: s.cases.filter((x) => x.id !== caseId),
            cloudVault: [mapVault(vaultCreated), ...s.cloudVault],
            boardMembers: s.boardMembers.map((b) => ({ ...b, approved: false })),
          }));
          await addAudit(
            "Board-Approved Delete",
            `${c.id} (${c.type})`,
            approvalLabel,
            state.officer.name,
            "Super Admin & Vault"
          );
          toast(`${caseId} moved to Cloud Backup Vault!`, "warning");
        } catch (err) {
          handleApiError(err, "Failed to move case to Cloud Vault.");
        }
      };
      void run();
    },
    [state.cases, state.boardMembers, state.officer.name, closeModal, addAudit, toast, handleApiError]
  );

  const restoreFromVault = useCallback(
    (vaultId: string) => {
      const item = state.cloudVault.find((v) => v.id === vaultId);
      if (!item) return;

      const run = async () => {
        try {
          let restoredCase: CaseRecord | null = null;
          if (item.sourceModule === "Criminal Cases") {
            const created = await casesService.create({
              type: `${item.title} (Restored)`,
              source: "Cloud Vault Restore",
              arrestStatus: "Under Investigation",
              location: "Restored from backup",
              prosecutor: "Pending",
              defenseLawyer: "None",
              assignedTeam: "Unassigned",
              department: "Station Intake",
              statement: `Restored from Cloud Backup Vault (original ref: ${item.originalId}).`,
              recordedBy: state.officer.name,
            });
            restoredCase = mapCase(created);
          }
          if (item.apiId != null) {
            await vaultService.delete(item.apiId);
          }
          setState((s) => ({
            ...s,
            cloudVault: s.cloudVault.filter((v) => v.id !== vaultId),
            cases: restoredCase ? [restoredCase, ...s.cases] : s.cases,
          }));
          await addAudit(
            "Restored from Vault",
            `${item.originalId} (${item.title})`,
            state.officer.name,
            "—",
            item.sourceModule
          );
          toast(`${item.originalId} restored to ${item.sourceModule}!`, "success");
        } catch (err) {
          handleApiError(err, "Failed to restore item from vault.");
        }
      };
      void run();
    },
    [state.cloudVault, state.officer.name, addAudit, toast, handleApiError]
  );

  const setPendingDeletionCaseId = useCallback((id: string) => {
    setState((s) => ({ ...s, pendingDeletionCaseId: id }));
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!hasPermission("admin:users")) return;
    setAdminData((d) => ({ ...d, loading: true }));
    try {
      const [uRes, rRes, pRes, dRes] = await Promise.allSettled([
        userService.list(),
        userService.listRoles(),
        userService.listPermissions(),
        departmentsService.list(),
      ]);
      setAdminData({
        users: uRes.status === "fulfilled" ? unwrapList(uRes.value) : [],
        roles: rRes.status === "fulfilled" ? rRes.value : [],
        permissions: pRes.status === "fulfilled" ? pRes.value : [],
        departments: dRes.status === "fulfilled" ? unwrapList(dRes.value) : [],
        loading: false,
      });
    } finally {
      setAdminData((d) => ({ ...d, loading: false }));
    }
  }, [hasPermission]);

  const runAdminMutation = useCallback(
    async (op: () => Promise<unknown>, successMsg: string, fallback: string): Promise<boolean> => {
      try {
        await op();
        await loadAdminData();
        toast(successMsg, "success");
        return true;
      } catch (err) {
        handleApiError(err, fallback);
        return false;
      }
    },
    [loadAdminData, toast, handleApiError]
  );

  const createUser = useCallback(
    (body: UserCreatePayload) =>
      runAdminMutation(() => userService.create(body), "User created.", "Failed to create user."),
    [runAdminMutation]
  );

  const updateUser = useCallback(
    (id: number, body: UserUpdatePayload) =>
      runAdminMutation(() => userService.update(id, body), "User updated.", "Failed to update user."),
    [runAdminMutation]
  );

  const deleteUser = useCallback(
    (id: number) =>
      runAdminMutation(() => userService.delete(id), "User deleted.", "Failed to delete user."),
    [runAdminMutation]
  );

  const createRole = useCallback(
    (body: RoleCreatePayload) =>
      runAdminMutation(() => userService.createRole(body), "Role created.", "Failed to create role."),
    [runAdminMutation]
  );

  const updateRole = useCallback(
    (id: number, body: RoleUpdatePayload) =>
      runAdminMutation(() => userService.updateRole(id, body), "Role updated.", "Failed to update role."),
    [runAdminMutation]
  );

  const createDepartment = useCallback(
    (body: DepartmentPayload) =>
      runAdminMutation(
        () => departmentsService.create(body),
        "Department created.",
        "Failed to create department."
      ),
    [runAdminMutation]
  );

  const updateDepartment = useCallback(
    (id: number, body: DepartmentUpdatePayload) =>
      runAdminMutation(
        () => departmentsService.update(id, body),
        "Department updated.",
        "Failed to update department."
      ),
    [runAdminMutation]
  );

  const deleteDepartment = useCallback(
    (id: number) =>
      runAdminMutation(
        () => departmentsService.delete(id),
        "Department deleted.",
        "Failed to delete department."
      ),
    [runAdminMutation]
  );

  const saveSetting = useCallback(
    (key: string, value: string, description?: string) =>
      runAdminMutation(async () => {
        const updated = await settingsService.upsert(key, { value, description });
        setState((s) => ({
          ...s,
          settings: [...s.settings.filter((x) => x.key !== updated.key), updated].sort((a, b) =>
            a.key.localeCompare(b.key)
          ),
        }));
      }, `Setting ${key} saved.`, "Failed to save setting."),
    [runAdminMutation]
  );

  // Shift timer: tick once per second while clocked in and not on break
  useEffect(() => {
    if (!state.officer.clockedIn || state.officer.onBreak) return;
    const t = window.setInterval(() => {
      setState((s) =>
        s.officer.clockedIn && !s.officer.onBreak
          ? { ...s, officer: { ...s.officer, shiftSeconds: s.officer.shiftSeconds + 1 } }
          : s
      );
    }, 1000);
    return () => window.clearInterval(t);
  }, [state.officer.clockedIn, state.officer.onBreak]);

  const value: PortalContextValue = {
    state,
    adminData,
    loggedIn,
    hydrated,
    loadingData,
    toasts,
    modal,
    toast,
    hasPermission,
    isSuperAdmin,
    minBoardApprovals,
    refreshData,
    openModal,
    closeModal,
    login,
    logout,
    toggleBreak,
    toggleClock,
    addAudit,
    autoAssignNext,
    createCase,
    saveBiometric,
    markReturned,
    saveCivil,
    updateCivil,
    reassignDormant,
    checkInGPS,
    verifyTrafficRegistry,
    toggleBoardApproval,
    initiateBoardDelete,
    confirmDelete,
    restoreFromVault,
    setPendingDeletionCaseId,
    loadAdminData,
    createUser,
    updateUser,
    deleteUser,
    createRole,
    updateRole,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    saveSetting,
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used within PortalProvider");
  return ctx;
}
