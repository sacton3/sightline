"use client";

interface RadioOption {
  id: string;
  label: string;
  sublabel?: string;
  meta?: string; // e.g. price, shown in mono
}

interface RadioListProps {
  options: RadioOption[];
  value: string | null;
  onChange: (id: string) => void;
  name: string;
}

export function RadioList({ options, value, onChange, name }: RadioListProps) {
  return (
    <div className="flex flex-col gap-2">
      {options.map((opt) => {
        const selected = value === opt.id;
        return (
          <label
            key={opt.id}
            className={[
              "flex items-center gap-3 p-3 rounded-card border-2 cursor-pointer transition-colors duration-150",
              selected
                ? "bg-indigo-50 border-indigo-600"
                : "bg-white border-[#d0d3da] hover:border-indigo-600/40",
            ].join(" ")}
          >
            <input
              type="radio"
              name={name}
              value={opt.id}
              checked={selected}
              onChange={() => onChange(opt.id)}
              className="sr-only"
            />
            {/* Custom radio ring */}
            <span
              className={[
                "w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors duration-150",
                selected ? "border-indigo-600" : "border-[#d0d3da]",
              ].join(" ")}
            >
              {selected && (
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
              )}
            </span>
            <span className="flex-1 min-w-0">
              <span
                className={[
                  "block text-sm font-medium",
                  selected ? "text-indigo-700" : "text-ink-900",
                ].join(" ")}
              >
                {opt.label}
              </span>
              {opt.sublabel && (
                <span className="block text-xs text-ink-500 mt-0.5">{opt.sublabel}</span>
              )}
            </span>
            {opt.meta && (
              <span
                className={[
                  "font-mono text-sm font-medium shrink-0",
                  selected ? "text-indigo-700" : "text-ink-700",
                ].join(" ")}
              >
                {opt.meta}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}
