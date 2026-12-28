import {
  isValidIdCard,
  isValidLandRegister,
  isValidNip,
  isValidNpwz,
  isValidNrb,
  isValidPassport,
  isValidPesel,
  isValidRegon,
  isValidVehiclePlate,
  isValidVin,
  parsePesel,
  toIsoDate,
} from 'ngx-signal-forms-pl/core';
import {
  invalidIdCard,
  invalidLandRegister,
  invalidNip,
  invalidNpwz,
  invalidNrb,
  invalidPassport,
  invalidPesel,
  invalidRegon,
  invalidVin,
  randomIdCard,
  randomLandRegister,
  randomNip,
  randomNpwz,
  randomNrb,
  randomPassport,
  randomPesel,
  randomRegon,
  randomVehiclePlate,
  randomVin,
  type SeedOptions,
} from 'ngx-signal-forms-pl/testing';

type Generator = (options?: SeedOptions) => string;
type Check = (value: string) => boolean;

const strictVin: Check = (value) => isValidVin(value, { checkDigit: true });
const knownCourt: Check = (value) => isValidLandRegister(value, { knownCourtsOnly: true });

const VALID: [string, Generator, Check][] = [
  ['randomPesel', randomPesel, isValidPesel],
  ['randomNip', randomNip, isValidNip],
  ['randomRegon(9)', (o) => randomRegon(9, o), (v) => isValidRegon(v, { length: 9 })],
  ['randomRegon(14)', (o) => randomRegon(14, o), (v) => isValidRegon(v, { length: 14 })],
  ['randomNrb', randomNrb, isValidNrb],
  ['randomIdCard', randomIdCard, isValidIdCard],
  ['randomPassport', randomPassport, isValidPassport],
  ['randomNpwz', randomNpwz, isValidNpwz],
  ['randomLandRegister', randomLandRegister, knownCourt],
  ['randomVehiclePlate', randomVehiclePlate, isValidVehiclePlate],
  ['randomVin', randomVin, strictVin],
];

const INVALID: [string, Generator, Check, RegExp][] = [
  ['invalidPesel', invalidPesel, isValidPesel, /^\d{11}$/],
  ['invalidNip', invalidNip, isValidNip, /^\d{10}$/],
  ['invalidRegon(9)', (o) => invalidRegon(9, o), isValidRegon, /^\d{9}$/],
  ['invalidRegon(14)', (o) => invalidRegon(14, o), isValidRegon, /^\d{14}$/],
  ['invalidNrb', invalidNrb, isValidNrb, /^\d{26}$/],
  ['invalidIdCard', invalidIdCard, isValidIdCard, /^[A-Z]{3}\d{6}$/],
  ['invalidPassport', invalidPassport, isValidPassport, /^[A-Z]{2}\d{7}$/],
  ['invalidNpwz', invalidNpwz, isValidNpwz, /^[1-9]\d{6}$/],
  ['invalidLandRegister', invalidLandRegister, isValidLandRegister, /^\w{4}\/\d{8}\/\d$/],
  ['invalidVin', invalidVin, strictVin, /^[A-HJ-NPR-Z\d]{17}$/],
];

const SEEDS = Array.from({ length: 1000 }, (_, seed) => seed);

describe('generators', () => {
  it.each(VALID)('%s: 1000 generated numbers are valid', (_, generate, isValid) => {
    expect(SEEDS.map((seed) => generate({ seed })).filter((v) => !isValid(v))).toEqual([]);
  });

  it.each(INVALID)('%s: 1000 numbers are rejected', (_, generate, isValid, format) => {
    const values = SEEDS.map((seed) => generate({ seed }));
    expect(values.filter((v) => isValid(v) || !format.test(v))).toEqual([]);
  });

  it.each([...VALID, ...INVALID])('%s is deterministic with a seed', (...[, generate]) => {
    expect(generate({ seed: 7 })).toBe(generate({ seed: 7 }));
    expect(new Set(SEEDS.slice(0, 20).map((seed) => generate({ seed }))).size).toBeGreaterThan(10);
  });

  it.each([...VALID, ...INVALID])('%s works without options', (...[, generate]) => {
    expect(generate()).toMatch(/^[\dA-Z/]+$/);
  });

  it('uses the REGON length of 9 by default', () => {
    expect(randomRegon()).toHaveLength(9);
    expect(invalidRegon()).toHaveLength(9);
  });
});

describe('randomPesel', () => {
  it.each(['1800-01-01', '1899-12-31', '1944-05-14', '2004-02-29', '2100-02-28', '2299-12-31'])(
    'encodes the birth date %s and sex',
    (birthDate) => {
      for (const sex of ['male', 'female'] as const) {
        const parsed = parsePesel(randomPesel({ birthDate, sex, seed: 1 }))!;
        expect(toIsoDate(parsed.birthDate)).toBe(birthDate);
        expect(parsed.sex).toBe(sex);
      }
    },
  );

  it('accepts a local Date', () => {
    expect(randomPesel({ birthDate: new Date(1990, 4, 12) })).toMatch(/^900512/);
  });

  it.each(['1799-12-31', '2300-01-01', '2023-02-29', '12.05.1990', new Date(NaN)])(
    'rejects the birth date %s',
    (birthDate) => expect(() => randomPesel({ birthDate })).toThrow(RangeError),
  );
});

describe('randomNrb', () => {
  it('starts with the given bank', () => {
    expect(randomNrb({ bank: '1020', seed: 1 }).slice(2, 6)).toBe('1020');
  });

  it.each(['', '12345678', 'PKO'])('rejects the bank "%s"', (bank) => {
    expect(() => randomNrb({ bank })).toThrow(RangeError);
  });
});
