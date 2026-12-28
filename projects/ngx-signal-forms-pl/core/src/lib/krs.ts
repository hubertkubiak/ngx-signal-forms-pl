import { isAllZeros } from './internal';

/**
 * Checks the format of a KRS number (National Court Register): 10 digits, leading zeros included.
 * KRS has **no check digit**, so a typo cannot be detected.
 *
 * @example
 * isValidKrs('0000123456'); // true
 */
export function isValidKrs(value: string | null | undefined): boolean {
  const krs = (value ?? '').trim();
  return /^\d{10}$/.test(krs) && !isAllZeros(krs);
}
