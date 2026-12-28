import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import {
  EN_MESSAGES,
  nip,
  pesel,
  PL_MESSAGES,
  type PolishFormsMessages,
  type PolishFormsMessagesSource,
  providePolishFormsMessages,
} from 'ngx-signal-forms-pl';

function nipField(message?: string) {
  return TestBed.runInInjectionContext(() => form(signal('bad'), (p) => nip(p, { message })));
}

describe('providePolishFormsMessages', () => {
  it.each([
    ['pl', PL_MESSAGES],
    ['en', EN_MESSAGES],
  ] as const)('uses the built-in language %s', (language, messages) => {
    TestBed.configureTestingModule({ providers: [providePolishFormsMessages(language)] });
    expect(nipField()().errors()[0].message).toBe(messages['pl.nip']);
  });

  it('uses custom messages, and the validator option wins over them', () => {
    const custom: PolishFormsMessages = {
      ...PL_MESSAGES,
      'pl.nip': 'Sprawdź NIP',
      'pl.pesel.minAge': 'Tylko dla dorosłych',
    };
    TestBed.configureTestingModule({ providers: [providePolishFormsMessages(custom)] });

    expect(nipField()().errors()[0].message).toBe('Sprawdź NIP');
    expect(nipField('Z opcji')().errors()[0].message).toBe('Z opcji');

    const child = TestBed.runInInjectionContext(() =>
      form(signal('44051401359'), (p) => pesel(p, { minAge: 200 })),
    );
    expect(child().errors()[0].message).toBe('Tylko dla dorosłych');
  });

  it('changes the language at runtime when given a signal', () => {
    const language = signal<PolishFormsMessagesSource>('pl');
    TestBed.configureTestingModule({ providers: [providePolishFormsMessages(language)] });
    const f = nipField();

    expect(f().errors()[0].message).toBe('Nieprawidłowy numer NIP');
    language.set('en');
    expect(f().errors()[0].message).toBe('Invalid NIP number');
  });

  it('has all messages in both languages', () => {
    for (const messages of [PL_MESSAGES, EN_MESSAGES]) {
      for (const message of Object.values(messages)) {
        const text =
          typeof message === 'function'
            ? message({ minAge: 18, maxAge: 18, statusVat: 'Zwolniony' })
            : message;
        expect(text).toMatch(/\S/);
      }
    }
  });

  it('requires a complete set of messages', () => {
    // @ts-expect-error the other messages are missing
    const incomplete: PolishFormsMessages = { 'pl.nip': 'NIP' };
    expect(incomplete).toBeDefined();
  });
});
