import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronRight, CheckCircle2, MoreVertical, Trash2, FileText, ClipboardList, Flag } from "lucide-react";
import { getUnfinishedItems, isItemFinished } from "@/lib/domain";
import { formatDateShort } from "@/lib/format";
import { useInspection, useStore } from "../store";
import { Button, Card, ConditionBar, ConditionDot, Empty, ModeBadge, ProgressRing, Screen, Section, Sheet, StatusBadge, TopBar, progressOf, typeLabel } from "../ui";
import { toast } from "../native";

export default function Capture() {
  const { id } = useParams();
  const nav = useNavigate();
  const { inspection, property, inspector } = useInspection(id);
  const { completeFieldWork, deleteInspection, markOfficial } = useStore();
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);

  if (!inspection) return <Screen><TopBar title="Inspection" back="/" /><Empty icon={<ClipboardList />} title="Inspection not found" /></Screen>;

  const pr = progressOf(inspection);
  const rooms = [...inspection.templateSnapshot.rooms].sort((a, b) => a.sortOrder - b.sortOrder);
  const allRated = pr.rated === pr.total;
  const unfinished = getUnfinishedItems(inspection);
  const onSiteReady = inspection.deployMode === "on-site" && unfinished.length === 0;
  const nextItem = inspection.items.find((i) => !i.condition)
    ?? (inspection.deployMode === "on-site" ? inspection.items.find((i) => !isItemFinished(i)) : undefined);

  return (
    <Screen className="pb-36">
      <TopBar dark title={property?.label ?? "Inspection"} subtitle={property?.address} back="/"
        right={<button aria-label="More" onClick={() => setMenu(true)} className="tap w-10 h-10 grid place-items-center rounded-full active:bg-white/15"><MoreVertical size={20} /></button>} />

      <div className="bg-indigo-600 text-white px-5 pb-6 pt-1">
        <div className="flex items-center gap-4">
          <ProgressRing value={pr.pct} size={76} stroke={7} color="white">
            <div className="text-center leading-none">
              <div className="font-mono font-semibold text-lg">{pr.rated}</div>
              <div className="text-[10px] text-white/70 font-mono">of {pr.total}</div>
            </div>
          </ProgressRing>
          <div className="flex-1 min-w-0">
            <div className="flex gap-1.5 flex-wrap mb-1.5"><StatusBadge status={inspection.status} /><ModeBadge mode={inspection.deployMode} /></div>
            <div className="font-semibold">{typeLabel[inspection.inspectionType]} · {inspection.templateSnapshot.name}</div>
            <div className="text-xs text-white/70 font-mono">{inspection.scheduledDate && formatDateShort(inspection.scheduledDate + "T12:00:00")} · {inspector?.name}</div>
          </div>
        </div>
        <div className="mt-4 bg-white/10 rounded-pill p-[3px]"><ConditionBar inspection={inspection} height={6} /></div>
      </div>

      {inspection.status !== "in-progress" && (
        <div className="mx-4 mt-4 p-3.5 rounded-card bg-fair-tint text-fair text-sm font-medium flex items-center gap-2">
          <Flag size={16} /> Field work is complete. Changes here will update the review.
        </div>
      )}

      <Section title="Rooms">
        <div className="space-y-2.5">
          {rooms.map((room) => {
            const items = inspection.items.filter((i) => i.templateRoomId === room.id);
            const rated = items.filter((i) => i.condition).length;
            const done = rated === items.length && items.length > 0;
            return (
              <Card key={room.id} onClick={() => nav(`/i/${inspection.id}/room/${room.id}`)} className="p-4 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-ink-100 grid place-items-center font-mono text-xs font-semibold text-ink-700">{room.abbrev}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold flex items-center gap-1.5">{room.name}{done && <CheckCircle2 size={16} className="text-good" />}</div>
                  <div className="flex items-center gap-1 mt-1">
                    {items.map((i) => <ConditionDot key={i.id} rating={i.condition} size={9} />)}
                    <span className="text-xs text-ink-500 font-mono ml-1.5">{rated}/{items.length}</span>
                  </div>
                </div>
                <ChevronRight size={18} className="text-text-tertiary" />
              </Card>
            );
          })}
        </div>
      </Section>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border p-4 pb-safe z-30 space-y-2">
        {inspection.status === "in-progress" ? (
          nextItem ? (
            <Button block onClick={() => nav(`/i/${inspection.id}/item/${nextItem.id}`)}>
              {pr.rated === 0 ? "Start capture" : "Continue"} · <span className="font-mono">{nextItem.itemCode}</span>
            </Button>
          ) : (
            <Button block disabled={!allRated} onClick={() => setConfirm(true)}>
              <CheckCircle2 size={18} /> Complete field work
            </Button>
          )
        ) : (
          <Button block onClick={() => nav(`/i/${inspection.id}/review`)}>Open office review</Button>
        )}
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)}>
        <div className="space-y-1">
          <MenuRow icon={<ClipboardList size={19} />} label="Office review" onClick={() => nav(`/i/${inspection.id}/review`)} />
          <MenuRow icon={<FileText size={19} />} label="Preview report" onClick={() => nav(`/i/${inspection.id}/report`)} />
          <MenuRow icon={<Trash2 size={19} />} label="Delete inspection" danger onClick={() => { deleteInspection(inspection.id); toast("Inspection deleted"); nav("/", { replace: true }); }} />
        </div>
      </Sheet>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Complete field work?">
        <p className="text-sm text-ink-500 mb-4">
          All <span className="font-mono">{pr.total}</span> items are rated.
          {inspection.deployMode === "workflow"
            ? " The inspection will move to office review for repair selection."
            : onSiteReady ? " Every item has a repair selection, so you can make it official right away." : ` ${unfinished.length} item(s) still need a repair selection in review.`}
        </p>
        <div className="space-y-2">
          {onSiteReady && (
            <Button block onClick={() => { completeFieldWork(inspection.id); markOfficial(inspection.id); toast("Marked official"); nav(`/i/${inspection.id}/report`, { replace: true }); }}>
              Complete &amp; mark official
            </Button>
          )}
          <Button block variant={onSiteReady ? "secondary" : "primary"} onClick={() => { completeFieldWork(inspection.id); toast("Field work complete"); nav(`/i/${inspection.id}/review`, { replace: true }); }}>
            Complete &amp; go to review
          </Button>
        </div>
      </Sheet>
    </Screen>
  );
}

export function MenuRow({ icon, label, onClick, danger }: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className={`tap w-full flex items-center gap-3 px-2 h-12 rounded-xl active:bg-ink-100 font-semibold ${danger ? "text-damaged" : "text-ink-900"}`}>
      {icon}{label}
    </button>
  );
}
