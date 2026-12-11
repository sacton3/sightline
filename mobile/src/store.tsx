/**
 * Field-app state. Offline-first: the whole workspace is persisted to
 * localStorage (photos go to IndexedDB, see photos.ts).
 *
 * This mirrors the web app's data-layer seam (lib/data/index.ts): every
 * mutation goes through one of the actions below, so wiring a sync backend
 * later means replacing `persist()` / `load()` with a sync queue.
 * TODO(backend): push mutations to the API and pull assigned inspections.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type {
  ConditionRating, Inspection, InspectionItem, InspectionType, DeployMode,
  Organization, Property, Template, User, UnitType,
} from "@/lib/domain";
import { WEAR_AND_TEAR } from "@/lib/domain";
import {
  seedOrg, seedUsers, seedProperties, seedTemplate, seedMoveInTemplate,
  seedMoveOutInspection, seedMoveInInspection,
} from "@/lib/data/seed";
import { generateItemCode } from "@/lib/format";
import { clearPhotos, deletePhoto } from "./photos";

export interface Signature {
  dataUrl: string;
  name: string;
  signedAt: string;
}

export interface ReportMeta {
  inspectionId: string;
  status: "draft" | "sent";
  generatedAt: string;
  sentAt?: string;
  signatures: { inspector?: Signature; tenant?: Signature };
  tenantName?: string;
}

export interface AppState {
  version: 1;
  org: Organization;
  users: User[];
  currentUserId: string;
  properties: Property[];
  templates: Template[];
  inspections: Inspection[];
  reports: Record<string, ReportMeta>;
  onboarded: boolean;
}

const KEY = "sightline-field-v1";

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const now = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** Build the item list for a new inspection from a frozen template snapshot. */
export function itemsFromTemplate(t: Template): InspectionItem[] {
  const items: InspectionItem[] = [];
  for (const room of [...t.rooms].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const seen = new Map<string, number>();
    for (const it of [...room.items].sort((a, b) => a.sortOrder - b.sortOrder)) {
      const n = (seen.get(it.abbrev) ?? 0) + 1;
      seen.set(it.abbrev, n);
      items.push({
        id: uid("ii"),
        templateRoomId: room.id,
        templateItemId: it.id,
        itemCode: generateItemCode(room.abbrev, it.abbrev, n),
        condition: null,
        selectedRepairId: null,
        costFrozen: null,
        note: "",
        photos: [],
      });
    }
  }
  return items;
}

function seedState(): AppState {
  // A third, in-progress inspection so the capture flow has something to do.
  const periodicTemplate: Template = {
    ...clone(seedTemplate),
    id: "tmpl-03",
    name: "Studio — Periodic Check",
    inspectionType: "periodic",
    unitType: "studio",
    rooms: clone(seedTemplate.rooms).filter((r) => r.id !== "room-bed"),
  };
  const capture: Inspection = {
    id: "insp-03",
    orgId: seedOrg.id,
    propertyId: "prop-03",
    inspectionType: "move-out",
    deployMode: "on-site",
    status: "in-progress",
    inspectorId: "user-01",
    administratorId: "user-01",
    templateSnapshot: clone(seedTemplate),
    items: itemsFromTemplate(seedTemplate),
    scheduledDate: today(),
    createdAt: now(),
  };
  return {
    version: 1,
    org: clone(seedOrg),
    users: clone(seedUsers),
    currentUserId: seedUsers[0].id,
    properties: clone(seedProperties),
    templates: clone([seedTemplate, seedMoveInTemplate, periodicTemplate]),
    inspections: clone([capture, seedMoveOutInspection, seedMoveInInspection]),
    reports: {
      "insp-01": { inspectionId: "insp-01", status: "draft", generatedAt: "2024-06-11T08:00:00.000Z", signatures: {} },
      "insp-02": { inspectionId: "insp-02", status: "sent", generatedAt: "2024-05-01T12:00:00.000Z", sentAt: "2024-05-01T12:10:00.000Z", signatures: {} },
    },
    onboarded: false,
  };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as AppState;
      if (s.version === 1) return s;
    }
  } catch { /* corrupted — fall through to seed */ }
  return seedState();
}

/** Cost lookup always reads the inspection's frozen snapshot, never the live template. */
export function repairCost(insp: Inspection, item: InspectionItem, repairId: string): number {
  if (repairId === WEAR_AND_TEAR.id) return 0;
  for (const room of insp.templateSnapshot.rooms)
    for (const t of room.items)
      if (t.id === item.templateItemId) return t.repairOptions.find((o) => o.id === repairId)?.cost ?? 0;
  return 0;
}

export interface NewInspectionInput {
  propertyId: string;
  templateId: string;
  inspectionType: InspectionType;
  deployMode: DeployMode;
  scheduledDate: string;
  inspectorId: string;
  administratorId: string;
}

function useStoreImpl() {
  const [state, setState] = useState<AppState>(load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.error("persist failed", e); }
  }, [state]);

  const patchInspection = useCallback((id: string, fn: (i: Inspection) => Inspection) => {
    setState((s) => ({ ...s, inspections: s.inspections.map((i) => (i.id === id ? fn(i) : i)) }));
  }, []);

  const patchItem = useCallback((inspId: string, itemId: string, fn: (it: InspectionItem, insp: Inspection) => InspectionItem) => {
    patchInspection(inspId, (insp) => ({ ...insp, items: insp.items.map((it) => (it.id === itemId ? fn(it, insp) : it)) }));
  }, [patchInspection]);

  const actions = useMemo(() => ({
    setCurrentUser: (id: string) => setState((s) => ({ ...s, currentUserId: id })),
    finishOnboarding: () => setState((s) => ({ ...s, onboarded: true })),

    createInspection(input: NewInspectionInput): string {
      const id = uid("insp");
      setState((s) => {
        const tmpl = s.templates.find((t) => t.id === input.templateId)!;
        const snapshot = clone(tmpl);
        const insp: Inspection = {
          id, orgId: s.org.id, propertyId: input.propertyId,
          inspectionType: input.inspectionType, deployMode: input.deployMode,
          status: "in-progress",
          inspectorId: input.inspectorId, administratorId: input.administratorId,
          templateSnapshot: snapshot, items: itemsFromTemplate(snapshot),
          scheduledDate: input.scheduledDate, createdAt: now(),
        };
        return { ...s, inspections: [insp, ...s.inspections] };
      });
      return id;
    },

    deleteInspection(id: string) {
      setState((s) => {
        const insp = s.inspections.find((i) => i.id === id);
        insp?.items.forEach((it) => it.photos.forEach((p) => p.startsWith("idb:") && deletePhoto(p)));
        const reports = { ...s.reports }; delete reports[id];
        return { ...s, inspections: s.inspections.filter((i) => i.id !== id), reports };
      });
    },

    /**
     * Rate an item. Non-chargeback inspections (move-in / periodic) and "Good"
     * ratings default to the wear-&-tear option so the item is finished; for
     * move-out the repair choice is otherwise left for the inspector (on-site)
     * or the office (workflow).
     */
    rateItem(inspId: string, itemId: string, rating: ConditionRating) {
      patchItem(inspId, itemId, (it, insp) => {
        const chargeback = insp.inspectionType === "move-out";
        let { selectedRepairId, costFrozen } = it;
        if (!chargeback || rating === "good") { selectedRepairId = WEAR_AND_TEAR.id; costFrozen = 0; }
        else if (it.condition === "good" && selectedRepairId === WEAR_AND_TEAR.id) { selectedRepairId = null; costFrozen = null; }
        return { ...it, condition: rating, selectedRepairId, costFrozen };
      });
    },

    selectRepair(inspId: string, itemId: string, repairId: string) {
      patchItem(inspId, itemId, (it, insp) => ({ ...it, selectedRepairId: repairId, costFrozen: repairCost(insp, it, repairId) }));
    },

    setNote: (inspId: string, itemId: string, note: string) => patchItem(inspId, itemId, (it) => ({ ...it, note })),
    addPhoto: (inspId: string, itemId: string, ref: string) => patchItem(inspId, itemId, (it) => ({ ...it, photos: [...it.photos, ref] })),
    removePhoto(inspId: string, itemId: string, ref: string) {
      if (ref.startsWith("idb:")) deletePhoto(ref);
      patchItem(inspId, itemId, (it) => ({ ...it, photos: it.photos.filter((p) => p !== ref) }));
    },

    completeFieldWork(id: string) {
      patchInspection(id, (i) => ({ ...i, status: "field-complete", completedAt: now() }));
    },
    reopen(id: string) {
      patchInspection(id, (i) => ({ ...i, status: "in-progress" }));
    },
    markOfficial(id: string) {
      setState((s) => ({
        ...s,
        inspections: s.inspections.map((i) => (i.id === id ? { ...i, status: "official", completedAt: i.completedAt ?? now() } : i)),
        reports: { ...s.reports, [id]: s.reports[id] ?? { inspectionId: id, status: "draft", generatedAt: now(), signatures: {} } },
      }));
    },

    signReport(id: string, who: "inspector" | "tenant", sig: Signature | undefined) {
      setState((s) => {
        const r = s.reports[id] ?? { inspectionId: id, status: "draft", generatedAt: now(), signatures: {} };
        return { ...s, reports: { ...s.reports, [id]: { ...r, signatures: { ...r.signatures, [who]: sig } } } };
      });
    },
    setTenantName(id: string, tenantName: string) {
      setState((s) => {
        const r = s.reports[id] ?? { inspectionId: id, status: "draft", generatedAt: now(), signatures: {} };
        return { ...s, reports: { ...s.reports, [id]: { ...r, tenantName } } };
      });
    },
    markReportSent(id: string) {
      setState((s) => {
        const r = s.reports[id];
        if (!r) return s;
        return { ...s, reports: { ...s.reports, [id]: { ...r, status: "sent", sentAt: now() } } };
      });
    },

    addProperty(p: { label: string; address: string; unitType: UnitType }): string {
      const id = uid("prop");
      setState((s) => ({ ...s, properties: [...s.properties, { ...p, id, orgId: s.org.id, createdAt: now() }] }));
      return id;
    },

    saveTemplate(t: Template) {
      setState((s) => ({ ...s, templates: s.templates.map((x) => (x.id === t.id ? { ...t, updatedAt: now() } : x)) }));
    },
    duplicateTemplate(id: string): string {
      const nid = uid("tmpl");
      setState((s) => {
        const t = s.templates.find((x) => x.id === id)!;
        return { ...s, templates: [...s.templates, { ...clone(t), id: nid, name: `${t.name} (copy)`, createdAt: now(), updatedAt: now() }] };
      });
      return nid;
    },

    async resetDemo() {
      await clearPhotos().catch(() => {});
      localStorage.removeItem(KEY);
      setState(seedState());
    },
  }), [patchInspection, patchItem]);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? state.users[0];
  return { state, currentUser, ...actions };
}

type Store = ReturnType<typeof useStoreImpl>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useStoreImpl();
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
}

/** Convenience lookups for a single inspection. */
export function useInspection(id: string | undefined) {
  const { state } = useStore();
  const inspection = state.inspections.find((i) => i.id === id) ?? null;
  const property = inspection ? state.properties.find((p) => p.id === inspection.propertyId) ?? null : null;
  const inspector = inspection ? state.users.find((u) => u.id === inspection.inspectorId) ?? null : null;
  const admin = inspection ? state.users.find((u) => u.id === inspection.administratorId) ?? null : null;
  const report = id ? state.reports[id] ?? null : null;
  return { inspection, property, inspector, admin, report };
}

export function findTemplateItem(insp: Inspection, item: InspectionItem) {
  const room = insp.templateSnapshot.rooms.find((r) => r.id === item.templateRoomId);
  const tItem = room?.items.find((t) => t.id === item.templateItemId);
  return { room, tItem };
}

export function repairName(insp: Inspection, item: InspectionItem): string | null {
  if (!item.selectedRepairId) return null;
  if (item.selectedRepairId === WEAR_AND_TEAR.id) return WEAR_AND_TEAR.name;
  return findTemplateItem(insp, item).tItem?.repairOptions.find((o) => o.id === item.selectedRepairId)?.name ?? null;
}
