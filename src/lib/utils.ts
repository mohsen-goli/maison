export function formatPrice(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

/**
 * Computes shortest signed circular delta from activeIndex to targetIndex
 * across a ring of size `total` (e.g. 10 cards).
 */
export function shortestCircularOffset(
  index: number,
  activeFloat: number,
  total: number
): number {
  let diff = index - activeFloat;
  while (diff > total / 2) diff -= total;
  while (diff < -total / 2) diff += total;
  return diff;
}
