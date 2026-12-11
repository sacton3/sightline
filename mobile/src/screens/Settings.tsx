import { useState } from "react";
import { Check, Database, Info, RotateCcw, WifiOff } from "lucide-react";
import { useStore } from "../store";
import { Avatar, Button, Card, Screen, Section, Sheet, TopBar, cx } from "../ui";
import { appVersion, isNative, toast } from "../native";

export default function Settings() {
  const { state, currentUser, setCurrentUser, resetDemo } = useStore();
  const [confirm, setConfirm] = useState(false);
  const photos = state.inspections.reduce((n, i) => n + i.items.reduce((m, it) => m + it.photos.length, 0), 0);
  const bytes = new Blob([localStorage.getItem("sightline-field-v1") ?? ""]).size;

  return (
    <Screen className="pb-28">
      <TopBar title="Settings" subtitle={state.org.name} />

      <Section title="Signed in as">
        <Card className="divide-y divide-border">
          {state.users.map((u) => (
            <button key={u.id} onClick={() => setCurrentUser(u.id)} className="w-full flex items-center gap-3 p-3.5 text-left">
              <Avatar user={u} size={38} />
              <div className="flex-1"><div className="font-semibold">{u.name}</div><div className="text-xs text-ink-500">{u.email}</div></div>
              <span className={cx("w-6 h-6 rounded-full grid place-items-center", currentUser.id === u.id ? "bg-indigo-600 text-white" : "border-2 border-ink-300")}>
                {currentUser.id === u.id && <Check size={14} strokeWidth={3} />}
              </span>
            </button>
          ))}
        </Card>
      </Section>

      <Section title="Storage">
        <Card className="p-4 space-y-3 text-sm">
          <Row icon={<WifiOff size={17} />} label="Offline mode" value="Always on" />
          <Row icon={<Database size={17} />} label="Saved on device" value={`${state.inspections.length} inspections · ${photos} photos · ${(bytes / 1024).toFixed(0)} KB`} />
          <p className="text-xs text-ink-500">Cloud sync is not connected in this build. All data stays on this device.</p>
        </Card>
      </Section>

      <Section title="Condition scale">
        <Card className="p-4 grid grid-cols-2 gap-2 text-sm">
          {[["Good", "No action", "good"], ["Fair", "Monitor", "fair"], ["Poor", "Repair", "poor"], ["Damaged", "Replace", "damaged"]].map(([l, a, k]) => (
            <div key={k} className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: `var(--color-${k})` }} /><span className="font-semibold">{l}</span><span className="text-ink-500">{a}</span></div>
          ))}
        </Card>
      </Section>

      <Section title="About">
        <Card className="p-4 space-y-3 text-sm">
          <Row icon={<Info size={17} />} label="Sightline Field" value={<span className="font-mono">{isNative() ? `v${appVersion()}` : "browser preview"}</span>} />
        </Card>
        <Button variant="danger" block className="mt-4" onClick={() => setConfirm(true)}><RotateCcw size={17} />Reset demo data</Button>
      </Section>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?">
        <p className="text-sm text-ink-500 mb-4">This deletes every inspection, photo and signature on this device and restores the sample workspace.</p>
        <Button variant="danger" block onClick={async () => { await resetDemo(); setConfirm(false); toast("Demo data restored"); }}>Reset everything</Button>
      </Sheet>
    </Screen>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-ink-500">{icon}</span>
      <span className="font-semibold flex-1">{label}</span>
      <span className="text-ink-500 text-right text-xs">{value}</span>
    </div>
  );
}
