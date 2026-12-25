"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { seedState } from "./seed";
import type {
  AuditEntry,
  BiometricType,
  CaseRecord,
  ModalState,
  PortalState,
  ToastType,
} from "./types";

export interface ToastItem {
  id: number;
  msg: string;
  type: ToastType;
}

interface PortalContextValue {
  state: PortalState;
  loggedIn: boolean;
  hydrated: boolean;
  toasts: ToastItem[];
  modal: ModalState;
  toast: (msg: string, type?: ToastType) => void;
  openModal: (modal: NonNullable<ModalState>) => void;
  closeModal: () => void;
  login: (payload: {
    name: string;
    badge: string;
    unit: string;
    role: string;
    photo: string | null;
  }) => void;
  logout: () => void;
  resetDemo: () => void;
  toggleBreak: () => void;
  toggleClock: () => void;
  addAudit: (
    action: string,
    target: string,
    approvedBy?: string,
    deletedBy?: string,
    source?: string
  ) => void;
  autoAssignNext: () => void;
  createCase: (c: CaseRecord) => void;
  runBiometric: (suspectId: string, type: BiometricType) => void;
  markReturned: (id: string) => void;
  saveCivil: (data: { category: string; title: string; parties: string; details: string }) => void;
  reassignDormant: (id: string) => void;
  checkInGPS: () => void;
  toggleBoardApproval: (bmId: string) => void;
  initiateBoardDelete: (caseId: string) => void;
  confirmDelete: (caseId: string) => void;
  restoreFromVault: (vaultId: string) => void;
  setPendingDeletionCaseId: (id: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

const STORAGE_KEY = "shieldops-portal-v1";

function loadPersisted(): { state: PortalState; loggedIn: boolean } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: PortalState; loggedIn?: boolean };
    if (!parsed.state || typeof parsed.state !== "object") return null;
    const seed = seedState();
    return {
      state: { ...seed, ...parsed.state, officer: { ...seed.officer, ...parsed.state.officer } },
      loggedIn: !!parsed.loggedIn,
    };
  } catch {
    return null;
  }
}

const emptySubscribe = () => () => {};

function nowTime(): string {
  return new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

function formatTime(secs: number): string {
  const h = String(Math.floor(secs / 3600)).padStart(2, "0");
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export { formatTime };

export function PortalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PortalState>(() => loadPersisted()?.state ?? seedState());
  const [loggedIn, setLoggedIn] = useState<boolean>(() => loadPersisted()?.loggedIn ?? false);
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const toastId = useRef(0);

  // Persist (effects only run on the client)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, loggedIn }));
    } catch {
      // storage full (large dataURL photos) — ignore
    }
  }, [state, loggedIn]);

  const toast = useCallback((msg: string, type: ToastType = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg, type }]);
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 3400);
  }, []);

  const openModal = useCallback((m: NonNullable<ModalState>) => setModal(m), []);
  const closeModal = useCallback(() => setModal(null), []);

  const addAudit = useCallback(
    (action: string, target: string, approvedBy?: string, deletedBy?: string, source?: string) => {
      setState((s) => ({
        ...s,
        auditLog: [
          {
            action,
            target,
            recordedBy: s.officer.name,
            approvedBy: approvedBy || "Pending / N/A",
            deletedBy: deletedBy || "—",
            source: source || "—",
            time: nowTime(),
          } satisfies AuditEntry,
          ...s.auditLog,
        ],
      }));
    },
    []
  );

  const login = useCallback(
    (payload: { name: string; badge: string; unit: string; role: string; photo: string | null }) => {
      setState((s) => ({
        ...s,
        officer: {
          ...s.officer,
          name: payload.name,
          badge: payload.badge,
          unit: payload.unit,
          role: payload.role,
          photo: payload.photo ?? s.officer.photo,
          status: "On Duty",
          clockedIn: true,
          onBreak: false,
          shiftSeconds: 0,
        },
      }));
      setLoggedIn(true);
      toast(`Logged in as ${payload.name} (${payload.role})`, "success");
    },
    [toast]
  );

  const logout = useCallback(() => {
    setLoggedIn(false);
    setState((s) => ({
      ...s,
      officer: { ...s.officer, clockedIn: false, onBreak: false, status: "Off Duty" },
    }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = seedState();
    setState({ ...fresh, officer: { ...fresh.officer, photo: state.officer.photo } });
    setLoggedIn(false);
    setModal(null);
    toast("Demo data has been reset.", "info");
  }, [state.officer.photo, toast]);

  const toggleBreak = useCallback(() => {
    setState((s) => {
      if (!s.officer.clockedIn) {
        window.setTimeout(() => toast("Clock in first to start a break.", "warning"), 0);
        return s;
      }
      const onBreak = !s.officer.onBreak;
      const status = onBreak ? "Out on Break" : "On Duty";
      window.setTimeout(
        () => toast(onBreak ? "Out on Break — shift timer paused." : "Back On Duty — shift timer resumed.", onBreak ? "warning" : "success"),
        0
      );
      return { ...s, officer: { ...s.officer, onBreak, status } };
    });
  }, [toast]);

  const toggleClock = useCallback(() => {
    setState((s) => {
      const clockedIn = !s.officer.clockedIn;
      const status = clockedIn ? "On Duty" : "Off Duty";
      window.setTimeout(() => toast(clockedIn ? "Clocked in." : "Clocked out for shift.", "info"), 0);
      return { ...s, officer: { ...s.officer, clockedIn, onBreak: false, status } };
    });
  }, [toast]);

  const autoAssignNext = useCallback(() => {
    setState((s) => {
      const avail = s.officersRoster.find((o) => o.activeCases === 0);
      const unassigned = s.cases.find((c) => c.assignedTeam === "Unassigned");
      if (!avail) {
        window.setTimeout(() => toast("No available officers with 0 active cases.", "warning"), 0);
        return s;
      }
      if (!unassigned) {
        window.setTimeout(() => toast("All current cases are already assigned!", "info"), 0);
        return s;
      }
      const roster = s.officersRoster.map((o) =>
        o.id === avail.id ? { ...o, activeCases: o.activeCases + 1, status: "Active" } : o
      );
      const cases = s.cases.map((c) =>
        c.id === unassigned.id ? { ...c, assignedTeam: `${avail.name} (${avail.unit})` } : c
      );
      window.setTimeout(() => {
        toast(`Auto-assigned ${unassigned.id} to ${avail.name}!`, "success");
      }, 0);
      // audit added via effect-free direct call is awkward; add inline
      const auditEntry: AuditEntry = {
        action: "Auto-Assign Rotation",
        target: `${unassigned.id} → ${avail.name}`,
        recordedBy: s.officer.name,
        approvedBy: "System Rotation",
        deletedBy: "—",
        source: "Dashboard & Rotation",
        time: nowTime(),
      };
      return { ...s, officersRoster: roster, cases, auditLog: [auditEntry, ...s.auditLog] };
    });
  }, [toast]);

  const createCase = useCallback(
    (c: CaseRecord) => {
      setState((s) => ({
        ...s,
        cases: [c, ...s.cases],
        auditLog: [
          {
            action: "Case Created",
            target: `${c.id} (${c.type})`,
            recordedBy: s.officer.name,
            approvedBy: "Auto-Verified",
            deletedBy: "—",
            source: "New Case Intake",
            time: nowTime(),
          } satisfies AuditEntry,
          ...s.auditLog,
        ],
      }));
      toast(`Case ${c.id} saved!`, "success");
    },
    [toast]
  );

  const runBiometric = useCallback(
    (suspectId: string, type: BiometricType) => {
      toast(`Running ${type} biometric scan...`, "info");
      window.setTimeout(() => {
        setState((s) => {
          const suspects = s.suspects.map((x) => {
            if (x.id !== suspectId) return x;
            const b = { ...x.biometrics };
            if (type === "fingerprint")
              b.fingerprint = { captured: true, hash: `FP-${Math.floor(1000 + Math.random() * 9000)}-ZRP` };
            if (type === "facial")
              b.facial = { captured: true, score: `${(93 + Math.random() * 6).toFixed(1)}% Match` };
            if (type === "voice")
              b.voice = { captured: true, id: `VP-${Math.floor(1000 + Math.random() * 9000)}-OK` };
            if (type === "dna")
              b.dna = { captured: true, kit: `DNA-${Math.floor(1000 + Math.random() * 9000)}-LAB` };
            return { ...x, biometrics: b };
          });
          const sName = s.suspects.find((x) => x.id === suspectId)?.name ?? suspectId;
          window.setTimeout(() => toast(`${type.toUpperCase()} match confirmed!`, "success"), 0);
          return {
            ...s,
            suspects,
            auditLog: [
              {
                action: "Biometric Scan",
                target: `${suspectId} (${sName}) (${type.toUpperCase()})`,
                recordedBy: s.officer.name,
                approvedBy: "System Verified",
                deletedBy: "—",
                source: "Accused & Biometrics",
                time: nowTime(),
              } satisfies AuditEntry,
              ...s.auditLog,
            ],
          };
        });
      }, 600);
    },
    [toast]
  );

  const markReturned = useCallback(
    (id: string) => {
      let itemDesc = "";
      setState((s) => {
        itemDesc = s.belongings.find((x) => x.id === id)?.item ?? id;
        return {
          ...s,
          belongings: s.belongings.map((b) =>
            b.id === id ? { ...b, status: "Returned to Owner", returnedAt: nowTime() } : b
          ),
          auditLog: [
            {
              action: "Property Returned",
              target: itemDesc,
              recordedBy: s.officer.name,
              approvedBy: s.officer.name,
              deletedBy: "—",
              source: "Evidence & Belongings",
              time: nowTime(),
            } satisfies AuditEntry,
            ...s.auditLog,
          ],
        };
      });
      toast("Item marked returned & signed off.", "success");
    },
    [toast]
  );

  const saveCivil = useCallback(
    (data: { category: string; title: string; parties: string; details: string }) => {
      const id = `CV-2026-${884 + state.civilCases.length}`;
      const entry = {
        id,
        category: data.category,
        title: data.title || "New Civil Matter",
        parties: data.parties || "Recorded Parties",
        ref: `REG-${Math.floor(1000 + Math.random() * 9000)}`,
        registrar: state.officer.name,
        status: "Registered",
        details: data.details || "Filed via Civil Registry.",
      };
      setState((s) => ({
        ...s,
        civilCases: [entry, ...s.civilCases],
        auditLog: [
          {
            action: "Civil Matter Filed",
            target: id,
            recordedBy: s.officer.name,
            approvedBy: s.officer.name,
            deletedBy: "—",
            source: "Civil Cases & Registry",
            time: nowTime(),
          } satisfies AuditEntry,
          ...s.auditLog,
        ],
      }));
      closeModal();
      toast(`Civil matter ${id} registered!`, "success");
    },
    [state.civilCases.length, state.officer.name, closeModal, toast]
  );

  const reassignDormant = useCallback(
    (id: string) => {
      setState((s) => {
        const idx = s.dormantCases.findIndex((x) => x.id === id);
        if (idx === -1) return s;
        const item = s.dormantCases[idx];
        const avail = s.officersRoster.find((o) => o.activeCases === 0) ?? s.officersRoster[0];
        const dormantCases = s.dormantCases.filter((_, i) => i !== idx);
        const officersRoster = s.officersRoster.map((o) =>
          o.id === avail.id ? { ...o, activeCases: o.activeCases + 1 } : o
        );
        const newCase: CaseRecord = {
          id: item.id,
          type: item.title + " (Reactivated)",
          source: "Dormant Recovery",
          date: nowTime(),
          location: "See original file",
          arrestStatus: "Under Investigation",
          appearanceDate: "TBD",
          prosecutor: "Pending",
          defenseLawyer: "None",
          assignedTeam: `${avail.name} (${avail.unit})`,
          department: "CID Review",
          statement: `Reactivated from Dormant Queue. Missing item: ${item.missing}`,
          files: [],
          recordedBy: s.officer.name,
        };
        window.setTimeout(() => {
          toast(`${item.id} re-assigned to ${avail.name} and moved to active cases!`, "success");
        }, 0);
        return {
          ...s,
          dormantCases,
          officersRoster,
          cases: [newCase, ...s.cases],
          auditLog: [
            {
              action: "Dormant Reactivated",
              target: `${item.id} → ${avail.name}`,
              recordedBy: s.officer.name,
              approvedBy: s.officer.name,
              deletedBy: "—",
              source: "Dormant & Unresolved",
              time: nowTime(),
            } satisfies AuditEntry,
            ...s.auditLog,
          ],
        };
      });
    },
    [toast]
  );

  const checkInGPS = useCallback(() => {
    const push = (coords: string) => {
      setState((s) => ({
        ...s,
        officer: { ...s.officer, status: "In Field" },
        fieldLogs: [
          {
            officer: s.officer.name,
            location: s.officer.unit + " Sector",
            coords,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
          ...s.fieldLogs,
        ],
      }));
      toast(`GPS recorded: ${coords}`, "success");
    };
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => push(`${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)}`),
        () => push("-20.1842, 28.5610")
      );
    } else {
      push("-20.1842, 28.5610");
    }
  }, [toast]);

  const toggleBoardApproval = useCallback(
    (bmId: string) => {
      setState((s) => {
        if (s.officer.role !== "Super Admin") {
          window.setTimeout(() => toast("Only Super Admin can collect board sign-offs.", "danger"), 0);
          return s;
        }
        return {
          ...s,
          boardMembers: s.boardMembers.map((b) =>
            b.id === bmId ? { ...b, approved: !b.approved } : b
          ),
        };
      });
    },
    [toast]
  );

  const initiateBoardDelete = useCallback(
    (caseId: string) => {
      const c = state.cases.find((x) => x.id === caseId);
      if (!c) return;
      setModal({ type: "confirmDelete", caseId, title: `${c.id} (${c.type})`, sourceModule: "Criminal Cases" });
    },
    [state.cases]
  );

  const confirmDelete = useCallback(
    (caseId: string) => {
      closeModal();
      setState((s) => {
        const c = s.cases.find((x) => x.id === caseId);
        if (!c) return s;
        const count = s.boardMembers.filter((b) => b.approved).length;
        return {
          ...s,
          cases: s.cases.filter((x) => x.id !== caseId),
          cloudVault: [
            {
              id: "CVLT-" + Date.now(),
              originalId: c.id,
              title: c.type,
              sourceModule: "Criminal Cases",
              deletedBy: s.officer.name,
              approvedBy: `${count}/5 Board Members`,
              deletedAt: nowTime(),
              type: "Case Record",
            },
            ...s.cloudVault,
          ],
          boardMembers: s.boardMembers.map((b) => ({ ...b, approved: false })),
          auditLog: [
            {
              action: "Board-Approved Delete",
              target: `${c.id} (${c.type})`,
              recordedBy: s.officer.name,
              approvedBy: `${count}/5 Board Members`,
              deletedBy: s.officer.name,
              source: "Super Admin & Vault",
              time: nowTime(),
            } satisfies AuditEntry,
            ...s.auditLog,
          ],
        };
      });
      toast(`${caseId} moved to Cloud Backup Vault!`, "warning");
    },
    [closeModal, toast]
  );

  const restoreFromVault = useCallback(
    (vaultId: string) => {
      setState((s) => {
        const idx = s.cloudVault.findIndex((v) => v.id === vaultId);
        if (idx === -1) return s;
        const item = s.cloudVault[idx];
        const cloudVault = s.cloudVault.filter((_, i) => i !== idx);
        let cases = s.cases;
        if (item.sourceModule === "Criminal Cases") {
          cases = [
            {
              id: item.originalId,
              type: item.title + " (Restored)",
              source: "Cloud Vault Restore",
              date: nowTime(),
              location: "Restored from backup",
              arrestStatus: "Under Investigation",
              appearanceDate: "TBD",
              prosecutor: "Pending",
              defenseLawyer: "None",
              assignedTeam: "Unassigned",
              department: "Station Intake",
              statement: "Restored from Cloud Backup Vault.",
              files: [],
              recordedBy: s.officer.name,
            } satisfies CaseRecord,
            ...s.cases,
          ];
        }
        window.setTimeout(() => {
          toast(`${item.originalId} restored to ${item.sourceModule}!`, "success");
        }, 0);
        return {
          ...s,
          cloudVault,
          cases,
          auditLog: [
            {
              action: "Restored from Vault",
              target: `${item.originalId} (${item.title})`,
              recordedBy: s.officer.name,
              approvedBy: s.officer.name,
              deletedBy: "—",
              source: item.sourceModule,
              time: nowTime(),
            } satisfies AuditEntry,
            ...s.auditLog,
          ],
        };
      });
    },
    [toast]
  );

  const setPendingDeletionCaseId = useCallback((id: string) => {
    setState((s) => ({ ...s, pendingDeletionCaseId: id }));
  }, []);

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
    loggedIn,
    hydrated,
    toasts,
    modal,
    toast,
    openModal,
    closeModal,
    login,
    logout,
    resetDemo,
    toggleBreak,
    toggleClock,
    addAudit,
    autoAssignNext,
    createCase,
    runBiometric,
    markReturned,
    saveCivil,
    reassignDormant,
    checkInGPS,
    toggleBoardApproval,
    initiateBoardDelete,
    confirmDelete,
    restoreFromVault,
    setPendingDeletionCaseId,
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used within PortalProvider");
  return ctx;
}
