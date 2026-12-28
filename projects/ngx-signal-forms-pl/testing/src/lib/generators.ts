import { type Sex, toIsoDate } from 'ngx-signal-forms-pl/core';
import { Random, type SeedOptions } from './random';

// Check digits are computed here independently of `/core` on purpose: the generators test
// the validators and the validators test the generators.

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export interface RandomPeselOptions extends SeedOptions {
  /** A `Date` or `YYYY-MM-DD`, years 1800-2299. Default: a random day in 1940-2007. */
  birthDate?: Date | string;
  sex?: Sex;
}

export interface RandomNrbOptions extends SeedOptions {
  /** First digits of the settlement number (up to 7), e.g. `'1020'`. Default: random. */
  bank?: string;
}

/**
 * Valid PESEL number. It may belong to a real person, so use it only as test data.
 *
 * @example
 * randomPesel({ birthDate: '1990-05-12', sex: 'female', seed: 1 });
 */
export function randomPesel(options: RandomPeselOptions = {}): string {
  const random = new Random(options.seed);
  const [year, month, day] = birthDateParts(options.birthDate, random);
  const century = Math.floor(year / 100);
  const monthOffset = century === 18 ? 80 : (century - 19) * 20;
  const sexDigit = random.pick(
    options.sex === 'male' ? '13579' : options.sex === 'female' ? '02468' : '0123456789',
  );
  const digits =
    pad(year % 100, 2) + pad(month + monthOffset, 2) + pad(day, 2) + random.digits(3) + sexDigit;
  return digits + ((10 - (weighted(digits, [1, 3, 7, 9]) % 10)) % 10);
}

/** PESEL with a correct format and date but a wrong check digit. */
export function invalidPesel(options: RandomPeselOptions = {}): string {
  return breakDigit(randomPesel(options), 10, options);
}

/** Valid NIP, 10 digits without separators. */
export function randomNip(options: SeedOptions = {}): string {
  const random = new Random(options.seed);
  for (;;) {
    // Tax office prefixes start with 1-9 and never end with 00.
    const digits = random.int(1, 9) + pad(random.int(1, 99), 2) + random.digits(6);
    const check = weighted(digits, [6, 5, 7, 2, 3, 4, 5, 6, 7]) % 11;
    if (check < 10) {
      return digits + check;
    }
  }
}

/** NIP with a correct format but a wrong check digit. */
export function invalidNip(options: SeedOptions = {}): string {
  return breakDigit(randomNip(options), 9, options);
}

/** Valid REGON with 9 or 14 digits. */
export function randomRegon(length: 9 | 14 = 9, options: SeedOptions = {}): string {
  const random = new Random(options.seed);
  const base = random.int(1, 9) + random.digits(7);
  const regon = base + ((weighted(base, [8, 9, 2, 3, 4, 5, 6, 7]) % 11) % 10);
  if (length === 9) {
    return regon;
  }
  const unit = regon + random.digits(4);
  return unit + ((weighted(unit, [2, 4, 8, 5, 0, 9, 7, 3, 6, 1, 2, 4, 8]) % 11) % 10);
}

/** REGON with a correct format but a wrong last check digit. */
export function invalidRegon(length: 9 | 14 = 9, options: SeedOptions = {}): string {
  return breakDigit(randomRegon(length, options), length - 1, options);
}

/**
 * Valid Polish account number (NRB), 26 digits without spaces. Test data only: never send
 * money to it.
 *
 * @example
 * randomNrb({ bank: '1020' });
 */
export function randomNrb(options: RandomNrbOptions = {}): string {
  const bank = options.bank ?? '1';
  if (!/^\d{1,7}$/.test(bank)) {
    throw new RangeError('randomNrb: "bank" must have 1 to 7 digits.');
  }
  const random = new Random(options.seed);
  const branch = bank + random.digits(7 - bank.length);
  const branchCheck = (10 - (weighted(branch, [3, 9, 7, 1]) % 10)) % 10;
  const account = branch + branchCheck + random.digits(16);
  return pad(98 - Number(BigInt(`${account}252100`) % 97n), 2) + account;
}

/** NRB with a correct format but wrong check digits. */
export function invalidNrb(options: RandomNrbOptions = {}): string {
  const nrb = randomNrb(options);
  // Check digits are always 02-98, so a shift within that range is certainly wrong.
  const shift = new Random(options.seed).int(1, 96);
  return pad(((Number(nrb.slice(0, 2)) - 2 + shift) % 97) + 2, 2) + nrb.slice(2);
}

/** Valid identity card number, e.g. `ABA300000`. */
export function randomIdCard(options: SeedOptions = {}): string {
  const random = new Random(options.seed);
  const series = random.chars(LETTERS, 3);
  const number = random.digits(5);
  return series + (weighted(series + number, [7, 3, 1]) % 10) + number;
}

/** Identity card number with a correct format but a wrong check digit. */
export function invalidIdCard(options: SeedOptions = {}): string {
  return breakDigit(randomIdCard(options), 3, options);
}

/** Valid passport number: 2 letters and 7 digits. */
export function randomPassport(options: SeedOptions = {}): string {
  const random = new Random(options.seed);
  const series = random.chars(LETTERS, 2);
  const number = random.digits(6);
  const sum = weighted(series, [7, 3]) + weighted(number, [1, 7, 3]);
  return series + (sum % 10) + number;
}

/** Passport number with a correct format but a wrong check digit. */
export function invalidPassport(options: SeedOptions = {}): string {
  return breakDigit(randomPassport(options), 2, options);
}

/** Valid doctor's licence number (NPWZ). */
export function randomNpwz(options: SeedOptions = {}): string {
  const random = new Random(options.seed);
  for (;;) {
    const digits = random.digits(6);
    const check = weighted(digits, [1, 2, 3, 4, 5, 6]) % 11;
    if (check > 0 && check < 10) {
      return check + digits;
    }
  }
}

/** NPWZ with a correct format but a wrong check digit. */
export function invalidNpwz(options: SeedOptions = {}): string {
  const npwz = randomNpwz(options);
  return new Random(options.seed).otherDigit(npwz[0], 1) + npwz.slice(1);
}

/** Valid land register number of an existing court, e.g. `KA1S/00012345/6`. */
export function randomLandRegister(options: SeedOptions = {}): string {
  const random = new Random(options.seed);
  const court = random.pick(['GD1G', 'KA1K', 'KR1P', 'LD1M', 'PO1P', 'WA1M', 'WR1K']);
  const number = pad(random.int(1, 999_999), 8);
  const value = (char: string) => '0123456789XABCDEFGHIJKLMNOPRSTUWYZ'.indexOf(char);
  const sum = [...(court + number)].reduce((acc, c, i) => acc + value(c) * [1, 3, 7][i % 3], 0);
  return `${court}/${number}/${sum % 10}`;
}

/** Land register number with a correct format but a wrong check digit. */
export function invalidLandRegister(options: SeedOptions = {}): string {
  return breakDigit(randomLandRegister(options), 14, options);
}

/** Registration number of a car, e.g. `WX12345` or `KWIA123`. */
export function randomVehiclePlate(options: SeedOptions = {}): string {
  const random = new Random(options.seed);
  return random.int(0, 1)
    ? random.pick(['DW', 'GD', 'KR', 'PO', 'SK', 'WX']) + pad(random.int(1, 99_999), 5)
    : random.pick(['DWR', 'GKA', 'KWI', 'PSR', 'SBE', 'WPI']) +
        random.pick('ACEFGHJKLMNPRSTUVWXY') +
        pad(random.int(1, 999), 3);
}

/** Valid VIN with a correct check digit in 9th position. */
export function randomVin(options: SeedOptions = {}): string {
  const random = new Random(options.seed);
  const chars = random.chars('ABCDEFGHJKLMNPRSTUVWXYZ0123456789', 17);
  return withVinCheckDigit(chars, 0);
}

/**
 * VIN with a correct format but a wrong check digit. It fails only with
 * `isValidVin(vin, { checkDigit: true })`.
 */
export function invalidVin(options: SeedOptions = {}): string {
  return withVinCheckDigit(randomVin(options), new Random(options.seed).int(1, 10));
}

function withVinCheckDigit(vin: string, shift: number): string {
  // The letter values repeat 1-9 along the alphabet; S starts again from 2.
  const value = (char: string) =>
    /\d/.test(char)
      ? Number(char)
      : char >= 'S'
        ? char.charCodeAt(0) - 81
        : ((char.charCodeAt(0) - 65) % 9) + 1;
  const weights = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((acc, weight, i) => acc + weight * value(vin[i]), shift);
  return vin.slice(0, 8) + '0123456789X'[sum % 11] + vin.slice(9);
}

function birthDateParts(birthDate: Date | string | undefined, random: Random): number[] {
  if (birthDate === undefined) {
    return [random.int(1940, 2007), random.int(1, 12), random.int(1, 28)];
  }
  const iso = typeof birthDate === 'string' ? birthDate : toIsoDate(birthDate);
  const date = new Date(`${iso}T00:00:00Z`);
  // An invalid Date has NaN parts, which fail the comparison too.
  if (!/^(?:18|19|2[0-2])\d\d-\d\d-\d\d$/.test(iso) || date.getUTCDate() !== Number(iso.slice(8))) {
    throw new RangeError('randomPesel: "birthDate" must be a real date in years 1800-2299.');
  }
  return iso.split('-').map(Number);
}

/** Sum of characters (A=10 … Z=35) multiplied by weights that repeat when they run out. */
function weighted(chars: string, weights: readonly number[]): number {
  return [...chars].reduce(
    (sum, char, i) => sum + parseInt(char, 36) * weights[i % weights.length],
    0,
  );
}

function breakDigit(value: string, index: number, { seed }: SeedOptions): string {
  const digit = new Random(seed).otherDigit(value[index]);
  return value.slice(0, index) + digit + value.slice(index + 1);
}

function pad(value: number, length: number): string {
  return String(value).padStart(length, '0');
}
