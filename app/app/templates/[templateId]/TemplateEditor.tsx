"use client";

import { useState, useCallback } from "react";
import type { Template, TemplateRoom, TemplateItem, RepairOption } from "@/lib/domain";
import { WEAR_AND_TEAR } from "@/lib/domain";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatMoney } from "@/lib/format";
import { ChevronDown, ChevronRight, Plus, Trash2, GripVertical } from "lucide-react";

interface Props {
  initialTemplate: Template;
}

type SaveState = "idle" | "saving" | "saved";

export function TemplateEditor({ initialTemplate }: Props) {
  const [template, setTemplate] = useState<Template>(initialTemplate);
  const [expandedRooms, setExpandedRooms] = useState<Set<string>>(
    new Set(initialTemplate.rooms.map((r) => r.id))
  );
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const toggleRoom = (id: string) =>
    setExpandedRooms((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleItem = (id: string) =>
    setExpandedItems((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const updateRoomName = (roomId: string, name: string) =>
    setTemplate((t) => ({
      ...t,
      rooms: t.rooms.map((r) => (r.id === roomId ? { ...r, name } : r)),
    }));

  const updateItemName = (roomId: string, itemId: string, name: string) =>
    setTemplate((t) => ({
      ...t,
      rooms: t.rooms.map((r) =>
        r.id === roomId
          ? { ...r, items: r.items.map((it) => (it.id === itemId ? { ...it, name } : it)) }
          : r
      ),
    }));

  const updateRepairOption = (
    roomId: string,
    itemId: string,
    repairId: string,
    field: "name" | "cost",
    value: string
  ) =>
    setTemplate((t) => ({
      ...t,
      rooms: t.rooms.map((r) =>
        r.id !== roomId
          ? r
          : {
              ...r,
              items: r.items.map((it) =>
                it.id !== itemId
                  ? it
                  : {
                      ...it,
                      repairOptions: it.repairOptions.map((ro) =>
                        ro.id !== repairId
                          ? ro
                          : field === "cost"
                          ? { ...ro, cost: Math.max(0, parseInt(value) || 0) }
                          : { ...ro, name: value }
                      ),
                    }
              ),
            }
      ),
    }));

  const addRepairOption = (roomId: string, itemId: string) => {
    const id = `ro-${Date.now()}`;
    setTemplate((t) => ({
      ...t,
      rooms: t.rooms.map((r) =>
        r.id !== roomId
          ? r
          : {
              ...r,
              items: r.items.map((it) =>
                it.id !== itemId
                  ? it
                  : {
                      ...it,
                      repairOptions: [
                        ...it.repairOptions,
                        { id, name: "New repair option", cost: 0 },
                      ],
                    }
              ),
            }
      ),
    }));
  };

  const removeRepairOption = (roomId: string, itemId: string, repairId: string) =>
    setTemplate((t) => ({
      ...t,
      rooms: t.rooms.map((r) =>
        r.id !== roomId
          ? r
          : {
              ...r,
              items: r.items.map((it) =>
                it.id !== itemId
                  ? it
                  : {
                      ...it,
                      repairOptions: it.repairOptions.filter((ro) => ro.id !== repairId),
                    }
              ),
            }
      ),
    }));

  const addItem = (roomId: string) => {
    const id = `item-${Date.now()}`;
    setTemplate((t) => ({
      ...t,
      rooms: t.rooms.map((r) =>
        r.id !== roomId
          ? r
          : {
              ...r,
              items: [
                ...r.items,
                {
                  id,
                  name: "New Item",
                  abbrev: "NW",
                  sortOrder: r.items.length,
                  applicableRatings: ["good", "fair", "poor", "damaged"],
                  repairOptions: [WEAR_AND_TEAR],
                },
              ],
            }
      ),
    }));
    setExpandedItems((prev) => new Set([...prev, id]));
  };

  const removeItem = (roomId: string, itemId: string) =>
    setTemplate((t) => ({
      ...t,
      rooms: t.rooms.map((r) =>
        r.id !== roomId ? r : { ...r, items: r.items.filter((it) => it.id !== itemId) }
      ),
    }));

  const addRoom = () => {
    const id = `room-${Date.now()}`;
    setTemplate((t) => ({
      ...t,
      rooms: [
        ...t.rooms,
        {
          id,
          name: "New Room",
          abbrev: "NR",
          sortOrder: t.rooms.length,
          items: [],
        },
      ],
    }));
    setExpandedRooms((prev) => new Set([...prev, id]));
  };

  const removeRoom = (roomId: string) =>
    setTemplate((t) => ({ ...t, rooms: t.rooms.filter((r) => r.id !== roomId) }));

  const handleSave = async () => {
    setSaveState("saving");
    // TODO(backend): persist via saveTemplate()
    await new Promise((r) => setTimeout(r, 600));
    setSaveState("saved");
    setTimeout(() => setSaveState("idle"), 2000);
  };

  const totalRooms = template.rooms.length;
  const totalItems = template.rooms.reduce((s, r) => s + r.items.length, 0);

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">{template.name}</h1>
          <div className="flex items-center gap-3 mt-1 text-sm text-ink-500">
            <span className="capitalize">{template.inspectionType}</span>
            <span>·</span>
            <span className="capitalize">{template.unitType}</span>
            <span>·</span>
            <span className="font-mono">{totalRooms} rooms</span>
            <span>·</span>
            <span className="font-mono">{totalItems} items</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-ink-500">
            {saveState === "saved" ? "✓ Saved" : saveState === "saving" ? "Saving…" : ""}
          </span>
          <Button variant="primary" onClick={handleSave} loading={saveState === "saving"}>
            Save Template
          </Button>
        </div>
      </div>

      <p className="text-xs text-ink-500 mb-8 bg-fair-tint text-fair border border-fair/20 px-3 py-2 rounded-card">
        Prices set here are snapshotted into each inspection at creation time. Editing this template does not affect existing inspections.
      </p>

      {/* Room tree */}
      <div className="flex flex-col gap-3">
        {template.rooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            expanded={expandedRooms.has(room.id)}
            expandedItems={expandedItems}
            onToggleRoom={() => toggleRoom(room.id)}
            onToggleItem={toggleItem}
            onUpdateRoomName={(name) => updateRoomName(room.id, name)}
            onUpdateItemName={(itemId, name) => updateItemName(room.id, itemId, name)}
            onUpdateRepair={(itemId, repairId, field, value) =>
              updateRepairOption(room.id, itemId, repairId, field, value)
            }
            onAddRepair={(itemId) => addRepairOption(room.id, itemId)}
            onRemoveRepair={(itemId, repairId) => removeRepairOption(room.id, itemId, repairId)}
            onAddItem={() => addItem(room.id)}
            onRemoveItem={(itemId) => removeItem(room.id, itemId)}
            onRemoveRoom={() => removeRoom(room.id)}
          />
        ))}
      </div>

      <button
        onClick={addRoom}
        className="mt-4 w-full py-3 rounded-card border-2 border-dashed border-ink-300 text-sm font-medium text-ink-500 hover:border-indigo-600/40 hover:text-indigo-600 transition-colors duration-150 flex items-center justify-center gap-2"
      >
        <Plus size={16} />
        Add Room
      </button>
    </div>
  );
}

// ─── RoomCard ─────────────────────────────────────────────────────────────────

interface RoomCardProps {
  room: TemplateRoom;
  expanded: boolean;
  expandedItems: Set<string>;
  onToggleRoom: () => void;
  onToggleItem: (id: string) => void;
  onUpdateRoomName: (name: string) => void;
  onUpdateItemName: (itemId: string, name: string) => void;
  onUpdateRepair: (itemId: string, repairId: string, field: "name" | "cost", value: string) => void;
  onAddRepair: (itemId: string) => void;
  onRemoveRepair: (itemId: string, repairId: string) => void;
  onAddItem: () => void;
  onRemoveItem: (itemId: string) => void;
  onRemoveRoom: () => void;
}

function RoomCard({
  room, expanded, expandedItems,
  onToggleRoom, onToggleItem,
  onUpdateRoomName, onUpdateItemName,
  onUpdateRepair, onAddRepair, onRemoveRepair,
  onAddItem, onRemoveItem, onRemoveRoom,
}: RoomCardProps) {
  return (
    <Card padding="none">
      {/* Room header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-surface rounded-t-card">
        <GripVertical size={14} className="text-ink-300 shrink-0" />
        <button onClick={onToggleRoom} className="text-ink-500 hover:text-ink-700 transition-colors">
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <input
          value={room.name}
          onChange={(e) => onUpdateRoomName(e.target.value)}
          className="flex-1 text-sm font-semibold text-ink-900 bg-transparent border-none outline-none placeholder:text-ink-300 min-w-0"
          placeholder="Room name"
        />
        <span className="font-mono text-xs text-ink-500 shrink-0">
          {room.items.length} item{room.items.length !== 1 ? "s" : ""}
        </span>
        <button
          onClick={onRemoveRoom}
          className="text-ink-300 hover:text-damaged transition-colors p-1 rounded"
          title="Remove room"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {expanded && (
        <div className="px-4 py-3 flex flex-col gap-2">
          {room.items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              expanded={expandedItems.has(item.id)}
              onToggle={() => onToggleItem(item.id)}
              onUpdateName={(name) => onUpdateItemName(item.id, name)}
              onUpdateRepair={(repairId, field, value) =>
                onUpdateRepair(item.id, repairId, field, value)
              }
              onAddRepair={() => onAddRepair(item.id)}
              onRemoveRepair={(repairId) => onRemoveRepair(item.id, repairId)}
              onRemove={() => onRemoveItem(item.id)}
            />
          ))}
          <button
            onClick={onAddItem}
            className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors py-1 px-1"
          >
            <Plus size={13} />
            Add Item
          </button>
        </div>
      )}
    </Card>
  );
}

// ─── ItemRow ──────────────────────────────────────────────────────────────────

interface ItemRowProps {
  item: TemplateItem;
  expanded: boolean;
  onToggle: () => void;
  onUpdateName: (name: string) => void;
  onUpdateRepair: (repairId: string, field: "name" | "cost", value: string) => void;
  onAddRepair: () => void;
  onRemoveRepair: (repairId: string) => void;
  onRemove: () => void;
}

function ItemRow({
  item, expanded, onToggle, onUpdateName,
  onUpdateRepair, onAddRepair, onRemoveRepair, onRemove,
}: ItemRowProps) {
  const chargeableOptions = item.repairOptions.filter((ro) => !ro.noCharge);
  const priceRange =
    chargeableOptions.length > 0
      ? chargeableOptions.length === 1
        ? formatMoney(chargeableOptions[0].cost)
        : `${formatMoney(Math.min(...chargeableOptions.map((r) => r.cost)))} – ${formatMoney(
            Math.max(...chargeableOptions.map((r) => r.cost))
          )}`
      : "—";

  return (
    <div className="border border-border rounded-card overflow-hidden">
      {/* Item header row */}
      <div className="flex items-center gap-2 px-3 py-2.5 bg-white">
        <GripVertical size={12} className="text-ink-300 shrink-0" />
        <button
          onClick={onToggle}
          className="text-ink-500 hover:text-ink-700 transition-colors shrink-0"
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        <input
          value={item.name}
          onChange={(e) => onUpdateName(e.target.value)}
          className="flex-1 text-sm font-medium text-ink-900 bg-transparent border-none outline-none min-w-0"
          placeholder="Item name"
        />
        <span className="font-mono text-xs text-ink-500 shrink-0">{priceRange}</span>
        <span className="font-mono text-[11px] text-ink-400 shrink-0">
          {item.repairOptions.length} opt{item.repairOptions.length !== 1 ? "s" : ""}
        </span>
        <button
          onClick={onRemove}
          className="text-ink-300 hover:text-damaged transition-colors p-1 rounded"
          title="Remove item"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {/* Repair options */}
      {expanded && (
        <div className="border-t border-border bg-surface px-3 py-3">
          <div className="text-xs font-semibold text-ink-500 mb-2 uppercase tracking-wide">
            Repair Options
          </div>
          <div className="flex flex-col gap-1.5">
            {item.repairOptions.map((ro) => (
              <RepairOptionRow
                key={ro.id}
                option={ro}
                onUpdateName={(v) => onUpdateRepair(ro.id, "name", v)}
                onUpdateCost={(v) => onUpdateRepair(ro.id, "cost", v)}
                onRemove={() => onRemoveRepair(ro.id)}
              />
            ))}
          </div>
          <button
            onClick={onAddRepair}
            className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors mt-2 py-1"
          >
            <Plus size={12} />
            Add repair option
          </button>
        </div>
      )}
    </div>
  );
}

// ─── RepairOptionRow ──────────────────────────────────────────────────────────

interface RepairOptionRowProps {
  option: RepairOption;
  onUpdateName: (v: string) => void;
  onUpdateCost: (v: string) => void;
  onRemove: () => void;
}

function RepairOptionRow({ option, onUpdateName, onUpdateCost, onRemove }: RepairOptionRowProps) {
  const isWearAndTear = option.noCharge;

  return (
    <div className="flex items-center gap-2 bg-white rounded-[8px] border border-border px-3 py-2">
      <GripVertical size={11} className="text-ink-300 shrink-0" />
      {isWearAndTear ? (
        <>
          <span className="flex-1 text-xs text-ink-500 italic">{option.name}</span>
          <span className="font-mono text-xs text-ink-500">$0</span>
          <span className="w-5" /> {/* spacer for alignment */}
        </>
      ) : (
        <>
          <input
            value={option.name}
            onChange={(e) => onUpdateName(e.target.value)}
            className="flex-1 text-xs text-ink-900 bg-transparent border-none outline-none min-w-0"
            placeholder="Repair name"
          />
          {/* Price is the ONLY free-typed field — name uses vocabulary from the item list */}
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-xs text-ink-500 font-mono">$</span>
            <input
              type="number"
              min={0}
              value={option.cost}
              onChange={(e) => onUpdateCost(e.target.value)}
              className="w-20 font-mono text-xs text-ink-900 bg-transparent border border-border rounded px-1.5 py-0.5 text-right outline-none focus:border-indigo-600"
            />
          </div>
          <button
            onClick={onRemove}
            className="text-ink-300 hover:text-damaged transition-colors ml-1"
            title="Remove option"
          >
            <Trash2 size={11} />
          </button>
        </>
      )}
    </div>
  );
}
