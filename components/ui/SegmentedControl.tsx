"use client";

interface SegmentOption {
  id: string;
  label: string;
}

interface SegmentedControlProps {
  options: SegmentOption[];
  value: string;
  onChange: (id: string) => void;
}

export function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  return (
    <div className="flex rounded-card border border-border overflow-hidden">
      {options.map((opt, i) => {
        const selected = value === opt.id;
        return (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={[
              "flex-1 px-4 py-2 text-sm font-medium transition-colors duration-150",
              selected
                ? "bg-indigo-50 text-indigo-700 border-2 border-indigo-600"
                : "bg-white text-ink-700 border-l border-border hover:bg-surface",
              i === 0 ? "border-l-0" : "",
            ].join(" ")}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
