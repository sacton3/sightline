interface ProgressBarProps {
  segments: Array<{
    value: number; // 0–100 fraction (not percent)
    color: string;
    label?: string;
  }>;
  height?: number;
}

export function ProgressBar({ segments, height = 8 }: ProgressBarProps) {
  return (
    <div
      className="flex w-full overflow-hidden rounded-pill bg-ink-100"
      style={{ height }}
    >
      {segments.map((seg, i) => (
        <div
          key={i}
          style={{
            width: `${seg.value * 100}%`,
            backgroundColor: seg.color,
            minWidth: seg.value > 0 ? 4 : 0,
          }}
          title={seg.label}
        />
      ))}
    </div>
  );
}
