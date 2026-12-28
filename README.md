<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hubertkubiak/ngx-signal-forms-pl/main/assets/banner-dark.svg">
    <img alt="ngx-signal-forms-pl: Polish validators for Angular Signal Forms" src="https://raw.githubusercontent.com/hubertkubiak/ngx-signal-forms-pl/main/assets/banner.svg" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/ngx-signal-forms-pl"><img alt="npm version" src="https://img.shields.io/npm/v/ngx-signal-forms-pl?color=d4213d"></a>
  <a href="https://www.npmjs.com/package/ngx-signal-forms-pl"><img alt="weekly downloads" src="https://img.shields.io/npm/dw/ngx-signal-forms-pl"></a>
  <a href="https://github.com/hubertkubiak/ngx-signal-forms-pl/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/hubertkubiak/ngx-signal-forms-pl/ci.yml?branch=main&label=CI"></a>
  <img alt="coverage 100%" src="https://img.shields.io/badge/coverage-100%25-brightgreen">
  <a href="https://bundlephobia.com/package/ngx-signal-forms-pl"><img alt="bundle size (min+gzip)" src="https://img.shields.io/bundlephobia/minzip/ngx-signal-forms-pl?label=min%2Bgzip"></a>
  <img alt="Angular 22" src="https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white">
  <img alt="zero dependencies" src="https://img.shields.io/badge/dependencies-0-brightgreen">
  <a href="https://www.npmjs.com/package/ngx-signal-forms-pl#provenance"><img alt="npm provenance" src="https://img.shields.io/badge/npm-provenance-blue?logo=npm"></a>
  <a href="https://github.com/hubertkubiak/ngx-signal-forms-pl/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/npm/l/ngx-signal-forms-pl"></a>
</p>

<p align="center"><a href="#-w-skrócie-po-polsku">🇵🇱 W skrócie po polsku</a></p>

<p align="center">
  <b>Polish validators for Angular Signal Forms: PESEL, NIP, REGON, IBAN and more.</b>
</p>

- 🪶 **Small**: all validators take about 4.5 kB (min+brotli), and unused ones are tree-shaken away.
- 🌍 **Messages included**: Polish by default, English built in, or your own.
- 🧩 **Works without Angular too**: pure functions in `/core`, test data in `/testing`.
- 🔒 **Zero dependencies**: only Angular itself as a peer dependency.

<p align="center"><a href="https://hubertkubiak.github.io/ngx-signal-forms-pl/?pesel=44051401359"><b>▶️ Try it live in the playground</b></a></p>

## 🚀 Quick start

```sh
npm install ngx-signal-forms-pl
```

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { nip, pesel } from 'ngx-signal-forms-pl';

@Component({
  selector: 'app-customer',
  imports: [FormField],
  template: `
    <input [formField]="form.pesel" />
    @for (error of form.pesel().errors(); track error.kind) {
      <p>{{ error.message }}</p>
    }
  `,
})
export class Customer {
  readonly form = form(signal({ pesel: '', nip: '' }), (p) => {
    required(p.pesel);
    pesel(p.pesel, { minAge: 18 });
    nip(p.nip);
  });
}
```

Like the validators built into Angular, these skip empty fields. Add `required()` when a value is needed.

## Validators

| Function       | Checks                                                          | Options                          | Valid example                      |
| -------------- | --------------------------------------------------------------- | -------------------------------- | ---------------------------------- |
| `pesel`        | check digit, date of birth, optionally age                      | `minAge`, `maxAge`               | `90051409606`                      |
| `nip`          | check digit; spaces and hyphens allowed                         | `allowPrefix` (`PL…`)            | `107-965-44-24`                    |
| `regon`        | check digits, 9 or 14 digits                                    | `length`                         | `109654421`                        |
| `nrb`          | bank account, 26 digits, check digits                           |                                  | `52 1020 0090 6544 2572 1751 3252` |
| `iban`         | check digits and length for every country in the SWIFT registry | `countries`                      | `PL52102000906544257217513252`     |
| `postalCode`   | format `00-000`                                                 | `allowWithoutDash`               | `00-950`                           |
| `idCard`       | identity card, check digit                                      |                                  | `ABZ365442`                        |
| `passport`     | check digit                                                     |                                  | `AB7965442`                        |
| `krs`          | 10 digits (KRS has no check digit)                              |                                  | `0000123456`                       |
| `phonePl`      | 9 digits, optional `+48` or `0048`                              | `mobileOnly`                     | `+48 501 234 567`                  |
| `npwz`         | licence number of a doctor or dentist, check digit              |                                  | `1009654`                          |
| `landRegister` | land register (_księga wieczysta_), check digit                 | `knownCourtsOnly`                | `GD1G/00061959/5`                  |
| `vehiclePlate` | registration number, **format only**                            | `allowIndividual`, `allowSpaces` | `DWRY699`                          |
| `vin`          | **format only**; the check digit is optional                    | `checkDigit`                     | `AC90UPSH11JF2UGNK`                |

The examples are generated. Any match with a real person, company or vehicle is accidental.

Every validator also takes the options known from Angular: `when`, and either `message` or `error`.

```ts
nip(p.nip, {
  when: ({ valueOf }) => valueOf(p.type) === 'company',
  message: 'Check the NIP',
});
```

### Checking for a specific error

Error kinds start with `pl.`, for example `pl.pesel` or `pl.pesel.minAge`. The `PolishErrorKind` object lists them all.

```ts
import { hasPolishError, PolishErrorKind } from 'ngx-signal-forms-pl';

hasPolishError(this.form.pesel, PolishErrorKind.PeselMinAge); // boolean
```

## 🌍 Messages and languages

Messages are in Polish by default. Change them for the whole application:

```ts
import { PL_MESSAGES, providePolishFormsMessages } from 'ngx-signal-forms-pl';

providers: [providePolishFormsMessages('en')];
// or your own texts
providers: [providePolishFormsMessages({ ...PL_MESSAGES, 'pl.nip': 'Sprawdź NIP' })];
```

Pass a signal to switch the language at runtime. An object must contain every message, so TypeScript tells you when a new one is missing.

## 🔗 Rules across fields

```ts
form(model, (p) => {
  pesel(p.pesel);
  // The date of birth and sex must agree with the PESEL.
  // The error appears on the field that does not match.
  peselMatches(p.pesel, { birthDate: p.birthDate, sex: p.sex });
  // A PESEL or a document number is required.
  peselOrDocument(p.pesel, p.passport);
});
```

`birthDate` is a `Date` or a `YYYY-MM-DD` string, `sex` is `'male'` or `'female'`.

### Fill in the date of birth from the PESEL

```ts
import { effect } from '@angular/core';
import { parsePesel, toIsoDate } from 'ngx-signal-forms-pl';

constructor() {
  effect(() => {
    const info = parsePesel(this.form.pesel().value());
    if (info) {
      this.form.birthDate().value.set(toIsoDate(info.birthDate));
      this.form.sex().value.set(info.sex);
    }
  });
}
```

## 🧮 Without Angular: `/core`

Pure functions with no Angular imports, for a backend, a script or Reactive Forms:

```ts
import { formatNip, isValidNip, parsePesel } from 'ngx-signal-forms-pl/core';

isValidNip('107-965-44-24'); // true
formatNip('1079654424'); // '107-965-44-24'
parsePesel('90051409606');
// { birthDate: 1990-05-14T00:00:00.000Z, sex: 'female', age: 36 }
```

Each validator has an `isValid…` function. There are also `formatNrb`, `parseLandRegister`, `normalizeNip`, `normalizeVin` and `normalizeVehiclePlate`.

## 🧪 Test data: `/testing`

```ts
import { invalidNip, randomPesel } from 'ngx-signal-forms-pl/testing';

randomPesel({ birthDate: '1990-05-14', sex: 'female' }); // a valid PESEL
invalidNip({ seed: 7 }); // correct format, wrong check digit, the same value every time
```

A generated number may belong to a real person or company. Use it only in tests.

## 🏦 Bank name: `/banks`

```ts
import { getBankFromNrb } from 'ngx-signal-forms-pl/banks';

readonly bank = computed(() => getBankFromNrb(this.form.account().value()));
// { name: 'Powszechna Kasa Oszczędności Bank Polski S.A.', settlementNumber: '10200090' }
```

The list comes from the register of Narodowy Bank Polski and adds about 7 kB, only if you import it. A workflow checks the register every month, and changes ship in a new version of the package. An older version may show outdated names, so treat the result as information.

## 🧾 VAT white list: `/vat`

Asks the [VAT white list](https://www.gov.pl/web/kas/api-wykazu-podatnikow-vat) of the Ministry of Finance about a NIP. It needs `provideHttpClient()`.

```ts
import { vatWhitelist } from 'ngx-signal-forms-pl/vat';

form(model, (p) => {
  nip(p.nip);
  vatWhitelist(p.nip, {
    requireActive: true,
    onResult: (company) => this.company.set(company), // name, address, accounts…
  });
});
```

The request is sent only for a correct NIP, 500 ms after the last change. Answers are cached until the page is reloaded.

**Know the limits:**

- The API allows **100 searches a day**, then blocks access until midnight. This is for single checks in a form, not for bulk checks.
- When the API does not answer, the field gets the `pl.vat.unavailable` error, which blocks submitting. Set `ignoreUnavailable: true` to let the user continue.
- The browser can call the API directly, but only without extra headers. An interceptor that adds a header such as `Authorization` breaks the request, because the API rejects CORS preflight. Skip this address in the interceptor or use a proxy.
- The result is informational and does not replace the checks required by tax law.

<details>
<summary><b>Using a proxy</b></summary>

A proxy on your backend can share a cache between users and does not depend on CORS. It also sends all requests from one address, so the daily limit is shared as well.

```ts
import { provideVatWhitelist } from 'ngx-signal-forms-pl/vat';

providers: [provideHttpClient(), provideVatWhitelist({ baseUrl: '/api/vat' })];
```

Example for Express:

```js
import express from 'express';

const app = express();
const cache = new Map(); // use a cache with a size limit in production

app.get('/api/vat/search/nip/:nip', async (req, res) => {
  const { nip } = req.params;
  const date = String(req.query.date);
  if (!/^\d{10}$/.test(nip) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.sendStatus(400);
  }
  const url = `https://wykazpodatnikowvat.mf.gov.pl/api/search/nip/${nip}?date=${date}`;
  try {
    if (!cache.has(url)) {
      const response = await fetch(url);
      if (!response.ok) return res.sendStatus(response.status);
      cache.set(url, await response.json());
    }
    res.json(cache.get(url));
  } catch {
    res.sendStatus(502);
  }
});

app.listen(3000);
```

Protect the endpoint with your usual login or rate limit, so that others cannot use up your daily limit.

During development, `ng serve` can be the proxy. Save this as `proxy.conf.json` and set `proxyConfig` in `angular.json`:

```json
{
  "/api/vat": {
    "target": "https://wykazpodatnikowvat.mf.gov.pl",
    "changeOrigin": true,
    "pathRewrite": { "^/api/vat": "/api" }
  }
}
```

</details>

## 🔄 Migrating from Reactive Forms

Coming from [`ngx-polish-validators`](https://www.npmjs.com/package/ngx-polish-validators) or [`ngx-pl-validators`](https://www.npmjs.com/package/ngx-pl-validators)? The names of errors change, so update your templates as well.

| Before                                                   | Now                                   | Error before                        | Error now       |
| -------------------------------------------------------- | ------------------------------------- | ----------------------------------- | --------------- |
| `PolishValidators.pesel`, `peselValidator`               | `pesel(p.pesel)`                      | `pesel`                             | `pl.pesel`      |
| `PolishValidators.nip`, `nipValidator`                   | `nip(p.nip)`                          | `nip`                               | `pl.nip`        |
| `PolishValidators.regon`                                 | `regon(p.regon)`                      | `regon`                             | `pl.regon`      |
| `PolishValidators.idCard`                                | `idCard(p.idCard)`                    | `idCardNumber`                      | `pl.idCard`     |
| `PolishValidators.postalCode`                            | `postalCode(p.postalCode)`            | `postalCode`                        | `pl.postalCode` |
| `PolishValidators.doctorNumber`                          | `npwz(p.npwz)`                        | `doctorNumber`                      | `pl.npwz`       |
| `PolishValidators.iban({ allowedCountryCodes: ['PL'] })` | `iban(p.iban, { countries: ['PL'] })` | `iban`, `ibanCountryCodeNotAllowed` | `pl.iban`       |

`ngx-polish-validators` reports `{ pesel: true }`, `ngx-pl-validators` reports `{ pesel: '<value>' }`. Here an error is an object with a `kind` and a ready `message`.

```html
<!-- before -->
@if (control.hasError('pesel')) {
  <p>Invalid PESEL</p>
}

<!-- now -->
@if (form.pesel().getError('pl.pesel'); as error) {
  <p>{{ error.message }}</p>
}
```

| `polish-validators`                           | Now                                           |
| --------------------------------------------- | --------------------------------------------- |
| `isPeselValid`, `isNipValid`, `isRegonValid`… | `isValidPesel`, `isValidNip`, `isValidRegon`… |
| `getBirthdateFromPesel(pesel)`                | `parsePesel(pesel)?.birthDate`                |
| `extractSexFromPesel(pesel)`                  | `parsePesel(pesel)?.sex`                      |
| `formatNip(nip, NipFormat.Format3322)`        | `formatNip(nip)`                              |
| `getBankNameFromIban(iban)`                   | `getBankFromNrb(iban)?.name` from `/banks`    |

There is no replacement for the credit card, IMEI, ISBN and KSeF number validators.

## ⚠️ Limitations

- **A valid number is not always a real one.** The validators check how a number is built, not whether it was issued. The exception is `/vat`, which asks the Ministry of Finance.
- **PESEL check digits miss some typos**, for example swapped digits in positions 1, 5 and 9, or 2, 6 and 10. The date check catches some of them, but not all. For some people born before 1931 even the year swapped with the day goes unnoticed. Only the PESEL register can confirm a number.
- **Registration numbers: format only.** Supported: cars, motorcycles, mopeds, historic, reduced-size, temporary, diplomatic and individual plates. Not supported: army (`U…`) and services such as the police (`H…`). County codes are not checked against a list, because new ones appear every few months.
- **VIN: format only.** The check digit is mandatory only in North America, so `checkDigit` is off by default.
- **NPWZ: doctors and dentists only.** Nurses, midwives and other professions use different formats.
- **`/banks` and `/vat` use external data**, which can change or become unavailable.

## 📚 Sources

- PESEL: [gov.pl](https://www.gov.pl/web/gov/czym-jest-numer-pesel)
- Registration numbers: Dz.U. 2024 poz. 1709, with the changes from Dz.U. 2025 poz. 939 and Dz.U. 2026 poz. 891
- Land register court codes: Dz.U. 2026 poz. 1512
- IBAN: SWIFT IBAN Registry
- Banks: Narodowy Bank Polski, [EWIB register](https://ewib.nbp.pl)
- VAT white list: Ministry of Finance, [API description](https://www.gov.pl/web/kas/api-wykazu-podatnikow-vat)

Comments in the code give more detail. Some check digit algorithms, for example of land register numbers, identity cards and passports, have no official public description, so they follow secondary sources. This project is not affiliated with any of these institutions.

## 🤝 Contributing

Is a correct number rejected, or a wrong one accepted? [Report it](https://github.com/hubertkubiak/ngx-signal-forms-pl/issues/new?template=wrong-validation-result.yml), but **do not paste anyone's real PESEL or document number**. To change the code, see [CONTRIBUTING.md](https://github.com/hubertkubiak/ngx-signal-forms-pl/blob/main/CONTRIBUTING.md).

## 📄 License

[MIT](https://github.com/hubertkubiak/ngx-signal-forms-pl/blob/main/LICENSE) © Hubert Kubiak-Zwoliński

## 🇵🇱 W skrócie po polsku

`ngx-signal-forms-pl` to polskie walidatory do Angular Signal Forms: PESEL, NIP, REGON, numer konta, dowód, księga wieczysta, tablice rejestracyjne i inne. Przyda się każdemu, kto buduje w Angularze 22 formularze dla polskich użytkowników. Instalacja to jedna komenda: `npm install ngx-signal-forms-pl`. Komunikaty błędów są od razu po polsku i można je zmienić. Wszystko wypróbujesz w [playgroundzie](https://hubertkubiak.github.io/ngx-signal-forms-pl/), a pełna dokumentacja, po angielsku, jest [wyżej](#-quick-start).
