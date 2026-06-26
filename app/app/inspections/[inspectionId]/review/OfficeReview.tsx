"use client";

import { useState } from "react";
import Link from "next/link";
import type { Inspection, InspectionItem, Property, User } from "@/lib/domain";
import {
  isItemFinished, getUnfinishedItems, inspectionReadyForOfficial,
  calculateInspectionTotal, getCondition, WEAR_AND_TEAR,
} from "@/lib/domain";
import { ConditionBadge } from "@/components/condition/ConditionBadge";
import { RadioList } from "@/components/ui/RadioList";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatMoney, formatDateShort } from "@/lib/format";
import { AlertTriangle, ChevronDown, ChevronRight, Check } from "lucide-react";

interface Props {
  inspection: Inspection;
  property: Property | null;
  inspector: User | null;
  admin: User | null;
}

export function OfficeReview({ inspection: initialInspection, property, inspector, admin }: Props) {
  const [inspection, setInspection] = useState<Inspection>(initialInspection);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(
    // Auto-expand unfinished items on load
    new Set(initialInspection.items.filter((it) => !isItemFinished(it)).map((it) => it.id))
  );
  const [saving, setSaving] = useState(false);
  const [markingOfficial, setMarkingOfficial] = useState(false);

  const unfinished = getUnfinishedItems(inspection);
  const ready = inspectionReadyForOfficial(inspection);
  const total = calculateInspectionTotal(inspection);

  const toggleItem = (id: string) =>
    setExpandedItems((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const selectRepair = (itemId: string, repairId: string) => {
    setInspection((prev) => ({
      ...prev,
      items: prev.items.map((it) => {
        if (it.id !== itemId) return it;
        const snapshot = prev.templateSnapshot;
        // Find cost from snapshotted template
        let costFrozen = 0;
        for (const room of snapshot.rooms) {
          for (const tmplItem of room.items) {
            if (tmplItem.id === it.templateItemId) {
              if (repairId === WEAR_AND_TEAR.id) {
                costFrozen = 0;
              } else {
                const opt = tmplItem.repairOptions.find((o) => o.id === repairId);
                costFrozen = opt?.cost ?? 0;
              }
            }
          }
        }
        return { ...it, selectedRepairId: repairId, costFrozen };
      }),
    }));
    // Collapse item after selection
    setExpandedItems((prev) => {
      const next = new Set(prev);
      next.delete(itemId);
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    // TODO(backend): persist via saveInspection()
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
  };

  const handleMarkOfficial = async () => {
    if (!ready) return;
    setMarkingOfficial(true);
    // TODO(backend): transition inspection to official status
    await new Promise((r) => setTimeout(r, 800));
    setInspection((prev) => ({ ...prev, status: "official" }));
    setMarkingOfficial(false);
  };

  // Group items by room using snapshotted template
  const roomMap = new Map(inspection.templateSnapshot.rooms.map((r) => [r.id, r]));
  const itemsByRoom = new Map<string, InspectionItem[]>();
  for (const item of inspection.items) {
    const arr = itemsByRoom.get(item.templateRoomId) ?? [];
    arr.push(item);
    itemsByRoom.set(item.templateRoomId, arr);
  }

  const isWorkflow = inspection.deployMode === "workflow";

  return (
    <div className="flex flex-col min-h-screen">
      {/* Page content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-8 py-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-ink-900">Office Review</h1>
              <Badge variant={inspection.status} />
              <Badge variant={inspection.deployMode} />
            </div>
            <div className="text-sm text-ink-500">
              {property?.label} · {property?.address}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="md" onClick={handleSave} loading={saving}>
              Save
            </Button>
            <Link href={`/app/inspections/${inspection.id}/report`}>
              <Button variant="ghost" size="md">View Report</Button>
            </Link>
          </div>
        </div>

        {/* Meta strip */}
        <div className="flex items-center gap-6 text-xs text-ink-500 mb-6 font-mono">
          <span>
            Inspector: <span className="text-ink-700">{inspector?.name ?? "—"}</span>
          </span>
          <span>·</span>
          <span>
            Administrator: <span className="text-ink-700">{admin?.name ?? "—"}</span>
          </span>
          <span>·</span>
          <span>
            {inspection.scheduledDate ? formatDateShort(inspection.scheduledDate) : "—"}
          </span>
          <span>·</span>
          <span className="capitalize">{inspection.inspectionType}</span>
        </div>

        {/* Deploy mode callout */}
        {isWorkflow && (
          <div className="bg-indigo-50 border border-indigo-600/20 rounded-card px-4 py-3 text-sm text-indigo-700 mb-6">
            <strong>Workflow mode:</strong> The inspector recorded conditions in the field. Select a repair option for each item below to set charges.
          </div>
        )}

        {/* Unfinished warning */}
        {unfinished.length > 0 && (
          <div className="bg-fair-tint border border-fair/30 rounded-card px-4 py-3 mb-6 flex items-start gap-3">
            <AlertTriangle size={16} className="text-fair mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-fair">
                {unfinished.length} item{unfinished.length !== 1 ? "s" : ""} need{unfinished.length === 1 ? "s" : ""} a repair selection
              </div>
              <div className="text-xs text-fair/80 mt-0.5">
                All items must have a repair selected (or "Wear & tear — no charge") before this inspection can be marked official.
              </div>
            </div>
          </div>
        )}

        {/* Items by room */}
        {inspection.templateSnapshot.rooms.map((room) => {
          const items = itemsByRoom.get(room.id) ?? [];
          if (items.length === 0) return null;
          return (
            <div key={room.id} className="mb-8">
              <h2 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-3">
                {room.name}
              </h2>
              <div className="flex flex-col gap-2">
                {items.map((item) => {
                  const tmplRoom = roomMap.get(item.templateRoomId);
                  const tmplItem = tmplRoom?.items.find((i) => i.id === item.templateItemId);
                  const finished = isItemFinished(item);
                  const expanded = expandedItems.has(item.id);

                  return (
                    <ReviewItemCard
                      key={item.id}
                      item={item}
                      tmplItem={tmplItem}
                      finished={finished}
                      expanded={expanded}
                      onToggle={() => toggleItem(item.id)}
                      onSelectRepair={(repairId) => selectRepair(item.id, repairId)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Totals bar — fixed at bottom */}
      <div
        className="sticky bottom-0 w-full px-8 py-4 flex items-center gap-6"
        style={{ backgroundColor: "var(--color-banner)" }}
      >
        <div className="flex-1 flex items-center gap-8">
          <div>
            <div className="text-[11px] text-white/50 uppercase tracking-wide font-medium">Items</div>
            <div className="font-mono text-white text-sm mt-0.5">
              {inspection.items.filter(isItemFinished).length} / {inspection.items.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-white/50 uppercase tracking-wide font-medium">Unfinished</div>
            <div
              className={[
                "font-mono text-sm mt-0.5",
                unfinished.length > 0 ? "text-fair" : "text-good",
              ].join(" ")}
            >
              {unfinished.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-white/50 uppercase tracking-wide font-medium">Total Charges</div>
            <div className="font-mono text-white text-[22px] font-semibold mt-0.5">
              {formatMoney(total)}
            </div>
          </div>
        </div>
        <Button
          variant="primary"
          size="lg"
          disabled={!ready || inspection.status === "official"}
          loading={markingOfficial}
          onClick={handleMarkOfficial}
        >
          {inspection.status === "official" ? (
            <>
              <Check size={16} />
              Official
            </>
          ) : (
            "Mark Official"
          )}
        </Button>
      </div>
    </div>
  );
}

// ─── ReviewItemCard ───────────────────────────────────────────────────────────

interface ReviewItemCardProps {
  item: InspectionItem;
  tmplItem: { id: string; name: string; repairOptions: Array<{ id: string; name: string; cost: number; noCharge?: boolean }> } | undefined;
  finished: boolean;
  expanded: boolean;
  onToggle: () => void;
  onSelectRepair: (repairId: string) => void;
}

function ReviewItemCard({
  item, tmplItem, finished, expanded, onToggle, onSelectRepair,
}: ReviewItemCardProps) {
  const condition = item.condition ? getCondition(item.condition) : null;

  const repairOptions = tmplItem?.repairOptions ?? [];
  const selectedRepair = repairOptions.find((r) => r.id === item.selectedRepairId);

  return (
    <div
      className={[
        "bg-white rounded-card border-2 transition-colors duration-150",
        !finished ? "border-fair/40" : "border-border",
      ].join(" ")}
    >
      {/* Item header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
      >
        {/* Finish state indicator */}
        <span
          className={[
            "w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2",
            finished
              ? "bg-good border-good"
              : "bg-white border-ink-300",
          ].join(" ")}
        >
          {finished && <Check size={11} color="white" strokeWidth={2.5} />}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-ink-900">{tmplItem?.name ?? "—"}</span>
            <span className="font-mono text-[11px] text-ink-400">{item.itemCode}</span>
            {item.condition && (
              <ConditionBadge rating={item.condition} />
            )}
          </div>
          {item.note && (
            <div className="text-xs text-ink-500 mt-0.5 truncate">{item.note}</div>
          )}
        </div>

        {/* Repair / charge summary */}
        <div className="flex items-center gap-3 shrink-0">
          {selectedRepair ? (
            <>
              <span className="text-xs text-ink-700">{selectedRepair.name}</span>
              <span
                className={[
                  "font-mono text-sm font-semibold",
                  selectedRepair.noCharge ? "text-ink-400" : "text-ink-900",
                ].join(" ")}
              >
                {selectedRepair.noCharge ? "—" : formatMoney(selectedRepair.cost)}
              </span>
            </>
          ) : (
            <span className="text-xs text-fair font-medium">Select repair →</span>
          )}
          {expanded ? (
            <ChevronDown size={14} className="text-ink-500" />
          ) : (
            <ChevronRight size={14} className="text-ink-500" />
          )}
        </div>
      </button>

      {/* Repair selection */}
      {expanded && (
        <div className="border-t border-border px-4 py-4">
          {item.note && (
            <div className="text-xs text-ink-700 bg-surface rounded-card px-3 py-2 mb-3 border border-border">
              <span className="font-medium text-ink-500">Field note: </span>
              {item.note}
            </div>
          )}
          <div className="text-xs font-semibold text-ink-500 uppercase tracking-wide mb-2">
            Select Repair
          </div>
          <RadioList
            name={`repair-${item.id}`}
            value={item.selectedRepairId}
            onChange={onSelectRepair}
            options={repairOptions.map((ro) => ({
              id: ro.id,
              label: ro.name,
              meta: ro.noCharge ? "No charge" : formatMoney(ro.cost),
            }))}
          />
        </div>
      )}
    </div>
  );
}
