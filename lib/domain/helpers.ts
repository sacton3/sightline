import type { InspectionItem } from "./inspection";
import type { Inspection } from "./inspection";
import { WEAR_AND_TEAR } from "./template";

/**
 * An item is finished iff:
 * - it has a condition rating, AND
 * - it has a selectedRepairId (wear-and-tear counts as finished; null does not)
 */
export function isItemFinished(item: InspectionItem): boolean {
  if (item.condition === null) return false;
  if (item.selectedRepairId === null) return false;
  return true;
}

/**
 * An item is "no charge" iff it was explicitly assigned the wear-and-tear option.
 * A null selectedRepairId means unfinished — never treat as no charge.
 */
export function isNoCharge(item: InspectionItem): boolean {
  return item.selectedRepairId === WEAR_AND_TEAR.id;
}

/**
 * Returns all unfinished items blocking an inspection from going official.
 */
export function getUnfinishedItems(inspection: Inspection): InspectionItem[] {
  return inspection.items.filter((item) => !isItemFinished(item));
}

/**
 * Returns true only when every captured item has both a condition and a repair selection.
 */
export function inspectionReadyForOfficial(inspection: Inspection): boolean {
  return getUnfinishedItems(inspection).length === 0;
}

/**
 * Returns the total chargeable cost across all finished items.
 * Only items with a frozen cost contribute; wear-and-tear items contribute 0.
 */
export function calculateInspectionTotal(inspection: Inspection): number {
  return inspection.items.reduce((sum, item) => {
    if (item.costFrozen === null) return sum;
    return sum + item.costFrozen;
  }, 0);
}
