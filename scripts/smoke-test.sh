#!/usr/bin/env bash
# Installs the packed library in a new Angular app and builds it for production.
# The components use the examples from the README and all entry points.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

cd "$work"
npm pack "$root/dist/ngx-signal-forms-pl" --silent
npx -y @angular/cli@22 new smoke --defaults --interactive=false --skip-git --skip-tests --skip-install
cd smoke
npm install ../ngx-signal-forms-pl-*.tgz

cat > src/app/app.ts <<'TS'
import { provideHttpClient } from '@angular/common/http';
import { Component, computed, effect, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import {
  hasPolishError,
  iban,
  nip,
  parsePesel,
  pesel,
  peselMatches,
  peselOrDocument,
  PL_MESSAGES,
  PolishErrorKind,
  providePolishFormsMessages,
  toIsoDate,
} from 'ngx-signal-forms-pl';
import { getBankFromNrb } from 'ngx-signal-forms-pl/banks';
import { formatNip, isValidNip } from 'ngx-signal-forms-pl/core';
import { invalidNip, randomPesel } from 'ngx-signal-forms-pl/testing';
import { provideVatWhitelist, type VatEntity, vatWhitelist } from 'ngx-signal-forms-pl/vat';

export const providers = [
  provideHttpClient(),
  provideVatWhitelist({ baseUrl: '/api/vat' }),
  providePolishFormsMessages({ ...PL_MESSAGES, 'pl.nip': 'Sprawdź NIP' }),
];

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <input [formField]="form.pesel" />
    @for (error of form.pesel().errors(); track error.kind) {
      <p>{{ error.message }}</p>
    }
    @if (form.pesel().getError('pl.pesel'); as error) {
      <p>{{ error.message }}</p>
    }
    <p>{{ bank()?.name }} {{ company()?.name }} {{ tooYoung() }} {{ example }}</p>
  `,
})
export class App {
  readonly company = signal<VatEntity | null>(null);
  readonly model = signal({
    type: 'company',
    pesel: randomPesel({ birthDate: '1990-05-14', sex: 'female' }),
    nip: invalidNip({ seed: 7 }),
    account: '',
    passport: '',
    birthDate: '',
    sex: '' as '' | 'male' | 'female',
  });
  readonly form = form(this.model, (p) => {
    required(p.pesel);
    pesel(p.pesel, { minAge: 18 });
    nip(p.nip, {
      when: ({ valueOf }) => valueOf(p.type) === 'company',
      message: 'Check the NIP',
    });
    iban(p.account, { countries: ['PL'] });
    peselMatches(p.pesel, { birthDate: p.birthDate, sex: p.sex });
    peselOrDocument(p.pesel, p.passport);
    vatWhitelist(p.nip, {
      requireActive: true,
      onResult: (company) => this.company.set(company),
    });
  });
  readonly bank = computed(() => getBankFromNrb(this.form.account().value()));
  readonly tooYoung = computed(() => hasPolishError(this.form.pesel, PolishErrorKind.PeselMinAge));
  readonly example = isValidNip('107-965-44-24') && formatNip('1079654424');

  constructor() {
    effect(() => {
      const info = parsePesel(this.form.pesel().value());
      if (info) {
        this.form.birthDate().value.set(toIsoDate(info.birthDate));
        this.form.sex().value.set(info.sex);
      }
    });
  }
}
TS

cat > src/app/app.config.ts <<'TS'
import type { ApplicationConfig } from '@angular/core';
import { providers } from './app';

export const appConfig: ApplicationConfig = { providers };
TS

npx ng build
