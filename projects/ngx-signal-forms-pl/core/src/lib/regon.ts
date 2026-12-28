import { compact, isAllZeros, weightedSum } from './internal';

export interface RegonOptions {
  /** Accepted length: 9 digits (business), 14 digits (local unit) or both. Default: `'any'`. */
  length?: 9 | 14 | 'any';
}

/**
 * Source: Regulation of the Council of Ministers of 30 November 2015 on the REGON register.
 * The check digit is the remainder modulo 11, where 10 becomes 0.
 */
const WEIGHTS_9 = [8, 9, 2, 3, 4, 5, 6, 7];
const WEIGHTS_14 = [2, 4, 8, 5, 0, 9, 7, 3, 6, 1, 2, 4, 8];

/**
 * Checks a REGON (business registry number) with 9 or 14 digits. In a 14-digit number
 * the first 9 digits must be a valid REGON too.
 *
 * @example
 * isValidRegon('123456785'); // true
 * isValidRegon('12345678512347'); // true
 * isValidRegon('123456785', { length: 14 }); // false
 */
export function isValidRegon(
  value: string | null | undefined,
  options: RegonOptions = {},
): boolean {
  const { length = 'any' } = options;
  const regon = compact(value);
  if (!/^(?:\d{9}|\d{14})$/.test(regon) || isAllZeros(regon.slice(0, 9))) {
    return false;
  }
  if (length !== 'any' && regon.length !== length) {
    return false;
  }
  return (
    hasCheckDigit(regon, WEIGHTS_9) && (regon.length === 9 || hasCheckDigit(regon, WEIGHTS_14))
  );
}

function hasCheckDigit(digits: string, weights: readonly number[]): boolean {
  return (weightedSum(digits, weights) % 11) % 10 === Number(digits[weights.length]);
}
