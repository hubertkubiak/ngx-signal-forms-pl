import { compact } from './internal';

/**
 * IBAN length by country.
 * Source: SWIFT IBAN Registry, release 101 (https://www.swift.com/node/11971).
 */
const IBAN_LENGTHS = {
  AD: 24,
  AE: 23,
  AL: 28,
  AT: 20,
  AZ: 28,
  BA: 20,
  BE: 16,
  BG: 22,
  BH: 22,
  BI: 27,
  BR: 29,
  BY: 28,
  CH: 21,
  CR: 22,
  CY: 28,
  CZ: 24,
  DE: 22,
  DJ: 27,
  DK: 18,
  DO: 28,
  EE: 20,
  EG: 29,
  ES: 24,
  FI: 18,
  FK: 18,
  FO: 18,
  FR: 27,
  GB: 22,
  GE: 22,
  GI: 23,
  GL: 18,
  GR: 27,
  GT: 28,
  HN: 28,
  HR: 21,
  HU: 28,
  IE: 22,
  IL: 23,
  IQ: 23,
  IS: 26,
  IT: 27,
  JO: 30,
  KW: 30,
  KZ: 20,
  LB: 28,
  LC: 32,
  LI: 21,
  LT: 20,
  LU: 20,
  LV: 21,
  LY: 25,
  MC: 27,
  MD: 24,
  ME: 22,
  MK: 19,
  MN: 20,
  MR: 27,
  MT: 31,
  MU: 30,
  NI: 28,
  NL: 18,
  NO: 15,
  OM: 23,
  PK: 24,
  PL: 28,
  PS: 29,
  PT: 25,
  QA: 29,
  RO: 24,
  RS: 22,
  RU: 33,
  SA: 24,
  SC: 31,
  SD: 18,
  SE: 24,
  SI: 19,
  SK: 24,
  SM: 27,
  SO: 23,
  ST: 25,
  SV: 28,
  TL: 23,
  TN: 24,
  TR: 26,
  UA: 29,
  VA: 22,
  VG: 24,
  XK: 20,
  YE: 30,
} as const;

/** ISO 3166 code of a country that uses IBAN (`XK` is Kosovo). */
export type IbanCountry = keyof typeof IBAN_LENGTHS;

export interface IbanOptions {
  /** Accept only IBANs from these countries. Default: every country in the SWIFT registry. */
  countries?: readonly IbanCountry[];
}

/**
 * Checks an IBAN: country, length for that country and the ISO 13616 checksum (mod 97).
 * Spaces and letter case are ignored.
 *
 * @example
 * isValidIban('PL61 1090 1014 0000 0712 1981 2874'); // true
 * isValidIban('DE89 3704 0044 0532 0130 00', { countries: ['PL'] }); // false
 */
export function isValidIban(value: string | null | undefined, options: IbanOptions = {}): boolean {
  const iban = compact(value).toUpperCase();
  const country = iban.slice(0, 2);
  if (!/^[A-Z]{2}\d{2}[A-Z\d]+$/.test(iban) || !isIbanCountry(country)) {
    return false;
  }
  if (options.countries && !options.countries.includes(country)) {
    return false;
  }
  return iban.length === IBAN_LENGTHS[country] && mod97(iban) === 1;
}

/**
 * Checks a Polish bank account number (NRB): 26 digits and the mod 97 checksum. Spaces are
 * ignored. For a number with the `PL` prefix use {@link isValidIban}.
 *
 * @example
 * isValidNrb('61 1090 1014 0000 0712 1981 2874'); // true
 */
export function isValidNrb(value: string | null | undefined): boolean {
  const nrb = compact(value);
  return /^\d{26}$/.test(nrb) && mod97(`PL${nrb}`) === 1;
}

/**
 * Formats an NRB in the usual groups. A value without exactly 26 digits is returned unchanged.
 *
 * @example
 * formatNrb('61109010140000071219812874'); // '61 1090 1014 0000 0712 1981 2874'
 */
export function formatNrb(value: string): string {
  const nrb = compact(value);
  return /^\d{26}$/.test(nrb) ? nrb.replace(/(?!^)(?=(?:\d{4})+$)/g, ' ') : value;
}

function isIbanCountry(country: string): country is IbanCountry {
  return Object.hasOwn(IBAN_LENGTHS, country);
}

/** ISO 13616 / ISO 7064 MOD 97-10: move the first 4 characters to the end, letters are A=10 … Z=35. */
function mod97(iban: string): number {
  let remainder = 0;
  for (const char of iban.slice(4) + iban.slice(0, 4)) {
    const code = parseInt(char, 36);
    remainder = (remainder * (code > 9 ? 100 : 10) + code) % 97;
  }
  return remainder;
}
