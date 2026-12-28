import { isKnownCourtCode } from './land-register-courts';

export interface LandRegisterOptions {
  /** Accept only codes of existing (or former) land register departments. Default: `false`. */
  knownCourtsOnly?: boolean;
}

/** Parts of a land register number. */
export interface LandRegisterInfo {
  /** Code of the court department, e.g. `WA1M`. */
  courtCode: string;
  /** 8 digits with leading zeros. */
  number: string;
  checkDigit: string;
}

/**
 * A character's value is its index: 0-9, X=10, A=11 … Z=33. Q and V are not used.
 * Weights 1, 3, 7 repeat over the 12 characters; the sum modulo 10 is the check digit.
 *
 * The regulation (Dz.U. 2026 poz. 1512) requires the check digit but does not publish the
 * algorithm. It is described at https://romek.info/ut/ksiega-wieczysta.html
 */
const ALPHABET = '0123456789XABCDEFGHIJKLMNOPRSTUWYZ';
const WEIGHTS = [1, 3, 7];

/**
 * Checks a land register number (numer księgi wieczystej): court code, 8 digits and check digit.
 *
 * @example
 * isValidLandRegister('KA1S/00012345/6'); // true
 * isValidLandRegister('KA1S/00012345/7'); // false
 */
export function isValidLandRegister(
  value: string | null | undefined,
  options: LandRegisterOptions = {},
): boolean {
  const parsed = parseLandRegister(value);
  return parsed !== null && (!options.knownCourtsOnly || isKnownCourtCode(parsed.courtCode));
}

/**
 * Splits a land register number into its parts. Returns `null` when it is invalid.
 *
 * @example
 * parseLandRegister('KA1S/00012345/6');
 * // { courtCode: 'KA1S', number: '00012345', checkDigit: '6' }
 */
export function parseLandRegister(value: string | null | undefined): LandRegisterInfo | null {
  const match = /^([A-PR-UWYZ]{2}\d[A-PR-UWYZ])\/(\d{8})\/(\d)$/.exec(
    (value ?? '').trim().toUpperCase(),
  );
  if (!match) {
    return null;
  }
  const [, courtCode, number, checkDigit] = match;
  const sum = [...(courtCode + number)].reduce(
    (total, char, i) => total + ALPHABET.indexOf(char) * WEIGHTS[i % 3],
    0,
  );
  return sum % 10 === Number(checkDigit) ? { courtCode, number, checkDigit } : null;
}
