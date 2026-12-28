/** Removes whitespace and hyphens, the separators people type in identifiers. */
export function compact(value: string | null | undefined): string {
  return (value ?? '').replace(/[\s-]/g, '');
}

/** Sum of digits multiplied by the weights at the same positions. */
export function weightedSum(digits: string, weights: readonly number[]): number {
  return weights.reduce((sum, weight, i) => sum + Number(digits[i]) * weight, 0);
}

export function isAllZeros(digits: string): boolean {
  return /^0+$/.test(digits);
}
