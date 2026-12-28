import { compact } from './internal';

export interface PhonePlOptions {
  /** Accept only mobile numbers. Default: `false`. */
  mobileOnly?: boolean;
}

/** Two-digit prefixes assigned to mobile networks in the Polish numbering plan (UKE). */
const MOBILE = /^(?:45|50|51|53|57|60|66|69|72|73|78|79|88)/;

/**
 * Checks a Polish phone number: 9 digits, optionally after `+48` or `0048`.
 * Spaces and hyphens are ignored.
 *
 * @example
 * isValidPhonePl('+48 501 234 567'); // true
 * isValidPhonePl('22 123 45 67', { mobileOnly: true }); // false
 */
export function isValidPhonePl(
  value: string | null | undefined,
  options: PhonePlOptions = {},
): boolean {
  const number = compact(value).replace(/^(?:\+|00)48/, '');
  return /^[1-9]\d{8}$/.test(number) && (!options.mobileOnly || MOBILE.test(number));
}
