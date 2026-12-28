import { computed, InjectionToken, type Signal } from '@angular/core';

/**
 * Kinds of all errors reported by this library. Use them instead of string literals.
 *
 * @example
 * form.pesel().getError(PolishErrorKind.Pesel);
 */
export const PolishErrorKind = {
  Pesel: 'pl.pesel',
  PeselMinAge: 'pl.pesel.minAge',
  PeselMaxAge: 'pl.pesel.maxAge',
  PeselBirthDateMismatch: 'pl.pesel.birthDateMismatch',
  PeselSexMismatch: 'pl.pesel.sexMismatch',
  PeselOrDocument: 'pl.peselOrDocument',
  Nip: 'pl.nip',
  Regon: 'pl.regon',
  Nrb: 'pl.nrb',
  Iban: 'pl.iban',
  PostalCode: 'pl.postalCode',
  IdCard: 'pl.idCard',
  Passport: 'pl.passport',
  Krs: 'pl.krs',
  Phone: 'pl.phone',
  Npwz: 'pl.npwz',
  LandRegister: 'pl.landRegister',
  VehiclePlate: 'pl.vehiclePlate',
  Vin: 'pl.vin',
  VatNotFound: 'pl.vat.notFound',
  VatInactive: 'pl.vat.inactive',
  VatUnavailable: 'pl.vat.unavailable',
} as const;

export type PolishErrorKind = (typeof PolishErrorKind)[keyof typeof PolishErrorKind];

/** Extra data of some errors, available on the error object and in message functions. */
export interface PolishErrorParams {
  'pl.pesel.minAge': { minAge: number };
  'pl.pesel.maxAge': { maxAge: number };
  /** Status from the VAT white list, e.g. `Zwolniony`. */
  'pl.vat.inactive': { statusVat: string | null };
}

/** A complete set of messages. A missing one is a compilation error. */
export type PolishFormsMessages = {
  readonly [K in PolishErrorKind]: K extends keyof PolishErrorParams
    ? string | ((params: PolishErrorParams[K]) => string)
    : string;
};

/** Default messages, in Polish. */
export const PL_MESSAGES: PolishFormsMessages = {
  'pl.pesel': 'Nieprawidłowy numer PESEL',
  'pl.pesel.minAge': ({ minAge }) => `Minimalny wiek to ${minAge}`,
  'pl.pesel.maxAge': ({ maxAge }) => `Maksymalny wiek to ${maxAge}`,
  'pl.pesel.birthDateMismatch': 'Data urodzenia nie zgadza się z numerem PESEL',
  'pl.pesel.sexMismatch': 'Płeć nie zgadza się z numerem PESEL',
  'pl.peselOrDocument': 'Podaj numer PESEL albo numer dokumentu',
  'pl.nip': 'Nieprawidłowy numer NIP',
  'pl.regon': 'Nieprawidłowy numer REGON',
  'pl.nrb': 'Nieprawidłowy numer rachunku',
  'pl.iban': 'Nieprawidłowy numer IBAN',
  'pl.postalCode': 'Nieprawidłowy kod pocztowy',
  'pl.idCard': 'Nieprawidłowy numer dowodu osobistego',
  'pl.passport': 'Nieprawidłowy numer paszportu',
  'pl.krs': 'Nieprawidłowy numer KRS',
  'pl.phone': 'Nieprawidłowy numer telefonu',
  'pl.npwz': 'Nieprawidłowy numer prawa wykonywania zawodu',
  'pl.landRegister': 'Nieprawidłowy numer księgi wieczystej',
  'pl.vehiclePlate': 'Nieprawidłowy numer rejestracyjny',
  'pl.vin': 'Nieprawidłowy numer VIN',
  'pl.vat.notFound': 'Nie znaleziono tego NIP na białej liście podatników VAT',
  'pl.vat.inactive': 'Podatnik nie ma statusu „Czynny” na białej liście VAT',
  'pl.vat.unavailable': 'Nie udało się sprawdzić NIP na białej liście. Spróbuj później',
};

/** Built-in English messages. */
export const EN_MESSAGES: PolishFormsMessages = {
  'pl.pesel': 'Invalid PESEL number',
  'pl.pesel.minAge': ({ minAge }) => `The minimum age is ${minAge}`,
  'pl.pesel.maxAge': ({ maxAge }) => `The maximum age is ${maxAge}`,
  'pl.pesel.birthDateMismatch': 'The date of birth does not match the PESEL number',
  'pl.pesel.sexMismatch': 'The sex does not match the PESEL number',
  'pl.peselOrDocument': 'Enter a PESEL number or a document number',
  'pl.nip': 'Invalid NIP number',
  'pl.regon': 'Invalid REGON number',
  'pl.nrb': 'Invalid bank account number',
  'pl.iban': 'Invalid IBAN',
  'pl.postalCode': 'Invalid postal code',
  'pl.idCard': 'Invalid identity card number',
  'pl.passport': 'Invalid passport number',
  'pl.krs': 'Invalid KRS number',
  'pl.phone': 'Invalid phone number',
  'pl.npwz': 'Invalid medical licence number',
  'pl.landRegister': 'Invalid land register number',
  'pl.vehiclePlate': 'Invalid registration number',
  'pl.vin': 'Invalid VIN',
  'pl.vat.notFound': 'This NIP is not on the VAT white list',
  'pl.vat.inactive': 'The taxpayer is not an active VAT payer',
  'pl.vat.unavailable': 'The VAT white list could not be checked. Try again later',
};

/** Messages used by the validators. A signal, so the language can change at runtime. */
export const POLISH_FORMS_MESSAGES = new InjectionToken<Signal<PolishFormsMessages>>(
  'POLISH_FORMS_MESSAGES',
  { providedIn: 'root', factory: () => computed(() => PL_MESSAGES) },
);
