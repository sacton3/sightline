import { useEffect, useState } from "react";
import type { ReactNode, ButtonHTMLAttributes } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Check, Loader2 } from "lucide-react";
import type { ConditionRating, Inspection, InspectionStatus, DeployMode, InspectionType, User } from "@/lib/domain";
import { CANONICAL_CONDITIONS, getCondition, isItemFinished } from "@/lib/domain";
import { getPhoto } from "./photos";
import { haptic } from "./native";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// ─── Layout ──────────────────────────────────────────────────────────────────

export function TopBar({ title, subtitle, back, right, dark }: {
  title: ReactNode; subtitle?: ReactNode; back?: string | true; right?: ReactNode; dark?: boolean;
}) {
  const nav = useNavigate();
  return (
    <header className={cx(
      "sticky top-0 z-30 no-print",
      dark ? "bg-indigo-600 text-white" : "bg-white/95 backdrop-blur border-b border-border",
    )}>
      <div className="flex items-center gap-2 px-3 h-14">
        {back && (
          <button
            aria-label="Back"
            onClick={() => (back === true ? nav(-1) : nav(back))}
            className={cx("tap -ml-1 w-10 h-10 grid place-items-center rounded-full", dark ? "active:bg-white/15" : "active:bg-ink-100")}
          >
            <ChevronLeft size={24} />
          </button>
        )}
        <div className={cx("min-w-0 flex-1", !back && "pl-2")}>
          <div className="font-bold text-[17px] leading-tight truncate">{title}</div>
          {subtitle && <div className={cx("text-xs truncate", dark ? "text-white/70" : "text-ink-500")}>{subtitle}</div>}
        </div>
        {right}
      </div>
    </header>
  );
}

export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("min-h-full flex flex-col anim-fade", className)}>{children}</div>;
}

export function Section({ title, action, children, className }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("px-4 mt-5", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-2 px-1">
          <h2 className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink-500">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Card({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cx("bg-white rounded-card shadow-card border border-border", onClick && "tap active:bg-ink-100/50", className)}
    >
      {children}
    </div>
  );
}

// ─── Controls ────────────────────────────────────────────────────────────────

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "dark";
export function Button({ variant = "primary", loading, block, children, className, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; loading?: boolean; block?: boolean }) {
  const v: Record<BtnVariant, string> = {
    primary: "bg-indigo-600 text-white shadow-cta disabled:bg-ink-300 disabled:shadow-none",
    secondary: "bg-white text-ink-900 border border-border-subtle",
    ghost: "bg-transparent text-indigo-600",
    danger: "bg-damaged-tint text-damaged",
    dark: "bg-white/10 text-white border border-white/15",
  };
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={cx(
        "tap inline-flex items-center justify-center gap-2 h-12 px-5 rounded-btn font-semibold text-[15px] disabled:opacity-60",
        v[variant], block && "w-full", className,
      )}
    >
      {loading && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: {
  value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <div className="flex bg-ink-100 rounded-btn p-1 gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => { haptic(); onChange(o.value); }}
          className={cx(
            "tap flex-1 h-10 rounded-[11px] text-sm font-semibold",
            value === o.value ? "bg-white text-ink-900 shadow-card" : "text-ink-500",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <div className="text-[13px] font-semibold text-ink-700 mb-1.5 px-1">{label}</div>
      {children}
      {hint && <div className="text-xs text-ink-500 mt-1 px-1">{hint}</div>}
    </label>
  );
}

export const inputCls = "w-full h-12 px-4 rounded-btn bg-white border border-border-subtle text-[15px] outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50";

export function Avatar({ user, size = 32 }: { user: User | null | undefined; size?: number }) {
  return (
    <span
      className="inline-grid place-items-center rounded-full text-white font-bold shrink-0"
      style={{ width: size, height: size, background: user?.avatarColor ?? "#6b7280", fontSize: size * 0.38 }}
    >
      {user?.initials ?? "?"}
    </span>
  );
}

// ─── Badges ──────────────────────────────────────────────────────────────────

const statusStyle: Record<InspectionStatus, [string, string]> = {
  "in-progress": ["bg-indigo-50 text-indigo-600", "In Progress"],
  "field-complete": ["bg-fair-tint text-fair", "Field Complete"],
  official: ["bg-good-tint text-good", "Official"],
};
export function StatusBadge({ status }: { status: InspectionStatus }) {
  const [c, l] = statusStyle[status];
  return <span className={cx("inline-flex items-center px-2 py-0.5 rounded-pill text-[10.5px] font-bold tracking-wide uppercase", c)}>{l}</span>;
}
export function ModeBadge({ mode }: { mode: DeployMode }) {
  return (
    <span className={cx("inline-flex items-center px-2 py-0.5 rounded-pill text-[10.5px] font-bold tracking-wide uppercase",
      mode === "on-site" ? "bg-indigo-50 text-indigo-700" : "bg-ink-100 text-ink-700")}>
      {mode === "on-site" ? "On-Site" : "Workflow"}
    </span>
  );
}
export const typeLabel: Record<InspectionType, string> = { "move-out": "Move-Out", "move-in": "Move-In", periodic: "Periodic" };

export function ConditionDot({ rating, size = 10 }: { rating: ConditionRating | null; size?: number }) {
  return (
    <span
      className="inline-block rounded-full shrink-0"
      style={{ width: size, height: size, background: rating ? getCondition(rating).color : "var(--color-ink-300)" }}
    />
  );
}

export function ConditionPill({ rating }: { rating: ConditionRating | null }) {
  if (!rating) return <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-pill text-[11px] font-semibold bg-ink-100 text-ink-500"><ConditionDot rating={null} size={7} />Not rated</span>;
  const c = getCondition(rating);
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-pill text-[11px] font-semibold" style={{ background: c.tint, color: c.color }}>
      <ConditionDot rating={rating} size={7} />{c.label}
    </span>
  );
}

/** Big, glove-friendly 2×2 condition picker. */
export function ConditionSelector({ value, onChange }: { value: ConditionRating | null; onChange: (r: ConditionRating) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {CANONICAL_CONDITIONS.map((c) => {
        const active = value === c.id;
        return (
          <button
            key={c.id}
            onClick={() => { haptic(); onChange(c.id); }}
            className="tap relative h-[74px] rounded-btn border-2 text-left px-4 flex flex-col justify-center"
            style={{
              borderColor: active ? c.color : "var(--color-border-subtle)",
              background: active ? c.tint : "white",
              boxShadow: active ? `0 8px 18px -8px ${c.color}` : undefined,
            }}
          >
            <span className="flex items-center gap-2 font-bold text-[16px]" style={{ color: active ? c.color : "var(--color-ink-900)" }}>
              <ConditionDot rating={c.id} size={11} />{c.label}
            </span>
            <span className="text-xs text-ink-500 mt-0.5 ml-[19px]">{c.action}</span>
            {active && <Check size={18} className="absolute top-2.5 right-2.5" style={{ color: c.color }} />}
          </button>
        );
      })}
    </div>
  );
}

/** Stacked condition bar used on cards and the report. */
export function ConditionBar({ inspection, height = 8 }: { inspection: Inspection; height?: number }) {
  const total = inspection.items.length || 1;
  const counts = CANONICAL_CONDITIONS.map((c) => ({ c, n: inspection.items.filter((i) => i.condition === c.id).length }));
  const unrated = inspection.items.filter((i) => !i.condition).length;
  return (
    <div className="flex w-full overflow-hidden rounded-pill bg-ink-100" style={{ height }}>
      {counts.map(({ c, n }) => n > 0 && <div key={c.id} style={{ width: `${(n / total) * 100}%`, background: c.color }} />)}
      {unrated > 0 && <div style={{ width: `${(unrated / total) * 100}%` }} />}
    </div>
  );
}

export function ProgressRing({ value, size = 44, stroke = 5, color = "var(--color-indigo-600)", children }: {
  value: number; size?: number; stroke?: number; color?: string; children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--color-ink-100)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset .3s ease" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function progressOf(insp: Inspection) {
  const total = insp.items.length;
  const rated = insp.items.filter((i) => i.condition).length;
  const finished = insp.items.filter(isItemFinished).length;
  return { total, rated, finished, pct: total ? rated / total : 0 };
}

// ─── Photos ──────────────────────────────────────────────────────────────────

export function Photo({ id, className, onClick }: { id: string; className?: string; onClick?: () => void }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    if (id.startsWith("idb:")) getPhoto(id).then((v) => live && setSrc(v));
    else if (id.startsWith("data:") || id.startsWith("http")) setSrc(id);
    return () => { live = false; };
  }, [id]);
  return src
    ? <img src={src} onClick={onClick} className={cx("object-cover rounded-photo bg-ink-100", className)} alt="Inspection photo" />
    : <div onClick={onClick} className={cx("photo-placeholder rounded-photo", className)} />;
}

// ─── Feedback ────────────────────────────────────────────────────────────────

export function Toaster() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    let t: number;
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      clearTimeout(t);
      t = window.setTimeout(() => setMsg(null), 2200);
    };
    window.addEventListener("sl-toast", on);
    return () => window.removeEventListener("sl-toast", on);
  }, []);
  if (!msg) return null;
  return (
    <div className="fixed left-0 right-0 bottom-24 z-50 flex justify-center pointer-events-none no-print">
      <div className="anim-up bg-banner text-white text-sm font-medium px-4 py-2.5 rounded-pill shadow-lg">{msg}</div>
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 no-print">
      <div className="absolute inset-0 bg-ink-900/40 anim-fade" onClick={onClose} />
      <div className="absolute left-0 right-0 bottom-0 bg-white rounded-t-[22px] shadow-sheet anim-up max-h-[88%] overflow-y-auto pb-safe">
        <div className="flex justify-center pt-2.5"><div className="w-10 h-1 rounded-pill bg-ink-300" /></div>
        {title && <div className="px-5 pt-3 pb-1 font-bold text-[17px]">{title}</div>}
        <div className="px-5 pb-6 pt-2">{children}</div>
      </div>
    </div>
  );
}

export function Empty({ icon, title, body, action }: { icon: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center px-8 py-12">
      <div className="w-14 h-14 rounded-full bg-indigo-50 text-indigo-600 grid place-items-center mb-3">{icon}</div>
      <div className="font-bold text-ink-900">{title}</div>
      {body && <div className="text-sm text-ink-500 mt-1">{body}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
