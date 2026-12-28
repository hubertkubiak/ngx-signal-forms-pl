import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import type { Provider } from '@angular/core';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { nip } from 'ngx-signal-forms-pl';
import {
  provideVatWhitelist,
  type VatEntity,
  vatWhitelist,
  type VatWhitelistOptions,
} from 'ngx-signal-forms-pl/vat';

const NIP = '5260250274';
const OTHER_NIP = '1234563218';
const API = 'https://wykazpodatnikowvat.mf.gov.pl/api';
const SUBJECT = { name: 'MINISTERSTWO FINANSÓW', nip: NIP, statusVat: 'Czynny' };

describe('vatWhitelist', () => {
  let http: HttpTestingController;

  function setup(value: string, options?: VatWhitelistOptions, providers: Provider[] = []) {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), providers],
    });
    http = TestBed.inject(HttpTestingController);
    return createForm(value, options);
  }

  function createForm(value: string, options?: VatWhitelistOptions) {
    return TestBed.runInInjectionContext(() =>
      form(signal(value), (p) => {
        nip(p);
        vatWhitelist(p, options);
      }),
    );
  }

  async function wait(ms: number) {
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(ms);
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(0);
    TestBed.tick();
  }

  function respond(subject: object | null, number = NIP) {
    http
      .expectOne((request) => request.url.endsWith(`/search/nip/${number}`))
      .flush({ result: { subject, requestId: 'id', requestDateTime: '28-12-2026 12:00:00' } });
    return wait(0);
  }

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('accepts a taxpayer from the list and passes the data to onResult', async () => {
    const onResult = vi.fn<(entity: VatEntity) => void>();
    const f = setup('526-025-02-74', { onResult });
    await wait(500);
    expect(f().pending()).toBe(true);

    const request = http.expectOne(`${API}/search/nip/${NIP}?date=2026-12-28`);
    request.flush({ result: { subject: { ...SUBJECT, regon: '000002217' } } });
    await wait(0);

    expect(f().valid()).toBe(true);
    expect(onResult).toHaveBeenCalledExactlyOnceWith({
      ...SUBJECT,
      regon: '000002217',
      krs: null,
      residenceAddress: null,
      workingAddress: null,
      accountNumbers: [],
      registrationLegalDate: null,
      removalDate: null,
    });
  });

  it('fills in missing fields', async () => {
    const onResult = vi.fn<(entity: VatEntity) => void>();
    setup(NIP, { onResult });
    await wait(500);
    await respond({});
    expect(onResult.mock.calls[0][0]).toMatchObject({ name: '', nip: NIP, statusVat: null });
  });

  it('reports a NIP that is not on the list', async () => {
    const onResult = vi.fn();
    const f = setup(NIP, { onResult });
    await wait(500);
    await respond(null);
    expect(f().errors()).toMatchObject([{ kind: 'pl.vat.notFound' }]);
    expect(onResult).not.toHaveBeenCalled();
  });

  it('reports the status "Zwolniony" only with requireActive', async () => {
    const exempt = { ...SUBJECT, statusVat: 'Zwolniony' };
    const f = setup(NIP, { requireActive: true });
    await wait(500);
    await respond(exempt);
    expect(f().errors()).toMatchObject([{ kind: 'pl.vat.inactive', statusVat: 'Zwolniony' }]);

    const lenient = createForm(NIP);
    await wait(500);
    expect(lenient().valid()).toBe(true);
  });

  it('reports 429 as unavailable, not as a wrong NIP', async () => {
    const f = setup(NIP);
    await wait(500);
    http.expectOne(() => true).flush(null, { status: 429, statusText: 'Too Many Requests' });
    await wait(0);
    expect(f().errors()).toMatchObject([{ kind: 'pl.vat.unavailable' }]);
  });

  it('can ignore a network error, and does not cache it', async () => {
    const f = setup(NIP, { ignoreUnavailable: true });
    await wait(500);
    http.expectOne(() => true).error(new ProgressEvent('error'));
    await wait(0);
    expect(f().valid()).toBe(true);

    createForm(NIP);
    await wait(500);
    await respond(SUBJECT);
  });

  it('checks an initial value at once, and a typed one after the debounce', async () => {
    const f = setup(OTHER_NIP);
    await wait(0);
    await respond(SUBJECT, OTHER_NIP);

    f().value.set(OTHER_NIP.slice(0, -1));
    await wait(300);
    f().value.set(NIP);
    await wait(499);
    http.expectNone(() => true);
    await wait(1);
    await respond(SUBJECT);
    expect(f().valid()).toBe(true);
  });

  it('uses the cache for the same NIP', async () => {
    const f = setup(NIP);
    await wait(500);
    await respond(SUBJECT);

    f().value.set(OTHER_NIP);
    await wait(500);
    await respond(null, OTHER_NIP);
    expect(f().valid()).toBe(false);

    f().value.set(NIP);
    await wait(500);
    expect(f().valid()).toBe(true);
  });

  it('does not report the result of an abandoned search', async () => {
    const onResult = vi.fn();
    const f = setup(NIP, { onResult });
    await wait(500);
    const request = http.expectOne(() => true);
    f().value.set('');
    await wait(500);
    request.flush({ result: { subject: SUBJECT } });
    await wait(0);
    expect(onResult).not.toHaveBeenCalled();
    expect(f().valid()).toBe(true);
  });

  it.each(['', '5260250275'])('does not ask about "%s"', async (value) => {
    setup(value);
    await wait(1000);
    http.expectNone(() => true);
  });

  it('does not ask about an invalid NIP even without the nip() validator', async () => {
    setup('');
    const f = TestBed.runInInjectionContext(() => form(signal('123'), (p) => vatWhitelist(p)));
    await wait(1000);
    http.expectNone(() => true);
    expect(f().valid()).toBe(true);
  });

  it('does not ask when the `when` option returns false', async () => {
    setup(NIP, { when: () => false } as VatWhitelistOptions);
    await wait(1000);
    http.expectNone(() => true);
  });

  it('uses the configured base URL, date, debounce and message', async () => {
    const options = { date: '2026-01-02', debounce: 50, message: 'Brak na liście' };
    const f = setup(NIP, options, [provideVatWhitelist({ baseUrl: '/api/vat' })]);
    await wait(50);
    http
      .expectOne(`/api/vat/search/nip/${NIP}?date=2026-01-02`)
      .flush({ result: { subject: null } });
    await wait(0);
    expect(f().errors()).toMatchObject([{ message: 'Brak na liście' }]);
  });

  it('uses the Polish calendar day', async () => {
    vi.setSystemTime(new Date('2026-12-28T23:30:00Z'));
    setup(NIP);
    await wait(500);
    http
      .expectOne(({ params }) => params.get('date') === '2026-12-29')
      .flush({ result: { subject: null } });
    await wait(0);
  });
});
