"use client";

import type { ConditionRating } from "@/lib/domain";
import { CANONICAL_CONDITIONS } from "@/lib/domain";

interface ConditionSelectorProps {
  value: ConditionRating | null;
  onChange: (rating: ConditionRating | null) => void;
  disabled?: boolean;
}

export function ConditionSelector({ value, onChange, disabled = false }: ConditionSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {CANONICAL_CONDITIONS.map((cond) => {
        const selected = value === cond.id;
        return (
          <button
            key={cond.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(selected ? null : (cond.id as ConditionRating))}
            className={[
              "flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-card border-2 transition-all duration-150",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              selected
                ? "border-transparent text-white"
                : "border-border-subtle bg-white hover:border-current",
            ].join(" ")}
            style={
              selected
                ? {
                    backgroundColor: cond.color,
                    boxShadow: `0 8px 18px -8px ${cond.color}`,
                  }
                : { color: cond.color }
            }
          >
            {/* 11px dot */}
            <span
              className="inline-block rounded-full shrink-0"
              style={{
                width: 11,
                height: 11,
                backgroundColor: selected ? "rgba(255,255,255,0.85)" : cond.color,
              }}
            />
            <span className="text-[13px] font-bold">{cond.label}</span>
          </button>
        );
      })}
    </div>
  );
}
