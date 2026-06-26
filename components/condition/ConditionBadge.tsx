import type { ConditionRating } from "@/lib/domain";
import { getCondition } from "@/lib/domain";
import { ConditionDot } from "./ConditionDot";

interface ConditionBadgeProps {
  rating: ConditionRating;
  showAction?: boolean;
}

export function ConditionBadge({ rating, showAction = false }: ConditionBadgeProps) {
  const condition = getCondition(rating);
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-pill text-xs font-semibold"
      style={{ backgroundColor: condition.tint, color: condition.color }}
    >
      <ConditionDot rating={rating} size={8} />
      {condition.label}
      {showAction && (
        <span className="opacity-70 font-normal">· {condition.action}</span>
      )}
    </span>
  );
}
