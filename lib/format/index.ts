/** Format a dollar amount for display — always mono in the UI */
export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents);
}

/** Format a date string (YYYY-MM-DD or ISO) for display */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/** Format a short date for list views */
export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Generate a canonical item code from room abbreviation, item abbreviation, and sequence.
 * e.g. ("KIT", "CT", 1) → "KIT-CT-01"
 */
export function generateItemCode(
  roomAbbrev: string,
  itemAbbrev: string,
  seq: number
): string {
  const padded = String(seq).padStart(2, "0");
  return `${roomAbbrev.toUpperCase()}-${itemAbbrev.toUpperCase()}-${padded}`;
}

/** Truncate a string to N chars with ellipsis */
export function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 1) + "…";
}
