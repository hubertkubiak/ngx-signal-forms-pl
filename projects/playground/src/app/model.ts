import type { WritableSignal } from '@angular/core';
import { form, hidden, type SchemaPathTree } from '@angular/forms/signals';
import {
  idCard,
  landRegister,
  nip,
  npwz,
  nrb,
  passport,
  pesel,
  peselMatches,
  peselOrDocument,
  phonePl,
  postalCode,
  type Sex,
  vehiclePlate,
  vin,
} from 'ngx-signal-forms-pl';
import { type VatEntity, vatWhitelist } from 'ngx-signal-forms-pl/vat';

export interface Customer {
  type: 'person' | 'company';
  pesel: string;
  birthDate: string;
  sex: Sex | '';
  idCard: string;
  passport: string;
  nip: string;
  checkVat: boolean;
  nrb: string;
  postalCode: string;
  phone: string;
}

export interface Model {
  customer: Customer;
  vehicle: { plate: string; vin: string; landRegister: string };
  doctor: { npwz: string };
}

export const EMPTY_MODEL: Model = {
  customer: {
    type: 'person',
    pesel: '',
    birthDate: '',
    sex: '',
    idCard: '',
    passport: '',
    nip: '',
    checkVat: false,
    nrb: '',
    postalCode: '',
    phone: '',
  },
  vehicle: { plate: '', vin: '', landRegister: '' },
  doctor: { npwz: '' },
};

export function createForm(model: WritableSignal<Model>, onCompany: (entity: VatEntity) => void) {
  return form(model, ({ customer, vehicle, doctor }) => {
    customerSchema(customer, onCompany);

    vehiclePlate(vehicle.plate);
    vin(vehicle.vin);
    landRegister(vehicle.landRegister, { knownCourtsOnly: true });

    npwz(doctor.npwz);
  });
}

function customerSchema(p: SchemaPathTree<Customer>, onCompany: (entity: VatEntity) => void): void {
  // Hidden fields are not validated.
  for (const path of [p.pesel, p.birthDate, p.sex, p.idCard, p.passport]) {
    hidden(path, { when: ({ valueOf }) => valueOf(p.type) === 'company' });
  }
  hidden(p.nip, { when: ({ valueOf }) => valueOf(p.type) === 'person' });

  pesel(p.pesel, { minAge: 18 });
  peselMatches(p.pesel, { birthDate: p.birthDate, sex: p.sex });
  idCard(p.idCard);
  passport(p.passport);
  peselOrDocument(p.pesel, p.passport);
  nip(p.nip);
  vatWhitelist(p.nip, {
    when: ({ valueOf }) => valueOf(p.checkVat),
    onResult: onCompany,
  });
  nrb(p.nrb);
  postalCode(p.postalCode);
  phonePl(p.phone, { mobileOnly: true });
}
