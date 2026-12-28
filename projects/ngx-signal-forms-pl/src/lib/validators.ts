import {
  type PathKind,
  type SchemaPath,
  type SchemaPathRules,
  validate,
} from '@angular/forms/signals';
import {
  type IbanOptions,
  isValidIban,
  isValidIdCard,
  isValidKrs,
  isValidLandRegister,
  isValidNip,
  isValidNpwz,
  isValidNrb,
  isValidPassport,
  isValidPhonePl,
  isValidPostalCode,
  isValidRegon,
  isValidVehiclePlate,
  isValidVin,
  type LandRegisterOptions,
  type NipOptions,
  parsePesel,
  type PhonePlOptions,
  type PostalCodeOptions,
  type RegonOptions,
  type VehiclePlateOptions,
  type VinOptions,
} from 'ngx-signal-forms-pl/core';
import { PolishErrorKind } from './messages';
import {
  injectPolishErrorFactory,
  isEmpty,
  type PolishErrorData,
  type PolishValidatorConfig,
} from './polish-error';

type StringPath<TPathKind extends PathKind> = SchemaPath<
  string,
  SchemaPathRules.Supported,
  TPathKind
>;

export interface PeselOptions {
  /** Minimum age in full years, calculated today from the birth date in the PESEL. */
  minAge?: number;
  /** Maximum age in full years. */
  maxAge?: number;
}

/**
 * Validates a PESEL number: check digit, date of birth and optionally the age.
 *
 * @example
 * form(model, (p) => {
 *   pesel(p.pesel, { minAge: 18 });
 * });
 */
export function pesel<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: PeselOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateValue(path, config, (value) => {
    const info = parsePesel(value);
    if (!info) {
      return { kind: PolishErrorKind.Pesel };
    }
    const { minAge, maxAge } = config ?? {};
    if (minAge !== undefined && info.age < minAge) {
      return { kind: PolishErrorKind.PeselMinAge, minAge };
    }
    if (maxAge !== undefined && info.age > maxAge) {
      return { kind: PolishErrorKind.PeselMaxAge, maxAge };
    }
    return undefined;
  });
}

/**
 * Validates a NIP (tax identification number). Spaces and hyphens are allowed.
 *
 * @example
 * nip(p.company.nip, { allowPrefix: true }); // also PL1234563218
 */
export function nip<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: NipOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Nip, isValidNip);
}

/**
 * Validates a REGON (business registry number) with 9 or 14 digits.
 *
 * @example
 * regon(p.company.regon, { length: 9 });
 */
export function regon<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: RegonOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Regon, isValidRegon);
}

/**
 * Validates a Polish bank account number (NRB, 26 digits). Spaces are allowed.
 *
 * @example
 * nrb(p.account);
 */
export function nrb<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Nrb, isValidNrb);
}

/**
 * Validates an IBAN from any country in the SWIFT registry, or only from the given ones.
 *
 * @example
 * iban(p.account, { countries: ['PL', 'DE'] });
 */
export function iban<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: IbanOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Iban, isValidIban);
}

/**
 * Validates the format of a postal code (`00-000`).
 *
 * @example
 * postalCode(p.address.zip, { allowWithoutDash: true }); // also 00950
 */
export function postalCode<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: PostalCodeOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.PostalCode, isValidPostalCode);
}

/**
 * Validates a Polish identity card number (3 letters and 6 digits).
 *
 * @example
 * idCard(p.idCard);
 */
export function idCard<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.IdCard, isValidIdCard);
}

/**
 * Validates a Polish passport number (2 letters and 7 digits).
 *
 * @example
 * passport(p.passport);
 */
export function passport<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Passport, isValidPassport);
}

/**
 * Validates the format of a KRS number (10 digits). KRS has no check digit.
 *
 * @example
 * krs(p.company.krs);
 */
export function krs<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Krs, isValidKrs);
}

/**
 * Validates a Polish phone number: 9 digits, optionally with `+48` or `0048`.
 *
 * @example
 * phonePl(p.phone, { mobileOnly: true });
 */
export function phonePl<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: PhonePlOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Phone, isValidPhonePl);
}

/**
 * Validates the licence number (NPWZ) of a doctor or dentist. Numbers of nurses, midwives and
 * other medical professions have different formats and are not supported.
 *
 * @example
 * npwz(p.doctor.npwz);
 */
export function npwz<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Npwz, isValidNpwz);
}

/**
 * Validates a land register number (numer księgi wieczystej), e.g. `KA1S/00012345/6`.
 *
 * @example
 * landRegister(p.property.landRegister, { knownCourtsOnly: true });
 */
export function landRegister<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: LandRegisterOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.LandRegister, isValidLandRegister);
}

/**
 * Validates the **format** of a Polish vehicle registration number.
 *
 * @example
 * vehiclePlate(p.car.plate, { allowIndividual: false });
 */
export function vehiclePlate<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: VehiclePlateOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.VehiclePlate, isValidVehiclePlate);
}

/**
 * Validates the **format** of a VIN (17 characters without I, O and Q). The check digit is
 * mandatory only in North America, so `checkDigit` is off by default: with it, many correct
 * European numbers would be rejected.
 *
 * @example
 * vin(p.car.vin);
 */
export function vin<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  config?: VinOptions & PolishValidatorConfig<string, TPathKind>,
): void {
  validateFormat(path, config, PolishErrorKind.Vin, isValidVin);
}

function validateFormat<TOptions extends object, TPathKind extends PathKind>(
  path: StringPath<TPathKind>,
  config: (TOptions & PolishValidatorConfig<string, TPathKind>) | undefined,
  kind: Exclude<
    PolishErrorKind,
    typeof PolishErrorKind.PeselMinAge | typeof PolishErrorKind.PeselMaxAge
  >,
  isValid: (value: string, options?: TOptions) => boolean,
): void {
  validateValue(path, config, (value) => (isValid(value, config) ? undefined : { kind }));
}

function validateValue<TPathKind extends PathKind>(
  path: StringPath<TPathKind>,
  config: PolishValidatorConfig<string, TPathKind> | undefined,
  check: (value: string) => PolishErrorData | undefined,
): void {
  const createError = injectPolishErrorFactory();
  validate(path, (ctx) => {
    const value = ctx.value();
    if ((config?.when && !config.when(ctx)) || isEmpty(value)) {
      return undefined;
    }
    const error = check(value);
    return error && createError(error, config, ctx);
  });
}
