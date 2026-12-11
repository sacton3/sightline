import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, Check, ChevronDown, FileText, Pencil, ShieldCheck, Undo2 } from "lucide-react";
import type { InspectionItem } from "@/lib/domain";
import { WEAR_AND_TEAR, calculateInspectionTotal, getUnfinishedItems, inspectionReadyForOfficial, isItemFinished } from "@/lib/domain";
import { formatMoney } from "@/lib/format";
import { useInspection, useStore, findTemplateItem, repairName } from "../store";
import { Button, Card, ConditionPill, Photo, Screen, Section, Sheet, StatusBadge, TopBar, cx } from "../ui";
import { haptic, toast } from "../native";

/** Mobile port of the web app's OfficeReview: repair selection, totals, mark-official gate. */
export default function Review() {
  const { id } = useParams();
  const nav = useNavigate();
  const { inspection, property, admin } = useInspection(id);
  const { selectRepair, markOfficial, reopen } = useStore();
  const [open, setOpen] = useState<Set<string>>(() => new Set(inspection?.items.filter((i) => !isItemFinished(i)).map((i) => i.id)));
  const [confirm, setConfirm] = useState(false);

  if (!inspection) return null;
  const unfinished = getUnfinishedItems(inspection);
  const ready = inspectionReadyForOfficial(inspection);
  const total = calculateInspectionTotal(inspection);
  const official = inspection.status === "official";
  const chargeback = inspection.inspectionType === "move-out";
  const rooms = [...inspection.templateSnapshot.rooms].sort((a, b) => a.sortOrder - b.sortOrder);

  const toggle = (iid: string) => setOpen((p) => { const n = new Set(p); n.has(iid) ? n.delete(iid) : n.add(iid); return n; });
  const choose = (it: InspectionItem, rid: string) => {
    haptic();
    selectRepair(inspection.id, it.id, rid);
    setOpen((p) => { const n = new Set(p); n.delete(it.id); return n; });
  };

  return (
    <Screen className="pb-44">
      <TopBar title="Office review" subtitle={property?.label} back="/"
        right={<button onClick={() => nav(`/i/${inspection.id}`)} className="tap h-9 px-3 rounded-full text-sm font-semibold text-indigo-600 flex items-center gap-1 active:bg-indigo-50"><Pencil size={15} />Capture</button>} />

      <div className="px-4 mt-4 flex items-center gap-2 flex-wrap">
        <StatusBadge status={inspection.status} />
        <span className="text-xs text-ink-500">Administrator: <span className="font-semibold text-ink-700">{admin?.name ?? "Unassigned"}</span></span>
      </div>

      {!official && unfinished.length > 0 && (
        <div className="mx-4 mt-3 p-3.5 rounded-card bg-poor-tint text-poor flex gap-2.5">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-bold"><span className="font-mono">{unfinished.length}</span> item{unfinished.length > 1 ? "s" : ""} unfinished</div>
            <div className="opacity-90">Every item needs a condition and a repair selection (wear &amp; tear counts) before this can go official.</div>
          </div>
        </div>
      )}
      {official && (
        <div className="mx-4 mt-3 p-3.5 rounded-card bg-good-tint text-good flex gap-2.5 items-center">
          <ShieldCheck size={18} /><div className="text-sm font-semibold">Official. Repair selections are locked.</div>
        </div>
      )}

      {rooms.map((room) => {
        const items = inspection.items.filter((i) => i.templateRoomId === room.id);
        if (!items.length) return null;
        const sub = items.reduce((s, i) => s + (i.costFrozen ?? 0), 0);
        return (
          <Section key={room.id} title={room.name} action={chargeback ? <span className="font-mono text-xs text-ink-500">{formatMoney(sub)}</span> : undefined}>
            <Card className="divide-y divide-border overflow-hidden">
              {items.map((it) => {
                const { tItem } = findTemplateItem(inspection, it);
                const done = isItemFinished(it);
                const isOpen = open.has(it.id) && !official;
                return (
                  <div key={it.id}>
                    <button onClick={() => !official && toggle(it.id)} className="w-full text-left px-4 py-3.5 flex items-center gap-3">
                      <span className={cx("w-6 h-6 rounded-full grid place-items-center shrink-0", done ? "bg-good text-white" : "border-2 border-dashed border-poor")}>
                        {done && <Check size={14} strokeWidth={3} />}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold truncate">{tItem?.name}</div>
                        <div className="text-xs text-ink-500 truncate"><span className="font-mono">{it.itemCode}</span> · {repairName(inspection, it) ?? <span className="text-poor font-semibold">Select a repair</span>}</div>
                      </div>
                      <ConditionPill rating={it.condition} />
                      {chargeback && <span className="font-mono text-sm w-14 text-right">{it.costFrozen === null ? "—" : formatMoney(it.costFrozen)}</span>}
                      {!official && <ChevronDown size={16} className={cx("text-text-tertiary transition-transform", isOpen && "rotate-180")} />}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 anim-fade">
                        {it.note && <div className="text-sm text-ink-700 bg-surface rounded-xl p-3 mb-3">“{it.note}”</div>}
                        {it.photos.length > 0 && (
                          <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar">
                            {it.photos.map((p) => <Photo key={p} id={p} className="w-20 h-20 shrink-0" />)}
                          </div>
                        )}
                        {!it.condition ? (
                          <Button variant="secondary" block onClick={() => nav(`/i/${inspection.id}/item/${it.id}`)}>Rate this item first</Button>
                        ) : (
                          <div className="rounded-xl border border-border overflow-hidden divide-y divide-border">
                            {[WEAR_AND_TEAR, ...(chargeback ? (tItem?.repairOptions ?? []).filter((o) => o.id !== WEAR_AND_TEAR.id) : [])].map((o) => {
                              const active = it.selectedRepairId === o.id;
                              return (
                                <button key={o.id} onClick={() => choose(it, o.id)} className={cx("w-full flex items-center gap-3 px-3.5 h-12 text-left", active && "bg-indigo-50")}>
                                  <span className={cx("w-[18px] h-[18px] rounded-full border-2 shrink-0", active ? "border-indigo-600 bg-indigo-600 ring-2 ring-inset ring-white" : "border-ink-300")} />
                                  <span className={cx("flex-1 text-sm", active && "font-semibold", o.noCharge && "italic")}>{o.name}</span>
                                  <span className="font-mono text-sm">{formatMoney(o.cost)}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </Card>
          </Section>
        );
      })}

      {/* Totals banner */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-banner text-white pb-safe">
        <div className="px-5 pt-3.5 pb-2 flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.1em] text-white/60 font-bold">{chargeback ? "Total chargeback" : "Report type"}</div>
            <div className="font-mono text-2xl font-semibold">{chargeback ? formatMoney(total) : inspection.inspectionType === "move-in" ? "Move-in baseline" : "Photo documentation"}</div>
          </div>
          <div className="text-right text-xs text-white/60 font-mono">{inspection.items.length - unfinished.length}/{inspection.items.length} finished</div>
        </div>
        <div className="px-4 pb-4 flex gap-2.5">
          {official ? (<>
            <Button variant="dark" onClick={() => { reopen(inspection.id); toast("Reopened for edits"); }} className="w-14 !px-0" aria-label="Reopen"><Undo2 size={19} /></Button>
            <Button className="flex-1" onClick={() => nav(`/i/${inspection.id}/report`)}><FileText size={18} />View report</Button>
          </>) : (<>
            <Button variant="dark" onClick={() => nav(`/i/${inspection.id}/report`)} className="w-14 !px-0" aria-label="Preview report"><FileText size={19} /></Button>
            <Button className="flex-1" disabled={!ready} onClick={() => setConfirm(true)}><ShieldCheck size={18} />Mark official</Button>
          </>)}
        </div>
      </div>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Mark inspection official?">
        <p className="text-sm text-ink-500 mb-4">
          This locks repair selections and generates the {chargeback ? "chargeback" : inspection.inspectionType === "move-in" ? "move-in baseline" : "photo-documentation"} report
          {chargeback && <> with a total of <span className="font-mono font-semibold text-ink-900">{formatMoney(total)}</span></>}.
        </p>
        <Button block onClick={() => { markOfficial(inspection.id); setConfirm(false); toast("Inspection is official"); nav(`/i/${inspection.id}/report`); }}>Mark official</Button>
      </Sheet>
    </Screen>
  );
}
