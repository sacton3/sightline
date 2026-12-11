import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Copy, Lock, Plus, Trash2 } from "lucide-react";
import type { Template } from "@/lib/domain";
import { WEAR_AND_TEAR } from "@/lib/domain";
import { useStore } from "../store";
import { Button, Card, Screen, Section, TopBar } from "../ui";
import { toast } from "../native";

const rid = () => Math.random().toString(36).slice(2, 8);

/** Compact mobile version of the web Template Editor: rename, re-price, add/remove repairs and items. */
export default function TemplateEditor() {
  const { id } = useParams();
  const nav = useNavigate();
  const { state, saveTemplate, duplicateTemplate } = useStore();
  const orig = state.templates.find((t) => t.id === id);
  const [t, setT] = useState<Template | null>(orig ? JSON.parse(JSON.stringify(orig)) : null);
  if (!t || !orig) return null;
  const dirty = JSON.stringify(t) !== JSON.stringify(orig);

  const upd = (fn: (d: Template) => void) => setT((p) => { const d: Template = JSON.parse(JSON.stringify(p)); fn(d); return d; });

  return (
    <Screen className="pb-32">
      <TopBar title="Edit template" subtitle={orig.name} back="/templates"
        right={<button aria-label="Duplicate" onClick={() => { const n = duplicateTemplate(orig.id); toast("Template duplicated"); nav(`/templates/${n}`, { replace: true }); }} className="tap w-10 h-10 grid place-items-center rounded-full text-indigo-600 active:bg-indigo-50"><Copy size={19} /></button>} />

      <Section title="Name">
        <input value={t.name} onChange={(e) => upd((d) => { d.name = e.target.value; })}
          className="w-full h-12 px-4 rounded-btn bg-white border border-border-subtle font-semibold outline-none focus:border-indigo-600" />
      </Section>

      {t.rooms.map((room, ri) => (
        <Section key={room.id} title={<span className="flex items-center gap-2"><span className="font-mono">{room.abbrev}</span>{room.name}</span>}
          action={<button onClick={() => upd((d) => {
            const n = d.rooms[ri].items.length + 1;
            d.rooms[ri].items.push({ id: `item-${rid()}`, name: "New item", abbrev: `I${n}`.slice(0, 4), applicableRatings: ["good", "fair", "poor", "damaged"], repairOptions: [{ id: `r-${rid()}`, name: "Repair", cost: 100 }], sortOrder: n });
          })} className="text-xs font-semibold text-indigo-600 flex items-center gap-1"><Plus size={14} />Item</button>}>
          <div className="space-y-2.5">
            {room.items.map((item, ii) => (
              <Card key={item.id} className="p-3.5">
                <div className="flex gap-2 items-center">
                  <input value={item.name} onChange={(e) => upd((d) => { d.rooms[ri].items[ii].name = e.target.value; })}
                    className="flex-1 min-w-0 font-semibold bg-transparent outline-none border-b border-transparent focus:border-indigo-600 py-1" />
                  <input value={item.abbrev} maxLength={4} onChange={(e) => upd((d) => { d.rooms[ri].items[ii].abbrev = e.target.value.toUpperCase(); })}
                    className="w-14 text-center font-mono text-xs bg-ink-100 rounded-lg h-8 outline-none" aria-label="Abbreviation" />
                  <button aria-label="Remove item" onClick={() => upd((d) => { d.rooms[ri].items.splice(ii, 1); })} className="w-8 h-8 grid place-items-center text-ink-500"><Trash2 size={16} /></button>
                </div>
                <div className="mt-2 rounded-xl border border-border divide-y divide-border overflow-hidden">
                  <div className="flex items-center gap-2 px-3 h-10 bg-surface text-sm text-ink-500 italic">
                    <Lock size={13} /> <span className="flex-1">{WEAR_AND_TEAR.name}</span><span className="font-mono not-italic">$0</span>
                  </div>
                  {item.repairOptions.map((o, oi) => o.id === WEAR_AND_TEAR.id ? null : (
                    <div key={o.id} className="flex items-center gap-2 px-3 h-11">
                      <input value={o.name} onChange={(e) => upd((d) => { d.rooms[ri].items[ii].repairOptions[oi].name = e.target.value; })}
                        className="flex-1 min-w-0 text-sm bg-transparent outline-none" />
                      <span className="text-ink-500 font-mono text-sm">$</span>
                      <input inputMode="numeric" value={o.cost} onChange={(e) => upd((d) => { d.rooms[ri].items[ii].repairOptions[oi].cost = Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0); })}
                        className="w-16 text-right font-mono text-sm bg-ink-100 rounded-md h-8 px-2 outline-none" aria-label="Cost" />
                      <button aria-label="Remove repair" onClick={() => upd((d) => { d.rooms[ri].items[ii].repairOptions.splice(oi, 1); })} className="w-7 h-7 grid place-items-center text-ink-500"><Trash2 size={14} /></button>
                    </div>
                  ))}
                  <button onClick={() => upd((d) => { d.rooms[ri].items[ii].repairOptions.push({ id: `r-${rid()}`, name: "New repair", cost: 0 }); })}
                    className="w-full h-10 text-sm font-semibold text-indigo-600 flex items-center justify-center gap-1"><Plus size={14} />Repair option</button>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      ))}

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border p-4 pb-safe z-30 flex gap-2.5">
        <Button variant="secondary" className="flex-1" disabled={!dirty} onClick={() => setT(JSON.parse(JSON.stringify(orig)))}>Discard</Button>
        <Button className="flex-1" disabled={!dirty} onClick={() => { saveTemplate(t); toast("Template saved"); }}>Save changes</Button>
      </div>
    </Screen>
  );
}
