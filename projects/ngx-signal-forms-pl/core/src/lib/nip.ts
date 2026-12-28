import { compact, weightedSum } from './internal';

export interface NipOptions {
  /** Accept the EU VAT prefix, as in `PL1234563218`. Default: `false`. */
  allowPrefix?: boolean;
}

/** Weights from the NIP algorithm; the remainder modulo 11 is the check digit, 10 is never valid. */
const WEIGHTS = [6, 5, 7, 2, 3, 4, 5, 6, 7];

/** Pattern of the `TNrNIP` type in the XML schemas published by the Ministry of Finance. */
const PATTERN = /^[1-9](?:\d[1-9]|[1-9]\d)\d{7}$/;

/**
 * Checks a NIP (tax identification number): 10 digits and the check digit.
 * Spaces and hyphens are ignored.
 *
 * @example
 * isValidNip('123-456-32-18'); // true
 * isValidNip('PL1234563218'); // false
 * isValidNip('PL1234563218', { allowPrefix: true }); // true
 */
export function isValidNip(value: string | null | undefined, options: NipOptions = {}): boolean {
  const nip = options.allowPrefix ? normalizeNip(value) : compact(value);
  return PATTERN.test(nip) && weightedSum(nip, WEIGHTS) % 11 === Number(nip[9]);
}

/**
 * Removes separators and the `PL` prefix. Does not validate the number.
 *
 * @example
 * normalizeNip('PL 123-456-32-18'); // '1234563218'
 */
export function normalizeNip(value: string | null | undefined): string {
  return compact(value).replace(/^PL/i, '');
}

/**
 * Formats a NIP for display. A value without exactly 10 digits is returned unchanged.
 *
 * @example
 * formatNip('1234563218'); // '123-456-32-18'
 * formatNip('1234563218', 'spaces'); // '123 456 32 18'
 */
export function formatNip(value: string, style: 'dashes' | 'spaces' = 'dashes'): string {
  const match = /^(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(normalizeNip(value));
  return match ? match.slice(1).join(style === 'dashes' ? '-' : ' ') : value;
}
