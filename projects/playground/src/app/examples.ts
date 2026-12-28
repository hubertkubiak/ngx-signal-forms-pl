import {
  invalidIdCard,
  invalidLandRegister,
  invalidNip,
  invalidNpwz,
  invalidNrb,
  invalidPassport,
  invalidPesel,
  randomIdCard,
  randomLandRegister,
  randomNip,
  randomNpwz,
  randomNrb,
  randomPassport,
  randomPesel,
  randomVehiclePlate,
  randomVin,
} from 'ngx-signal-forms-pl/testing';
import { formatNip, formatNrb } from 'ngx-signal-forms-pl/core';

export interface Example {
  /** The code that validates the field, shown below it. */
  code: string;
  valid: () => string;
  invalid: () => string;
}

const pick = (...values: string[]) => values[Math.floor(Math.random() * values.length)];
const bank = () => pick('1010', '1020', '1050', '1140', '1160', '1240', '1870');

export const CUSTOMER_EXAMPLES = {
  pesel: { code: `pesel(p.pesel, { minAge: 18 });`, valid: randomPesel, invalid: invalidPesel },
  idCard: { code: `idCard(p.idCard);`, valid: randomIdCard, invalid: invalidIdCard },
  passport: {
    code: `passport(p.passport);\npeselOrDocument(p.pesel, p.passport);`,
    valid: randomPassport,
    invalid: invalidPassport,
  },
  nip: {
    code: `nip(p.nip);\nvatWhitelist(p.nip, {\n  when: ({ valueOf }) => valueOf(p.checkVat),\n  onResult: (entity) => company.set(entity),\n});`,
    valid: () => formatNip(randomNip()),
    invalid: () => formatNip(invalidNip()),
  },
  nrb: {
    code: `nrb(p.nrb);`,
    valid: () => formatNrb(randomNrb({ bank: bank() })),
    invalid: () => formatNrb(invalidNrb({ bank: bank() })),
  },
  postalCode: {
    code: `postalCode(p.postalCode);`,
    valid: () => pick('00-950', '30-001', '80-180', '50-101'),
    invalid: () => pick('00950', '30-01', '8O-180'),
  },
  phone: {
    code: `phonePl(p.phone, { mobileOnly: true });`,
    valid: () => pick('501 234 567', '+48 601 234 567', '0048 501-234-567'),
    invalid: () => pick('22 123 45 67', '501 234 56', '+49 501 234 567'),
  },
} satisfies Record<string, Example>;

export const VEHICLE_EXAMPLES = {
  plate: {
    code: `vehiclePlate(p.plate);`,
    valid: randomVehiclePlate,
    invalid: () => pick('WA 1234B', 'KR 00000', 'QA 12345'),
  },
  vin: {
    code: `vin(p.vin);`,
    valid: randomVin,
    invalid: () => randomVin().slice(1) + pick('I', 'O', 'Q'),
  },
  landRegister: {
    code: `landRegister(p.landRegister, { knownCourtsOnly: true });`,
    valid: randomLandRegister,
    invalid: invalidLandRegister,
  },
} satisfies Record<string, Example>;

export const DOCTOR_EXAMPLES = {
  npwz: { code: `npwz(p.npwz);`, valid: randomNpwz, invalid: invalidNpwz },
} satisfies Record<string, Example>;
