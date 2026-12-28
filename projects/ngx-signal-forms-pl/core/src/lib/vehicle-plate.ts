import { compact } from './internal';

export interface VehiclePlateOptions {
  /** Accept individual (vanity) plates such as `W1 KOWAL`. Default: `true`. */
  allowIndividual?: boolean;
  /** Accept spaces and hyphens, as in `WA 12345`. Default: `true`. */
  allowSpaces?: boolean;
}

/**
 * Source: § 28 and § 31 and annex 13 of the regulation on vehicle registration,
 * Dz.U. 2024 poz. 1709, amended by Dz.U. 2025 poz. 939 and Dz.U. 2026 poz. 891.
 */

/** First letter: the voivodeship. H (services) and U (army) follow other regulations. */
const VOIVODESHIP = '[A-GJ-PR-TV-Z]';

/** In the layouts below 9 is a digit and A is a letter other than B, D, I, O, Q and Z. */
const LAYOUTS = {
  /** Voivodeship and a one-letter county code. */
  oneLetterCounty: [
    // cars
    '99999 9999A 999AA 9A999 9AA99',
    // motorcycles and mopeds
    '9999 999A 99A9 9A99 A999 99AA 9AA9 AA99',
    // historic vehicles
    '99A 999',
  ],
  /** Voivodeship and a two-letter county code. */
  twoLetterCounty: [
    // cars
    'A999 99AA 9A99 99A9 9AA9 AA99 99999 9999A 999AA',
    // motorcycles and mopeds
    'A99A A9AA',
    // historic vehicles
    '9A 99 A9',
  ],
  /** Reduced-size plates: voivodeship only. */
  reduced: ['999 99A 9A9 A99 9AA AA9 A9A'],
  /** Temporary plates: voivodeship and one digit. */
  temporary: ['9999 999A'],
  /** Diplomatic plates: voivodeship and six digits. */
  diplomatic: ['999999'],
};

const STANDARD = new RegExp(
  `^${VOIVODESHIP}(?:` +
    [
      `[A-Z]${anyOf(LAYOUTS.oneLetterCounty)}`,
      `[A-Z]{2}${anyOf(LAYOUTS.twoLetterCounty)}`,
      anyOf(LAYOUTS.reduced),
      `\\d${anyOf(LAYOUTS.temporary)}`,
      anyOf(LAYOUTS.diplomatic),
    ].join('|') +
    ')$',
);

/** Voivodeship, one digit and 3-5 letters, of which the last two may be digits. */
const INDIVIDUAL = new RegExp(`^${VOIVODESHIP}\\d[A-Z]{1,3}[A-Z\\d]{2}$`);

/**
 * Checks the **format** of a Polish vehicle registration number: standard, motorcycle, moped,
 * historic, reduced-size, temporary, diplomatic and individual plates. Letter case is ignored.
 *
 * The county code is not checked against the official list, because new codes are added every
 * few months. Army (`U…`) and services (`H…`) plates are not supported.
 *
 * @example
 * isValidVehiclePlate('WA 12345'); // true
 * isValidVehiclePlate('W1 KOWAL', { allowIndividual: false }); // false
 */
export function isValidVehiclePlate(
  value: string | null | undefined,
  options: VehiclePlateOptions = {},
): boolean {
  const { allowIndividual = true, allowSpaces = true } = options;
  const plate = allowSpaces ? normalizeVehiclePlate(value) : (value ?? '').toUpperCase();
  return STANDARD.test(plate) || (allowIndividual && INDIVIDUAL.test(plate));
}

/**
 * Upper-cases a registration number and removes spaces and hyphens. Does not validate it.
 *
 * @example
 * normalizeVehiclePlate(' wa 12345 '); // 'WA12345'
 */
export function normalizeVehiclePlate(value: string | null | undefined): string {
  return compact(value).toUpperCase();
}

/** Regular expression for a list of layouts. A group of digits is never all zeros. */
function anyOf(layouts: readonly string[]): string {
  const patterns = layouts
    .join(' ')
    .split(' ')
    .map((layout) =>
      layout
        .replace(/9+/g, (digits) => `(?!0{${digits.length}})\\d{${digits.length}}`)
        .replace(/A/g, '[ACE-HJ-NPR-Y]'),
    );
  return `(?:${patterns.join('|')})`;
}
