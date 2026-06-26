"use client";

import { useState } from "react";
import type { Inspection, InspectionItem, Property, User, Report } from "@/lib/domain";
import {
  getCondition, CANONICAL_CONDITIONS, calculateInspectionTotal,
  isItemFinished, isNoCharge, reportTypeFromInspectionType,
} from "@/lib/domain";
import { ConditionBadge } from "@/components/condition/ConditionBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { formatMoney, formatDate } from "@/lib/format";
import { Printer, Eye, EyeOff } from "lucide-react";

interface Props {
  inspection: Inspection;
  property: Property | null;
  inspector: User | null;
  admin: User | null;
  report: Report | null;
}

export function ReportDocument({ inspection, property, inspector, admin, report }: Props) {
  const [tenantCopy, setTenantCopy] = useState(false);

  const reportType = reportTypeFromInspectionType(inspection.inspectionType);
  const isChargeback = reportType === "chargeback";
  const total = calculateInspectionTotal(inspection);

  // Group items by room using snapshot
  const itemsByRoom = new Map<string, InspectionItem[]>();
  for (const item of inspection.items) {
    const arr = itemsByRoom.get(item.templateRoomId) ?? [];
    arr.push(item);
    itemsByRoom.set(item.templateRoomId, arr);
  }

  // Condition summary stats
  const conditionCounts = CANONICAL_CONDITIONS.map((c) => ({
    condition: c,
    count: inspection.items.filter((it) => it.condition === c.id).length,
  }));
  const ratedItems = inspection.items.filter((it) => it.condition !== null).length;

  const reportTypeLabel: Record<string, string> = {
    "chargeback": "Condition & Charge-Back Report",
    "move-in-baseline": "Move-In Baseline Report",
    "photo-documentation": "Photo Documentation Report",
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Toolbar — not printed */}
      <div className="no-print sticky top-0 z-10 bg-white border-b border-border px-8 py-3 flex items-center gap-4">
        <div className="flex-1 text-sm font-medium text-ink-700">
          {reportTypeLabel[reportType]} — {property?.label}
        </div>
        {isChargeback && (
          <button
            onClick={() => setTenantCopy((v) => !v)}
            className="flex items-center gap-2 text-sm text-ink-700 hover:text-ink-900 transition-colors border border-border rounded-card px-3 py-1.5"
          >
            {tenantCopy ? <Eye size={14} /> : <EyeOff size={14} />}
            {tenantCopy ? "Office copy" : "Tenant copy"}
          </button>
        )}
        <Button variant="secondary" size="sm" onClick={() => window.print()}>
          <Printer size={14} />
          Print / PDF
        </Button>
      </div>

      {/* Report card — 880px fixed, centered */}
      <div className="py-12 px-6 print:py-0 print:px-0">
        <div
          className="mx-auto bg-white shadow-card print:shadow-none"
          style={{ maxWidth: 880, borderRadius: 10 }}
        >
          {/* Indigo top bar */}
          <div
            className="w-full"
            style={{ height: 6, backgroundColor: "#3b38c9", borderRadius: "10px 10px 0 0" }}
          />

          {/* Report body — serif font */}
          <div className="font-serif px-12 py-10">
            {/* Report title */}
            <div className="mb-8">
              <div
                className="text-[11px] font-mono uppercase tracking-widest mb-2"
                style={{ color: "#3b38c9" }}
              >
                {reportTypeLabel[reportType]}
              </div>
              <h1
                className="text-3xl font-bold text-ink-900 mb-1"
                style={{ fontFamily: "var(--font-serif)", fontWeight: 700 }}
              >
                Property Condition Report
              </h1>
              <div className="text-lg text-ink-700" style={{ fontFamily: "var(--font-serif)" }}>
                {property?.label}
              </div>
            </div>

            {/* Meta block — mono */}
            <div
              className="font-mono text-xs rounded-card border border-border p-5 mb-8 grid grid-cols-2 gap-x-8 gap-y-2"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              <MetaRow label="Property" value={property?.address ?? "—"} />
              <MetaRow label="Inspection Type" value={inspection.inspectionType} />
              <MetaRow label="Inspection Date" value={
                inspection.scheduledDate ? formatDate(inspection.scheduledDate) : "—"
              } />
              <MetaRow label="Deploy Mode" value={inspection.deployMode} />
              <MetaRow label="Inspector" value={inspector?.name ?? "—"} />
              <MetaRow label="Administrator" value={admin?.name ?? "—"} />
              <MetaRow label="Report Status" value={report?.status ?? "draft"} />
              <MetaRow label="Report ID" value={report?.id ?? "—"} />
            </div>

            {/* Condition summary */}
            <div className="mb-8">
              <SectionHeading>Condition Summary</SectionHeading>
              <div className="grid grid-cols-4 gap-3 mb-4">
                {conditionCounts.map(({ condition, count }) => (
                  <div
                    key={condition.id}
                    className="rounded-card border p-3 text-center"
                    style={{ borderColor: condition.tint, backgroundColor: condition.tint }}
                  >
                    <div
                      className="font-mono text-2xl font-semibold"
                      style={{ color: condition.color }}
                    >
                      {count}
                    </div>
                    <div className="text-xs font-semibold mt-1" style={{ color: condition.color }}>
                      {condition.label}
                    </div>
                    <div className="text-[11px] opacity-70 mt-0.5" style={{ color: condition.color }}>
                      {condition.action}
                    </div>
                  </div>
                ))}
              </div>

              {/* Stacked condition bar */}
              {ratedItems > 0 && (
                <ProgressBar
                  segments={CANONICAL_CONDITIONS.map((c) => ({
                    value: conditionCounts.find((cc) => cc.condition.id === c.id)!.count / ratedItems,
                    color: c.color,
                    label: c.label,
                  }))}
                  height={10}
                />
              )}
            </div>

            {/* Itemized entries */}
            <div className="mb-10">
              <SectionHeading>Itemized Findings</SectionHeading>
              {inspection.templateSnapshot.rooms.map((room) => {
                const items = itemsByRoom.get(room.id) ?? [];
                if (items.length === 0) return null;
                return (
                  <div key={room.id} className="mb-6">
                    <div
                      className="text-sm font-bold uppercase tracking-wider text-ink-500 mb-3 pb-2 border-b border-border"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      {room.name}
                    </div>
                    <div className="flex flex-col gap-4">
                      {items.map((item) => {
                        const tmplItem = room.items.find((i) => i.id === item.templateItemId);
                        const repair = tmplItem?.repairOptions.find(
                          (r) => r.id === item.selectedRepairId
                        );
                        return (
                          <ItemEntry
                            key={item.id}
                            item={item}
                            itemName={tmplItem?.name ?? "—"}
                            repairName={repair?.name}
                            isNoCharge={!!repair?.noCharge}
                            tenantCopy={tenantCopy}
                            showCharges={isChargeback}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totals — only chargeback, only office copy */}
            {isChargeback && !tenantCopy && (
              <div className="mb-10">
                <SectionHeading>Charges Summary</SectionHeading>
                <div className="border border-border rounded-card overflow-hidden">
                  <table className="w-full" style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>
                    <thead>
                      <tr className="bg-surface border-b border-border">
                        <th className="text-left px-4 py-2 text-xs font-semibold text-ink-500">Item</th>
                        <th className="text-left px-4 py-2 text-xs font-semibold text-ink-500">Repair</th>
                        <th className="text-right px-4 py-2 text-xs font-semibold text-ink-500">Charge</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inspection.items
                        .filter((it) => isItemFinished(it) && !isNoCharge(it))
                        .map((item) => {
                          const room = inspection.templateSnapshot.rooms.find(
                            (r) => r.id === item.templateRoomId
                          );
                          const tmplItem = room?.items.find((i) => i.id === item.templateItemId);
                          const repair = tmplItem?.repairOptions.find(
                            (r) => r.id === item.selectedRepairId
                          );
                          return (
                            <tr key={item.id} className="border-b border-border last:border-0">
                              <td className="px-4 py-2 text-ink-900">
                                {room?.name} — {tmplItem?.name}
                              </td>
                              <td className="px-4 py-2 text-ink-700">{repair?.name ?? "—"}</td>
                              <td className="px-4 py-2 text-right font-semibold text-ink-900">
                                {formatMoney(item.costFrozen ?? 0)}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-surface">
                        <td colSpan={2} className="px-4 py-3 text-sm font-bold text-ink-900">
                          Total Charges
                        </td>
                        <td
                          className="px-4 py-3 text-right font-bold text-xl text-ink-900"
                          style={{ fontFamily: "var(--font-mono)" }}
                        >
                          {formatMoney(total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* Certification block */}
            <div className="mb-10">
              <SectionHeading>Certification</SectionHeading>
              <p
                className="text-sm text-ink-700 leading-relaxed mb-6"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                The undersigned certify that the above findings represent an accurate and
                complete record of the property condition as observed on the inspection date.
                This report is submitted as a formal record and{" "}
                {isChargeback
                  ? "the itemized charges reflect actual repair costs based on the condition documented herein."
                  : "serves as a baseline condition record for future reference."}
              </p>

              <div className="grid grid-cols-2 gap-10">
                <SignatureLine label="Inspector" name={inspector?.name} />
                <SignatureLine label="Administrator" name={admin?.name} />
              </div>
            </div>
          </div>

          {/* Dark footer */}
          <div
            className="px-12 py-5 flex items-center justify-between"
            style={{ backgroundColor: "#0e0f13", borderRadius: "0 0 10px 10px" }}
          >
            <div className="font-mono text-[11px] text-white/40">
              {report?.id ?? "DRAFT"} · Generated {
                report ? formatDate(report.generatedAt) : "—"
              }
            </div>
            <div className="font-mono text-[11px] text-white/40">
              Sightline Property Inspection
            </div>
            <div className="font-mono text-[11px] text-white/40">
              {tenantCopy ? "TENANT COPY" : "OFFICE COPY"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="text-base font-bold text-ink-900 mb-4 flex items-center gap-3"
      style={{ fontFamily: "var(--font-serif)" }}
    >
      {children}
      <span className="flex-1 h-px bg-border" />
    </h2>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="text-ink-500 shrink-0 w-36">{label}</span>
      <span className="text-ink-900 font-medium capitalize">{value}</span>
    </div>
  );
}

interface ItemEntryProps {
  item: InspectionItem;
  itemName: string;
  repairName?: string;
  isNoCharge: boolean;
  tenantCopy: boolean;
  showCharges: boolean;
}

function ItemEntry({
  item, itemName, repairName, isNoCharge, tenantCopy, showCharges,
}: ItemEntryProps) {
  return (
    <div className="flex gap-4">
      {/* Photo placeholder */}
      <div
        className="w-20 h-20 rounded-photo shrink-0 photo-placeholder"
        aria-label="Photo placeholder"
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-sm font-bold text-ink-900"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {itemName}
            </span>
            <span
              className="font-mono text-[11px] text-ink-400"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {item.itemCode}
            </span>
            {item.condition && <ConditionBadge rating={item.condition} showAction />}
          </div>
          {/* Charge line — hidden in tenant copy */}
          {showCharges && !tenantCopy && (
            <div className="shrink-0 text-right">
              {isNoCharge ? (
                <span className="font-mono text-xs text-ink-400">—</span>
              ) : item.costFrozen !== null ? (
                <span
                  className="font-mono text-sm font-semibold text-ink-900"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {formatMoney(item.costFrozen)}
                </span>
              ) : (
                <span className="font-mono text-xs text-fair">Unset</span>
              )}
              {repairName && !isNoCharge && (
                <div className="text-[11px] text-ink-500 mt-0.5">{repairName}</div>
              )}
            </div>
          )}
        </div>
        {item.note && (
          <p
            className="text-xs text-ink-700 leading-relaxed"
            style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}
          >
            {item.note}
          </p>
        )}
      </div>
    </div>
  );
}

function SignatureLine({ label, name }: { label: string; name?: string | null }) {
  return (
    <div>
      <div
        className="border-b-2 border-ink-900 mb-2"
        style={{ height: 48 }}
        aria-label={`${label} signature line`}
      />
      <div className="text-xs text-ink-700" style={{ fontFamily: "var(--font-serif)" }}>
        <div className="font-semibold">{label}</div>
        {name && <div className="text-ink-500">{name}</div>}
      </div>
    </div>
  );
}
