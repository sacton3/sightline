import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Eye, EyeOff, Printer, Send, Share2, PenLine, Eraser } from "lucide-react";
import { CANONICAL_CONDITIONS, WEAR_AND_TEAR, calculateInspectionTotal, getCondition, reportTypeFromInspectionType } from "@/lib/domain";
import { formatDate, formatMoney } from "@/lib/format";
import { useInspection, useStore, findTemplateItem, repairName } from "../store";
import type { Signature } from "../store";
import { Button, ConditionBar, Photo, Screen, Sheet, TopBar, cx, inputCls, typeLabel } from "../ui";
import { printPage, shareText, toast } from "../native";

const titles = { chargeback: "Move-Out Inspection & Chargeback Report", "move-in-baseline": "Move-In Baseline Report", "photo-documentation": "Periodic Inspection Report" } as const;

export default function ReportScreen() {
  const { id } = useParams();
  const nav = useNavigate();
  const { inspection, property, inspector, report } = useInspection(id);
  const { state, signReport, setTenantName, markReportSent } = useStore();
  const [tenantCopy, setTenantCopy] = useState(false);
  const [signing, setSigning] = useState<null | "inspector" | "tenant">(null);

  if (!inspection) return null;
  const type = reportTypeFromInspectionType(inspection.inspectionType);
  const chargeback = type === "chargeback";
  const total = calculateInspectionTotal(inspection);
  const official = inspection.status === "official";
  const rooms = [...inspection.templateSnapshot.rooms].sort((a, b) => a.sortOrder - b.sortOrder);
  const showCharges = chargeback && !tenantCopy;
  const charged = inspection.items.filter((i) => (i.costFrozen ?? 0) > 0);

  const summary = () => {
    const lines = [
      `${titles[type]} (${state.org.name})`,
      `${property?.label}, ${property?.address}`,
      `Inspected ${inspection.completedAt ? formatDate(inspection.completedAt) : "(in progress)"} by ${inspector?.name}`,
      "",
      ...CANONICAL_CONDITIONS.map((c) => `${c.label}: ${inspection.items.filter((i) => i.condition === c.id).length}`),
    ];
    if (chargeback) {
      lines.push("", "Charges:");
      charged.forEach((i) => lines.push(`  ${i.itemCode} ${findTemplateItem(inspection, i).tItem?.name}: ${repairName(inspection, i)}: ${formatMoney(i.costFrozen!)}`));
      lines.push(`Total: ${formatMoney(total)}`);
    }
    lines.push("", "Generated with Sightline Field");
    return lines.join("\n");
  };

  return (
    <Screen className="pb-36 bg-ink-100">
      <TopBar title="Report" subtitle={titles[type]} back={official ? "/" : `/i/${inspection.id}/review`}
        right={chargeback ? (
          <button onClick={() => setTenantCopy(!tenantCopy)} className="tap h-9 px-3 rounded-full text-[13px] font-semibold text-indigo-600 flex items-center gap-1.5 active:bg-indigo-50">
            {tenantCopy ? <EyeOff size={15} /> : <Eye size={15} />}{tenantCopy ? "Tenant copy" : "Office copy"}
          </button>
        ) : undefined} />

      {!official && (
        <div className="no-print mx-4 mt-3 p-3 rounded-card bg-fair-tint text-fair text-sm font-medium">
          Draft preview: this inspection isn't official yet.
        </div>
      )}

      {/* The document */}
      <article className="print-flat mx-3 my-3 bg-white rounded-card shadow-card font-serif text-ink-900 px-5 py-6">
        <div className="flex items-start justify-between gap-3 border-b-2 border-ink-900 pb-3">
          <div>
            <div className="font-sans text-[10px] font-bold tracking-[0.14em] uppercase text-indigo-600">{state.org.name}</div>
            <h1 className="text-[22px] font-bold leading-tight mt-1">{titles[type]}</h1>
          </div>
          <div className="font-sans text-[10px] font-bold tracking-wider uppercase text-ink-500 border border-ink-300 rounded px-1.5 py-0.5 shrink-0 mt-1">
            {chargeback ? (tenantCopy ? "Tenant copy" : "Office copy") : official ? "Official" : "Draft"}
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 mt-4 text-[13px]">
          <Meta k="Property" v={property?.label} />
          <Meta k="Inspection" v={typeLabel[inspection.inspectionType]} />
          <Meta k="Address" v={property?.address} wide />
          <Meta k="Inspector" v={inspector?.name} />
          <Meta k="Date" v={inspection.completedAt ? formatDate(inspection.completedAt) : inspection.scheduledDate ? formatDate(inspection.scheduledDate + "T12:00:00") : "—"} />
          <Meta k="Reference" v={<span className="font-mono text-[12px]">{inspection.id.toUpperCase()}</span>} />
          <Meta k="Template" v={inspection.templateSnapshot.name} />
        </dl>

        <H>Condition summary</H>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {CANONICAL_CONDITIONS.map((c) => (
            <div key={c.id} className="rounded-lg p-2 text-center" style={{ background: c.tint }}>
              <div className="font-mono text-lg font-semibold" style={{ color: c.color }}>{inspection.items.filter((i) => i.condition === c.id).length}</div>
              <div className="font-sans text-[10px] font-bold uppercase tracking-wide" style={{ color: c.color }}>{c.label}</div>
            </div>
          ))}
        </div>
        <ConditionBar inspection={inspection} />

        <H>Itemized findings</H>
        {rooms.map((room) => {
          const items = inspection.items.filter((i) => i.templateRoomId === room.id);
          if (!items.length) return null;
          return (
            <div key={room.id} className="mb-4">
              <div className="font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-ink-500 mb-1.5">{room.name}</div>
              <div className="space-y-2.5">
                {items.map((it) => {
                  const { tItem } = findTemplateItem(inspection, it);
                  const c = it.condition ? getCondition(it.condition) : null;
                  const noCharge = it.selectedRepairId === WEAR_AND_TEAR.id;
                  return (
                    <div key={it.id} className="border-l-[3px] pl-3 py-0.5" style={{ borderColor: c?.color ?? "var(--color-ink-300)" }}>
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="font-semibold text-[14.5px]">{tItem?.name} <span className="font-mono text-[11px] text-ink-500 font-normal">{it.itemCode}</span></div>
                        <div className="font-sans text-[11px] font-bold" style={{ color: c?.color }}>{c?.label ?? "Not rated"}</div>
                      </div>
                      {it.note && <div className="text-[13px] text-ink-700 italic">{it.note}</div>}
                      {chargeback && it.selectedRepairId && (
                        <div className="flex justify-between text-[12.5px] mt-0.5">
                          <span className="text-ink-500">{noCharge ? "Normal wear & tear, no charge" : repairName(inspection, it)}</span>
                          {showCharges && <span className="font-mono">{formatMoney(it.costFrozen ?? 0)}</span>}
                        </div>
                      )}
                      {it.photos.length > 0 && (
                        <div className="flex gap-1.5 mt-1.5 flex-wrap">{it.photos.map((p) => <Photo key={p} id={p} className="w-16 h-16" />)}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {showCharges && (
          <>
            <H>Charges</H>
            <table className="w-full text-[13px]">
              <tbody>
                {charged.map((i) => (
                  <tr key={i.id} className="border-b border-border">
                    <td className="py-1.5 font-mono text-[11px] text-ink-500 pr-2 align-top">{i.itemCode}</td>
                    <td className="py-1.5">{findTemplateItem(inspection, i).tItem?.name}: {repairName(inspection, i)}</td>
                    <td className="py-1.5 text-right font-mono">{formatMoney(i.costFrozen!)}</td>
                  </tr>
                ))}
                {charged.length === 0 && <tr><td className="py-2 text-ink-500 italic" colSpan={3}>No chargeable items.</td></tr>}
                <tr><td colSpan={2} className="pt-2.5 font-bold">Total due</td><td className="pt-2.5 text-right font-mono font-semibold text-[15px]">{formatMoney(total)}</td></tr>
              </tbody>
            </table>
          </>
        )}
        {chargeback && tenantCopy && (
          <p className="mt-4 text-[13px] text-ink-700">Itemized charges, if any, will be detailed in your deposit disposition statement.</p>
        )}

        <H>Certification</H>
        <p className="text-[13px] text-ink-700">
          I certify that this report accurately reflects the condition of the property at the time of inspection.
          {inspection.inspectionType === "move-in" && " Tenant acknowledges the recorded baseline condition."}
        </p>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <SigBlock label="Inspector" sig={report?.signatures.inspector} fallbackName={inspector?.name} onSign={() => setSigning("inspector")} />
          <SigBlock label="Tenant" sig={report?.signatures.tenant} fallbackName={report?.tenantName} onSign={() => setSigning("tenant")} />
        </div>
        <div className="mt-6 pt-3 border-t border-border font-sans text-[10px] text-text-tertiary flex justify-between">
          <span>Generated by Sightline Field</span>
          <span className="font-mono">{report?.status === "sent" && report.sentAt ? `Sent ${formatDate(report.sentAt)}` : "Not yet sent"}</span>
        </div>
      </article>

      <div className="no-print fixed bottom-0 left-0 right-0 bg-white border-t border-border p-4 pb-safe z-30 flex gap-2.5">
        <Button variant="secondary" className="w-14 !px-0" aria-label="Print or save PDF" onClick={() => printPage(`Sightline ${inspection.id}`)}><Printer size={19} /></Button>
        <Button variant="secondary" className="w-14 !px-0" aria-label="Share summary" onClick={() => shareText(titles[type], summary())}><Share2 size={19} /></Button>
        {report?.status === "sent" ? (
          <Button className="flex-1" variant="secondary" onClick={() => nav("/")}>Done</Button>
        ) : (
          <Button className="flex-1" disabled={!official} onClick={() => { markReportSent(inspection.id); toast("Report marked as sent"); }}>
            <Send size={17} />Mark as sent
          </Button>
        )}
      </div>

      <SignatureSheet
        who={signing}
        defaultName={signing === "inspector" ? inspector?.name ?? "" : report?.tenantName ?? ""}
        onClose={() => setSigning(null)}
        onSave={(sig) => {
          if (!signing) return;
          signReport(inspection.id, signing, sig);
          if (signing === "tenant" && sig) setTenantName(inspection.id, sig.name);
          setSigning(null);
          toast(sig ? "Signature saved" : "Signature cleared");
        }}
      />
    </Screen>
  );
}

function Meta({ k, v, wide }: { k: string; v: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <dt className="font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">{k}</dt>
      <dd>{v ?? "—"}</dd>
    </div>
  );
}
function H({ children }: { children: React.ReactNode }) {
  return <h2 className="text-[16px] font-bold mt-6 mb-2.5 pb-1 border-b border-border">{children}</h2>;
}

function SigBlock({ label, sig, fallbackName, onSign }: { label: string; sig?: Signature; fallbackName?: string; onSign: () => void }) {
  return (
    <button onClick={onSign} className="text-left">
      <div className={cx("h-16 border-b border-ink-900 flex items-end", !sig && "no-print-hint")}>
        {sig ? <img src={sig.dataUrl} alt={`${label} signature`} className="max-h-16" /> :
          <span className="no-print font-sans text-xs text-indigo-600 font-semibold flex items-center gap-1 mb-1"><PenLine size={13} />Tap to sign</span>}
      </div>
      <div className="font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500 mt-1">{label}</div>
      <div className="text-[13px]">{sig?.name || fallbackName || " "}</div>
      {sig && <div className="font-mono text-[10px] text-ink-500">{formatDate(sig.signedAt)}</div>}
    </button>
  );
}

function SignatureSheet({ who, defaultName, onClose, onSave }: {
  who: null | "inspector" | "tenant"; defaultName: string; onClose: () => void; onSave: (s: Signature | undefined) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState(defaultName);
  const [dirty, setDirty] = useState(false);
  useEffect(() => { setName(defaultName); setDirty(false); }, [who, defaultName]);

  useEffect(() => {
    const c = canvas.current;
    if (!who || !c) return;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio; c.height = c.offsetHeight * ratio;
    const ctx = c.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#16181d";
    let drawing = false;
    const pos = (e: PointerEvent) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
    const down = (e: PointerEvent) => { drawing = true; c.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); };
    const move = (e: PointerEvent) => { if (!drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); setDirty(true); };
    const up = () => { drawing = false; };
    c.addEventListener("pointerdown", down); c.addEventListener("pointermove", move); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    return () => { c.removeEventListener("pointerdown", down); c.removeEventListener("pointermove", move); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up); };
  }, [who]);

  const clear = () => { const c = canvas.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); setDirty(false); };

  return (
    <Sheet open={!!who} onClose={onClose} title={who === "tenant" ? "Tenant signature" : "Inspector signature"}>
      <input className={inputCls + " mb-3"} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
      <div className="relative">
        <canvas ref={canvas} className="w-full h-44 rounded-card border-2 border-dashed border-ink-300 bg-surface touch-none" />
        {!dirty && <div className="absolute inset-0 grid place-items-center pointer-events-none text-text-tertiary text-sm">Sign here with your finger</div>}
      </div>
      <div className="flex gap-2.5 mt-4">
        <Button variant="secondary" onClick={() => (dirty ? clear() : onSave(undefined))} className="flex-1"><Eraser size={17} />{dirty ? "Clear" : "Remove"}</Button>
        <Button className="flex-1" disabled={!dirty || !name.trim()} onClick={() => onSave({ dataUrl: canvas.current!.toDataURL("image/png"), name: name.trim(), signedAt: new Date().toISOString() })}>Save signature</Button>
      </div>
    </Sheet>
  );
}
