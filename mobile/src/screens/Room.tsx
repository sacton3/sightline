import { useNavigate, useParams } from "react-router-dom";
import { Camera, ChevronRight, StickyNote } from "lucide-react";
import { useInspection, findTemplateItem, repairName } from "../store";
import { Card, ConditionPill, Screen, TopBar, Section } from "../ui";
import { formatMoney } from "@/lib/format";

export default function RoomScreen() {
  const { id, roomId } = useParams();
  const nav = useNavigate();
  const { inspection } = useInspection(id);
  if (!inspection) return null;
  const room = inspection.templateSnapshot.rooms.find((r) => r.id === roomId);
  const items = inspection.items.filter((i) => i.templateRoomId === roomId);
  const rated = items.filter((i) => i.condition).length;

  return (
    <Screen className="pb-10">
      <TopBar title={room?.name ?? "Room"} subtitle={<span className="font-mono">{rated}/{items.length} rated</span>} back={`/i/${id}`} />
      <Section title="Items">
        <div className="space-y-2.5">
          {items.map((it) => {
            const { tItem } = findTemplateItem(inspection, it);
            const rep = repairName(inspection, it);
            return (
              <Card key={it.id} onClick={() => nav(`/i/${id}/item/${it.id}`)} className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-[11px] text-ink-500">{it.itemCode}</div>
                    <div className="font-semibold">{tItem?.name}</div>
                  </div>
                  <ConditionPill rating={it.condition} />
                  <ChevronRight size={18} className="text-text-tertiary" />
                </div>
                {(rep || it.note || it.photos.length > 0) && (
                  <div className="mt-2 pt-2 border-t border-border flex items-center gap-3 text-xs text-ink-500">
                    {rep && <span className="truncate flex-1">{rep}{it.costFrozen ? <span className="font-mono text-ink-900"> · {formatMoney(it.costFrozen)}</span> : null}</span>}
                    {it.note && <StickyNote size={13} />}
                    {it.photos.length > 0 && <span className="flex items-center gap-1 font-mono"><Camera size={13} />{it.photos.length}</span>}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </Section>
    </Screen>
  );
}
