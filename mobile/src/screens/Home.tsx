import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, MapPin, CalendarDays, ClipboardCheck, ChevronRight, Search } from "lucide-react";
import type { InspectionStatus } from "@/lib/domain";
import { calculateInspectionTotal } from "@/lib/domain";
import { formatDateShort, formatMoney } from "@/lib/format";
import { useStore } from "../store";
import { Avatar, Card, ConditionBar, Empty, ModeBadge, ProgressRing, Screen, StatusBadge, cx, progressOf, typeLabel } from "../ui";

type Filter = "all" | InspectionStatus;

export default function Home() {
  const { state, currentUser } = useStore();
  const nav = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const prop = (id: string) => state.properties.find((p) => p.id === id);
  const counts = useMemo(() => ({
    "in-progress": state.inspections.filter((i) => i.status === "in-progress").length,
    "field-complete": state.inspections.filter((i) => i.status === "field-complete").length,
    official: state.inspections.filter((i) => i.status === "official").length,
  }), [state.inspections]);

  const list = state.inspections
    .filter((i) => filter === "all" || i.status === filter)
    .filter((i) => {
      if (!q.trim()) return true;
      const p = prop(i.propertyId);
      return `${p?.label} ${p?.address} ${i.templateSnapshot.name}`.toLowerCase().includes(q.toLowerCase());
    });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <Screen className="pb-28">
      {/* Hero */}
      <div className="bg-indigo-600 text-white px-5 pt-6 pb-16 rounded-b-[28px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="font-extrabold tracking-tight text-lg">Sightline</span>
            <span className="text-[10px] font-bold uppercase tracking-widest bg-white/15 px-1.5 py-0.5 rounded">Field</span>
          </div>
          <button onClick={() => nav("/settings")} className="tap"><Avatar user={currentUser} size={34} /></button>
        </div>
        <div className="mt-6 text-white/70 text-sm">{greeting},</div>
        <div className="text-2xl font-bold">{currentUser.name.split(" ")[0]}</div>
        <div className="text-white/70 text-sm">{state.org.name}</div>
      </div>

      {/* Stats */}
      <div className="px-4 -mt-10 grid grid-cols-3 gap-2.5">
        {([
          ["in-progress", "In field", "text-indigo-600"],
          ["field-complete", "To review", "text-fair"],
          ["official", "Official", "text-good"],
        ] as const).map(([k, label, color]) => (
          <button key={k} onClick={() => setFilter(filter === k ? "all" : k)}
            className={cx("tap bg-white rounded-card shadow-card border p-3 text-left", filter === k ? "border-indigo-600 ring-2 ring-indigo-50" : "border-border")}>
            <div className={cx("font-mono text-2xl font-semibold", color)}>{counts[k]}</div>
            <div className="text-xs text-ink-500 font-medium">{label}</div>
          </button>
        ))}
      </div>

      <div className="px-4 mt-4">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search properties or templates"
            className="w-full h-11 pl-10 pr-4 rounded-btn bg-white border border-border text-sm outline-none focus:border-indigo-600" />
        </div>
      </div>

      <div className="px-5 mt-5 mb-2 flex items-center justify-between">
        <h2 className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink-500">
          {filter === "all" ? "All inspections" : filter === "in-progress" ? "In the field" : filter === "field-complete" ? "Awaiting review" : "Official"}
        </h2>
        {filter !== "all" && <button onClick={() => setFilter("all")} className="text-xs font-semibold text-indigo-600">Show all</button>}
      </div>

      <div className="px-4 space-y-3">
        {list.length === 0 && (
          <Empty icon={<ClipboardCheck size={26} />} title="No inspections here" body="Start a new inspection to begin capturing conditions." />
        )}
        {list.map((insp) => {
          const p = prop(insp.propertyId);
          const pr = progressOf(insp);
          const total = calculateInspectionTotal(insp);
          const target = insp.status === "in-progress" ? `/i/${insp.id}` : insp.status === "field-complete" ? `/i/${insp.id}/review` : `/i/${insp.id}/report`;
          return (
            <Card key={insp.id} onClick={() => nav(target)} className="p-4">
              <div className="flex items-start gap-3">
                <ProgressRing value={pr.pct} color={insp.status === "official" ? "var(--color-good)" : undefined}>
                  <span className="font-mono text-[11px] font-semibold">{Math.round(pr.pct * 100)}%</span>
                </ProgressRing>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                    <StatusBadge status={insp.status} />
                    <ModeBadge mode={insp.deployMode} />
                  </div>
                  <div className="font-bold text-[15.5px] truncate">{p?.label ?? "Unknown property"}</div>
                  <div className="text-xs text-ink-500 flex items-center gap-1 truncate"><MapPin size={12} />{p?.address}</div>
                </div>
                <ChevronRight size={18} className="text-text-tertiary mt-3" />
              </div>
              <div className="mt-3"><ConditionBar inspection={insp} height={6} /></div>
              <div className="mt-2.5 flex items-center justify-between text-xs text-ink-500">
                <span className="flex items-center gap-1"><CalendarDays size={12} />
                  <span className="font-mono">{insp.scheduledDate ? formatDateShort(insp.scheduledDate + "T12:00:00") : "—"}</span>
                  · {typeLabel[insp.inspectionType]}
                </span>
                <span className="font-mono">
                  {pr.rated}/{pr.total} rated
                  {insp.inspectionType === "move-out" && total > 0 && <> · <span className="text-ink-900 font-semibold">{formatMoney(total)}</span></>}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      <button onClick={() => nav("/new")}
        className="tap fixed right-5 bottom-24 z-40 h-14 pl-5 pr-6 rounded-pill bg-indigo-600 text-white font-semibold shadow-cta flex items-center gap-2 no-print">
        <Plus size={22} /> New inspection
      </button>
    </Screen>
  );
}

export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <rect width="48" height="48" rx="12" fill="white" fillOpacity="0.16" />
      <path d="M8 24c4.5-7 10-10.5 16-10.5S35.5 17 40 24c-4.5 7-10 10.5-16 10.5S12.5 31 8 24Z" fill="none" stroke="white" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="5.5" fill="white" />
      <path d="M21 24.2l2 2 4-4.2" stroke="#3b38c9" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
