import { weightedSum } from './internal';

export type Sex = 'male' | 'female';

/** Data encoded in a PESEL number. */
export interface PeselInfo {
  /** Date of birth at midnight UTC, the same value `<input type="date">` uses. */
  birthDate: Date;
  sex: Sex;
  /** Age in full years on the reference date. Negative for a birth date in the future. */
  age: number;
}

export interface ParsePeselOptions {
  /** Date on which the age is calculated. Defaults to now. */
  today?: Date;
}

/**
 * Source: https://www.gov.pl/web/gov/czym-jest-numer-pesel
 * Digits 1-10 are multiplied by the weights; the check digit completes the sum to a multiple of 10.
 */
const WEIGHTS = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3, 1];

/** The century is encoded by adding a multiple of 20 to the month. */
const CENTURIES = [1900, 2000, 2100, 2200, 1800];

/**
 * Checks a PESEL number: 11 digits, check digit and a real date of birth (years 1800-2299).
 *
 * @example
 * isValidPesel('44051401359'); // true
 * isValidPesel('44051401358'); // false
 */
export function isValidPesel(value: string | null | undefined): boolean {
  return parsePesel(value) !== null;
}

/**
 * Reads the date of birth, sex and age from a PESEL number. Returns `null` when it is invalid.
 *
 * @example
 * parsePesel('44051401359');
 * // { birthDate: 1944-05-14T00:00:00.000Z, sex: 'male', age: 82 }
 */
export function parsePesel(
  value: string | null | undefined,
  options: ParsePeselOptions = {},
): PeselInfo | null {
  const pesel = (value ?? '').trim();
  if (!/^\d{11}$/.test(pesel) || weightedSum(pesel, WEIGHTS) % 10 !== 0) {
    return null;
  }

  const encodedMonth = Number(pesel.slice(2, 4));
  const year = CENTURIES[Math.floor(encodedMonth / 20)] + Number(pesel.slice(0, 2));
  const month = (encodedMonth % 20) - 1;
  const day = Number(pesel.slice(4, 6));
  const birthDate = new Date(Date.UTC(year, month, day));
  // Date.UTC rolls impossible dates over (30 February -> 2 March), so compare the parts back.
  if (birthDate.getUTCMonth() !== month || birthDate.getUTCDate() !== day) {
    return null;
  }

  return {
    birthDate,
    sex: Number(pesel[9]) % 2 === 1 ? 'male' : 'female',
    age: ageOn(birthDate, options.today ?? new Date()),
  };
}

/**
 * Full years on the given local calendar day. Someone born on 29 February has a birthday on
 * 28 February in a common year (art. 112 of the Polish Civil Code).
 */
function ageOn(birthDate: Date, today: Date): number {
  const year = today.getFullYear();
  const month = birthDate.getUTCMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const day = Math.min(birthDate.getUTCDate(), daysInMonth);
  const hadBirthday =
    today.getMonth() > month || (today.getMonth() === month && today.getDate() >= day);
  return year - birthDate.getUTCFullYear() - (hadBirthday ? 0 : 1);
}
