import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Plus, MapPin } from "lucide-react";
import type { UnitType } from "@/lib/domain";
import { formatDateShort } from "@/lib/format";
import { useStore } from "../store";
import { Button, Card, Field, Screen, Section, Sheet, StatusBadge, TopBar, inputCls } from "../ui";
import { toast } from "../native";

const unitTypes: UnitType[] = ["apartment", "house", "condo", "studio", "commercial"];

export default function Properties() {
  const { state } = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  return (
    <Screen className="pb-28">
      <TopBar title="Properties" subtitle={`${state.properties.length} in ${state.org.name}`}
        right={<button aria-label="Add property" onClick={() => setOpen(true)} className="tap w-10 h-10 grid place-items-center rounded-full text-indigo-600 active:bg-indigo-50"><Plus size={22} /></button>} />
      <Section>
        <div className="space-y-2.5">
          {state.properties.map((p) => {
            const insps = state.inspections.filter((i) => i.propertyId === p.id);
            const latest = insps[0];
            return (
              <Card key={p.id} className="p-4" onClick={latest ? () => nav(latest.status === "official" ? `/i/${latest.id}/report` : latest.status === "field-complete" ? `/i/${latest.id}/review` : `/i/${latest.id}`) : undefined}>
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 grid place-items-center"><Building2 size={20} /></div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{p.label}</div>
                    <div className="text-xs text-ink-500 flex gap-1 items-start"><MapPin size={12} className="mt-0.5 shrink-0" />{p.address}</div>
                    <div className="mt-2 flex items-center gap-2 text-xs text-ink-500">
                      <span className="capitalize px-2 py-0.5 rounded-pill bg-ink-100 font-semibold text-ink-700">{p.unitType}</span>
                      <span className="font-mono whitespace-nowrap">{insps.length} inspection{insps.length === 1 ? "" : "s"}</span>
                      {latest && <StatusBadge status={latest.status} />}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
        <div className="text-center text-xs text-text-tertiary mt-4 font-mono">Added since {formatDateShort(state.org.createdAt)}</div>
      </Section>
      <AddPropertySheet open={open} onClose={() => setOpen(false)} />
    </Screen>
  );
}

export function AddPropertySheet({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded?: (id: string) => void }) {
  const { addProperty } = useStore();
  const [label, setLabel] = useState("");
  const [address, setAddress] = useState("");
  const [unitType, setUnitType] = useState<UnitType>("apartment");
  const save = () => {
    const id = addProperty({ label: label.trim(), address: address.trim(), unitType });
    toast("Property added");
    onAdded?.(id);
    setLabel(""); setAddress("");
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Add property">
      <div className="space-y-4">
        <Field label="Name"><input className={inputCls} placeholder="Unit 3C, Birch Court" value={label} onChange={(e) => setLabel(e.target.value)} /></Field>
        <Field label="Address"><input className={inputCls} placeholder="Street, unit, city, ZIP" value={address} onChange={(e) => setAddress(e.target.value)} /></Field>
        <Field label="Unit type">
          <div className="flex flex-wrap gap-2">
            {unitTypes.map((u) => (
              <button key={u} onClick={() => setUnitType(u)}
                className={`tap px-3.5 h-9 rounded-chip text-sm font-semibold capitalize border ${unitType === u ? "bg-indigo-600 text-white border-indigo-600" : "bg-white border-border-subtle text-ink-700"}`}>{u}</button>
            ))}
          </div>
        </Field>
        <Button block disabled={!label.trim() || !address.trim()} onClick={save}>Save property</Button>
      </div>
    </Sheet>
  );
}
