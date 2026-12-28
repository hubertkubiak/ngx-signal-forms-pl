import { compact } from './internal';

export interface VinOptions {
  /**
   * Also verify the check digit in 9th position. It is mandatory only in North America;
   * European manufacturers put any character there, so a correct European VIN would often
   * be rejected. Default: `false`.
   */
  checkDigit?: boolean;
}

/** Source: 49 CFR § 565.15, tables III-V (USA). Letters I, O and Q are never used. */
const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const LETTER_VALUES = '12345678123457923456789';
const WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Checks the **format** of a VIN: 17 letters and digits without I, O and Q.
 * Spaces, hyphens and letter case are ignored.
 *
 * @example
 * isValidVin('1M8GDM9AXKP042788'); // true
 * isValidVin('1M8GDM9A0KP042788', { checkDigit: true }); // false
 */
export function isValidVin(value: string | null | undefined, options: VinOptions = {}): boolean {
  const vin = normalizeVin(value);
  return /^[A-HJ-NPR-Z\d]{17}$/.test(vin) && (!options.checkDigit || vin[8] === checkDigit(vin));
}

/**
 * Upper-cases a VIN and removes spaces and hyphens. Does not validate it.
 *
 * @example
 * normalizeVin('1m8g dm9a xkp0 42788'); // '1M8GDM9AXKP042788'
 */
export function normalizeVin(value: string | null | undefined): string {
  return compact(value).toUpperCase();
}

function checkDigit(vin: string): string {
  const sum = WEIGHTS.reduce((total, weight, i) => {
    const letter = LETTERS.indexOf(vin[i]);
    return total + weight * Number(letter < 0 ? vin[i] : LETTER_VALUES[letter]);
  }, 0);
  return 'X0123456789'[((sum % 11) + 1) % 11];
}
