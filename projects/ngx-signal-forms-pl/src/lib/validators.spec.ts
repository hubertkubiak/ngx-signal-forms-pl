import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  applyEach,
  form,
  required,
  type SchemaPath,
  type SchemaPathRules,
} from '@angular/forms/signals';
import {
  hasPolishError,
  iban,
  idCard,
  krs,
  landRegister,
  nip,
  npwz,
  nrb,
  passport,
  pesel,
  phonePl,
  PL_MESSAGES,
  PolishErrorKind,
  type PolishValidatorConfig,
  postalCode,
  regon,
  vehiclePlate,
  vin,
} from 'ngx-signal-forms-pl';
import { randomPesel } from 'ngx-signal-forms-pl/testing';

type Validator = (path: SchemaPath<string>, config?: PolishValidatorConfig<string>) => void;

function field(value: string, validator: (path: SchemaPath<string>) => void) {
  const model = signal(value);
  return TestBed.runInInjectionContext(() => form(model, validator));
}

const CASES: [Validator, PolishErrorKind, string, string][] = [
  [pesel, 'pl.pesel', '44051401359', '44051401358'],
  [nip, 'pl.nip', '123-456-32-18', '123-456-32-19'],
  [regon, 'pl.regon', '123456785', '123456784'],
  [nrb, 'pl.nrb', '61 1090 1014 0000 0712 1981 2874', '62 1090 1014 0000 0712 1981 2874'],
  [iban, 'pl.iban', 'DE89370400440532013000', 'DE88370400440532013000'],
  [postalCode, 'pl.postalCode', '00-950', '00950'],
  [idCard, 'pl.idCard', 'ABA300000', 'ABA400000'],
  [passport, 'pl.passport', 'ZS0000177', 'ZS1000177'],
  [krs, 'pl.krs', '0000123456', '123456'],
  [phonePl, 'pl.phone', '+48 501 234 567', '501 234'],
  [npwz, 'pl.npwz', '5425740', '5425741'],
  [landRegister, 'pl.landRegister', 'KA1S/00012345/6', 'KA1S/00012345/7'],
  [vehiclePlate, 'pl.vehiclePlate', 'WA 12345', 'WA 1234B'],
  [vin, 'pl.vin', 'WVWZZZ1JZXW000001', 'WVWZZZ1JZXW00000'],
];

describe.each(CASES)('%o', (validator, kind, valid, invalid) => {
  it('accepts a valid value and rejects an invalid one', () => {
    const f = field(valid, validator);
    expect(f().valid()).toBe(true);

    f().value.set(invalid);
    expect(f().valid()).toBe(false);
    expect(f().errors()).toMatchObject([{ kind, message: PL_MESSAGES[kind] }]);
    // The validator must not change the model.
    expect(f().value()).toBe(invalid);
  });

  it('ignores an empty field', () => {
    expect(field('', validator)().valid()).toBe(true);
  });

  it('supports when, message and error', () => {
    expect(field(invalid, (p) => validator(p, { when: () => false }))().valid()).toBe(true);
    expect(field(invalid, (p) => validator(p, { when: () => true }))().valid()).toBe(false);

    const withText = field(invalid, (p) => validator(p, { message: 'Custom' }));
    expect(withText().errors()).toMatchObject([{ kind, message: 'Custom' }]);

    const withFunction = field(invalid, (p) =>
      validator(p, { message: ({ value }) => `Wrong: ${value()}` }),
    );
    expect(withFunction().errors()).toMatchObject([{ kind, message: `Wrong: ${invalid}` }]);

    const withError = field(invalid, (p) => validator(p, { error: { kind: 'mine' } }));
    expect(withError().errors()).toMatchObject([{ kind: 'mine' }]);

    const withErrorFunction = field(invalid, (p) =>
      validator(p, { error: ({ value }) => [{ kind: 'mine', message: value() }] }),
    );
    expect(withErrorFunction().errors()).toMatchObject([{ kind: 'mine', message: invalid }]);
  });
});

describe('validator options', () => {
  it('are passed to the core functions', () => {
    const valid = (value: string, validator: (path: SchemaPath<string>) => void) =>
      field(value, validator)().valid();

    expect(valid('PL1234563218', (p) => nip(p, { allowPrefix: true }))).toBe(true);
    expect(valid('123456785', (p) => regon(p, { length: 14 }))).toBe(false);
    expect(valid('DE89370400440532013000', (p) => iban(p, { countries: ['PL'] }))).toBe(false);
    expect(valid('00950', (p) => postalCode(p, { allowWithoutDash: true }))).toBe(true);
    expect(valid('221234567', (p) => phonePl(p, { mobileOnly: true }))).toBe(false);
    expect(valid('W1 KOWAL', (p) => vehiclePlate(p, { allowIndividual: false }))).toBe(false);
    expect(valid('WVWZZZ1JZXW000001', (p) => vin(p, { checkDigit: true }))).toBe(false);
  });

  it('pesel checks the age', () => {
    const birthYear = new Date().getFullYear() - 30;
    const value = randomPesel({ birthDate: `${birthYear}-01-01`, seed: 1 });

    expect(field(value, (p) => pesel(p, { minAge: 18, maxAge: 65 }))().valid()).toBe(true);
    expect(field(value, (p) => pesel(p, { minAge: 31 }))().errors()).toMatchObject([
      { kind: 'pl.pesel.minAge', minAge: 31, message: 'Minimalny wiek to 31' },
    ]);
    expect(field(value, (p) => pesel(p, { maxAge: 29 }))().errors()).toMatchObject([
      { kind: 'pl.pesel.maxAge', maxAge: 29, message: 'Maksymalny wiek to 29' },
    ]);
  });
});

describe('in larger forms', () => {
  it('works on nested fields and array items, together with required()', () => {
    const model = signal({ company: { nip: '' }, accounts: ['bad', ''] });
    const f = TestBed.runInInjectionContext(() =>
      form(model, (p) => {
        required(p.company.nip);
        nip(p.company.nip);
        applyEach(p.accounts, (account) => nrb(account));
      }),
    );

    expect(f.company.nip().errors()).toMatchObject([{ kind: 'required' }]);
    expect(f.accounts[0]().errors()).toMatchObject([{ kind: 'pl.nrb' }]);
    expect(f.accounts[1]().valid()).toBe(true);
  });

  it('when can depend on another field', () => {
    const model = signal({ isCompany: false, nip: 'bad' });
    const f = TestBed.runInInjectionContext(() =>
      form(model, (p) => nip(p.nip, { when: ({ valueOf }) => valueOf(p.isCompany) })),
    );
    expect(f().valid()).toBe(true);
    f.isCompany().value.set(true);
    expect(f().valid()).toBe(false);
  });
});

describe('hasPolishError', () => {
  it('finds an error by kind', () => {
    const f = field('bad', (p) => pesel(p));
    expect(hasPolishError(f, PolishErrorKind.Pesel)).toBe(true);
    expect(hasPolishError(f, PolishErrorKind.Nip)).toBe(false);
    expect(f().getError(PolishErrorKind.Pesel)).toBeDefined();
  });
});

describe('types', () => {
  it('accept only paths to string fields', () => {
    type StringPath = SchemaPath<string, SchemaPathRules.Supported>;
    expectTypeOf(pesel).parameter(0).toExtend<StringPath>();
    expectTypeOf<SchemaPath<number>>().not.toExtend<Parameters<typeof pesel>[0]>();
    expectTypeOf<SchemaPath<Date>>().not.toExtend<Parameters<typeof nip>[0]>();

    const model = signal({ age: 1, name: '' });
    TestBed.runInInjectionContext(() =>
      form(model, (p) => {
        nip(p.name);
        // @ts-expect-error a number field is not allowed
        nip(p.age);
      }),
    );
  });
});
