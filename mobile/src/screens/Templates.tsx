import { useNavigate } from "react-router-dom";
import { ChevronRight, LayoutTemplate } from "lucide-react";
import { formatDateShort } from "@/lib/format";
import { useStore } from "../store";
import { Card, Screen, Section, TopBar, typeLabel } from "../ui";

export default function Templates() {
  const { state } = useStore();
  const nav = useNavigate();
  return (
    <Screen className="pb-28">
      <TopBar title="Templates" subtitle="Rooms, items and repair price lists" />
      <Section>
        <div className="space-y-2.5">
          {state.templates.map((t) => {
            const items = t.rooms.reduce((n, r) => n + r.items.length, 0);
            return (
              <Card key={t.id} onClick={() => nav(`/templates/${t.id}`)} className="p-4 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-ink-100 text-ink-700 grid place-items-center"><LayoutTemplate size={20} /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{t.name}</div>
                  <div className="text-xs text-ink-500">
                    {typeLabel[t.inspectionType]} · <span className="capitalize">{t.unitType}</span> · <span className="font-mono">{t.rooms.length} rooms · {items} items</span>
                  </div>
                  <div className="text-[11px] text-text-tertiary font-mono mt-0.5">Updated {formatDateShort(t.updatedAt)}</div>
                </div>
                <ChevronRight size={18} className="text-text-tertiary" />
              </Card>
            );
          })}
        </div>
        <p className="text-xs text-ink-500 mt-4 px-1">
          Inspections take a frozen snapshot of the template when they start, so edits here never change inspections already in progress.
        </p>
      </Section>
    </Screen>
  );
}
