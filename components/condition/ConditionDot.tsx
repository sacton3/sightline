import type { ConditionRating } from "@/lib/domain";
import { getCondition } from "@/lib/domain";

interface ConditionDotProps {
  rating: ConditionRating;
  size?: number;
}

export function ConditionDot({ rating, size = 11 }: ConditionDotProps) {
  const condition = getCondition(rating);
  return (
    <span
      className="inline-block rounded-full shrink-0"
      style={{ width: size, height: size, backgroundColor: condition.color }}
      aria-label={condition.label}
    />
  );
}
