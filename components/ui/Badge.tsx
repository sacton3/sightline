type BadgeVariant = "sent" | "in-review" | "submitted" | "draft" | "official" | "field-complete" | "in-progress" | "on-site" | "workflow";

interface BadgeProps {
  variant: BadgeVariant;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  "sent":           "bg-good-tint text-good",
  "official":       "bg-good-tint text-good",
  "in-review":      "bg-indigo-50 text-indigo-600",
  "submitted":      "bg-fair-tint text-fair",
  "field-complete": "bg-fair-tint text-fair",
  "draft":          "bg-ink-100 text-ink-500",
  "in-progress":    "bg-ink-100 text-ink-500",
  "on-site":        "bg-indigo-50 text-indigo-700",
  "workflow":       "bg-ink-100 text-ink-700",
};

const variantLabels: Record<BadgeVariant, string> = {
  "sent":           "Report Sent",
  "official":       "Official",
  "in-review":      "In Review",
  "submitted":      "Submitted",
  "field-complete": "Field Complete",
  "draft":          "Draft",
  "in-progress":    "In Progress",
  "on-site":        "On-Site",
  "workflow":       "Workflow",
};

export function Badge({ variant, className = "" }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center px-2 py-0.5 rounded-pill text-[11px] font-bold tracking-wide uppercase",
        variantStyles[variant],
        className,
      ].join(" ")}
    >
      {variantLabels[variant]}
    </span>
  );
}
