import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Check, Plus } from "lucide-react";
import type { DeployMode, InspectionType } from "@/lib/domain";
import { useStore } from "../store";
import { Avatar, Button, Card, Field, Screen, Section, Segmented, TopBar, cx, inputCls } from "../ui";
import { AddPropertySheet } from "./Properties";

export default function NewInspection() {
  const { state, currentUser, createInspection } = useStore();
  const nav = useNavigate();
  const [propertyId, setPropertyId] = useState(state.properties[0]?.id ?? "");
  const [type, setType] = useState<InspectionType>("move-out");
  const [mode, setMode] = useState<DeployMode>("on-site");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [inspectorId, setInspectorId] = useState(currentUser.id);
  const [adminId, setAdminId] = useState(currentUser.id);
  const [addOpen, setAddOpen] = useState(false);

  const property = state.properties.find((p) => p.id === propertyId);
  const templates = useMemo(() => {
    const ranked = [...state.templates].sort((a, b) =>
      Number(b.inspectionType === type) - Number(a.inspectionType === type) ||
      Number(b.unitType === property?.unitType) - Number(a.unitType === property?.unitType));
    return ranked;
  }, [state.templates, type, property]);
  const [templateId, setTemplateId] = useState<string | null>(null);
  const tmpl = state.templates.find((t) => t.id === templateId) ?? templates[0];
  const itemCount = tmpl?.rooms.reduce((n, r) => n + r.items.length, 0) ?? 0;

  const start = () => {
    if (!propertyId || !tmpl) return;
    const id = createInspection({
      propertyId, templateId: tmpl.id, inspectionType: type, deployMode: mode,
      scheduledDate: date, inspectorId, administratorId: mode === "on-site" ? inspectorId : adminId,
    });
    nav(`/i/${id}`, { replace: true });
  };

  return (
    <Screen className="pb-32">
      <TopBar title="New inspection" back="/" />

      <Section title="Property" action={<button onClick={() => setAddOpen(true)} className="text-xs font-semibold text-indigo-600 flex items-center gap-1"><Plus size={14} />Add</button>}>
        <div className="space-y-2">
          {state.properties.map((p) => (
            <Card key={p.id} onClick={() => setPropertyId(p.id)} className={cx("p-3.5 flex items-center gap-3", propertyId === p.id && "!border-indigo-600 ring-2 ring-indigo-50")}>
              <div className={cx("w-10 h-10 rounded-xl grid place-items-center", propertyId === p.id ? "bg-indigo-600 text-white" : "bg-ink-100 text-ink-500")}><Building2 size={19} /></div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold truncate">{p.label}</div>
                <div className="text-xs text-ink-500 truncate">{p.address}</div>
              </div>
              {propertyId === p.id && <Check size={18} className="text-indigo-600" />}
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Inspection type">
        <Segmented value={type} onChange={(v) => { setType(v); setTemplateId(null); }} options={[
          { value: "move-out", label: "Move-Out" }, { value: "move-in", label: "Move-In" }, { value: "periodic", label: "Periodic" },
        ]} />
        <div className="text-xs text-ink-500 mt-2 px-1">
          {type === "move-out" ? "Produces a chargeback report with repair costs." : type === "move-in" ? "Produces a move-in baseline report. No charges." : "Produces a photo-documentation report. No charges."}
        </div>
      </Section>

      <Section title="Template">
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {templates.map((t) => {
            const active = tmpl?.id === t.id;
            const items = t.rooms.reduce((n, r) => n + r.items.length, 0);
            return (
              <button key={t.id} onClick={() => setTemplateId(t.id)}
                className={cx("tap shrink-0 w-52 text-left p-3.5 rounded-card border bg-white shadow-card", active ? "border-indigo-600 ring-2 ring-indigo-50" : "border-border")}>
                <div className="font-semibold text-sm leading-snug line-clamp-2">{t.name}</div>
                <div className="text-xs text-ink-500 mt-1 font-mono">{t.rooms.length} rooms · {items} items</div>
                {t.inspectionType === type && <div className="mt-2 text-[10px] font-bold uppercase tracking-wide text-good">Matches type</div>}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Workflow">
        <Segmented value={mode} onChange={setMode} options={[{ value: "on-site", label: "On-site (solo)" }, { value: "workflow", label: "Workflow" }]} />
        <div className="text-xs text-ink-500 mt-2 px-1">
          {mode === "on-site" ? "You rate items and choose repairs in the field." : "You rate and photograph; an administrator selects repairs in office review."}
        </div>
      </Section>

      <Section title="Assignment">
        <Card className="p-4 space-y-4">
          <Field label="Scheduled date">
            <input type="date" className={inputCls + " font-mono"} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <UserPick label="Inspector" value={inspectorId} onChange={setInspectorId} />
          {mode === "workflow" && <UserPick label="Office administrator" value={adminId} onChange={setAdminId} />}
        </Card>
      </Section>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border p-4 pb-safe z-30">
        <Button block onClick={start} disabled={!propertyId || !tmpl}>
          Start inspection · <span className="font-mono">{itemCount} items</span>
        </Button>
      </div>

      <AddPropertySheet open={addOpen} onClose={() => setAddOpen(false)} onAdded={setPropertyId} />
    </Screen>
  );
}

function UserPick({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const { state } = useStore();
  return (
    <div>
      <div className="text-[13px] font-semibold text-ink-700 mb-1.5 px-1">{label}</div>
      <div className="flex gap-2">
        {state.users.map((u) => (
          <button key={u.id} onClick={() => onChange(u.id)}
            className={cx("tap flex-1 flex items-center gap-2 p-2 rounded-btn border", value === u.id ? "border-indigo-600 bg-indigo-50" : "border-border-subtle")}>
            <Avatar user={u} size={28} /><span className="text-sm font-semibold truncate">{u.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
