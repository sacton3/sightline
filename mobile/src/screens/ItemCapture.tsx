import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Camera, ChevronLeft, ChevronRight, X, Check } from "lucide-react";
import { WEAR_AND_TEAR } from "@/lib/domain";
import { formatMoney } from "@/lib/format";
import { useInspection, useStore, findTemplateItem } from "../store";
import { Button, ConditionSelector, Photo, Screen, TopBar, cx } from "../ui";
import { compressImage, putPhoto } from "../photos";
import { haptic, toast } from "../native";

export default function ItemCapture() {
  const { id, itemId } = useParams();
  const nav = useNavigate();
  const { inspection } = useInspection(id);
  const { rateItem, selectRepair, setNote, addPhoto, removePhoto } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [viewer, setViewer] = useState<string | null>(null);

  if (!inspection) return null;
  const idx = inspection.items.findIndex((i) => i.id === itemId);
  const item = inspection.items[idx];
  if (!item) return null;
  const { room, tItem } = findTemplateItem(inspection, item);
  const prev = inspection.items[idx - 1];
  const next = inspection.items[idx + 1];
  const chargeback = inspection.inspectionType === "move-out";
  const showRepairs = chargeback && item.condition && item.condition !== "good";
  const roomItems = inspection.items.filter((i) => i.templateRoomId === item.templateRoomId);
  const posInRoom = roomItems.findIndex((i) => i.id === item.id) + 1;

  const go = (target: typeof item | undefined) => {
    if (target) nav(`/i/${inspection.id}/item/${target.id}`, { replace: true });
    else nav(`/i/${inspection.id}`, { replace: true });
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        const data = await compressImage(f);
        const ref = await putPhoto(data);
        addPhoto(inspection.id, item.id, ref);
      }
      haptic();
    } catch (e) {
      console.error(e);
      toast("Could not read that photo");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Screen className="pb-32 bg-surface">
      <TopBar
        title={tItem?.name ?? "Item"}
        subtitle={<><span className="font-mono">{item.itemCode}</span> · {room?.name} · <span className="font-mono">{posInRoom}/{roomItems.length}</span></>}
        back={`/i/${inspection.id}/room/${item.templateRoomId}`}
      />

      <div className="px-4 mt-4">
        <SubHead>Condition</SubHead>
        <ConditionSelector value={item.condition} onChange={(r) => rateItem(inspection.id, item.id, r)} />
      </div>

      {showRepairs && (
        <div className="px-4 mt-6 anim-up">
          <SubHead>
            Repair {inspection.deployMode === "workflow" && <span className="normal-case tracking-normal font-medium text-text-tertiary">· optional, office can decide</span>}
          </SubHead>
          <div className="bg-white rounded-card border border-border shadow-card divide-y divide-border overflow-hidden">
            {[WEAR_AND_TEAR, ...(tItem?.repairOptions ?? []).filter((o) => o.id !== WEAR_AND_TEAR.id)].map((o) => {
              const active = item.selectedRepairId === o.id;
              return (
                <button key={o.id} onClick={() => { haptic(); selectRepair(inspection.id, item.id, o.id); }}
                  className={cx("w-full flex items-center gap-3 px-4 min-h-14 py-3 text-left", active && "bg-indigo-50")}>
                  <span className={cx("w-5 h-5 rounded-full border-2 grid place-items-center shrink-0", active ? "border-indigo-600 bg-indigo-600" : "border-ink-300")}>
                    {active && <Check size={12} className="text-white" strokeWidth={3} />}
                  </span>
                  <span className={cx("flex-1 text-[15px]", active ? "font-semibold" : "", o.noCharge && "italic text-ink-700")}>{o.name}</span>
                  <span className="font-mono text-sm">{o.noCharge ? "$0" : formatMoney(o.cost)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="px-4 mt-6">
        <SubHead>Photos <span className="font-mono normal-case">{item.photos.length || ""}</span></SubHead>
        <div className="grid grid-cols-3 gap-2">
          {item.photos.map((p) => (
            <div key={p} className="relative aspect-square">
              <Photo id={p} className="w-full h-full" onClick={() => setViewer(p)} />
              <button aria-label="Remove photo" onClick={() => removePhoto(inspection.id, item.id, p)}
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-ink-900/70 text-white grid place-items-center"><X size={14} /></button>
            </div>
          ))}
          <button onClick={() => fileRef.current?.click()} disabled={busy}
            className="tap aspect-square rounded-photo border-2 border-dashed border-ink-300 bg-white text-ink-500 flex flex-col items-center justify-center gap-1 text-xs font-semibold">
            {busy ? <span className="animate-pulse">Saving…</span> : <><Camera size={22} />Add photo</>}
          </button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => onFiles(e.target.files)} />
      </div>

      <div className="px-4 mt-6">
        <SubHead>Note</SubHead>
        <textarea
          value={item.note ?? ""}
          onChange={(e) => setNote(inspection.id, item.id, e.target.value)}
          placeholder="Describe what you see: location, size, cause…"
          rows={3}
          className="w-full p-4 rounded-card bg-white border border-border-subtle text-[15px] outline-none focus:border-indigo-600 resize-none"
        />
        <div className="flex flex-wrap gap-2 mt-2">
          {["Scuffs", "Stains", "Holes", "Missing", "Broken", "Needs cleaning"].map((t) => (
            <button key={t} onClick={() => setNote(inspection.id, item.id, (item.note ? item.note.trim() + " " : "") + t + ".")}
              className="tap px-3 h-8 rounded-chip bg-white border border-border-subtle text-xs font-semibold text-ink-700">
              + {t}
            </button>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border p-4 pb-safe z-30 flex gap-2.5">
        <Button variant="secondary" onClick={() => go(prev)} className="w-14 !px-0" aria-label="Previous item" disabled={!prev}><ChevronLeft size={22} /></Button>
        <Button className="flex-1" onClick={() => go(next)}>
          {next ? <>Next · <span className="font-mono">{next.itemCode}</span><ChevronRight size={18} /></> : "Back to rooms"}
        </Button>
      </div>

      {viewer && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center anim-fade" onClick={() => setViewer(null)}>
          <Photo id={viewer} className="max-w-full max-h-full !rounded-none !object-contain" />
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white grid place-items-center"><X /></button>
        </div>
      )}
    </Screen>
  );
}

function SubHead({ children }: { children: React.ReactNode }) {
  return <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink-500 mb-2 px-1">{children}</div>;
}
