import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import {
  passport,
  pesel,
  peselMatches,
  peselOrDocument,
  type PolishValidatorConfig,
  type Sex,
} from 'ngx-signal-forms-pl';

// 44051401359: a man born on 14 May 1944
interface Person {
  pesel: string;
  birthDate: string | Date | null;
  sex: Sex | '';
}

function personForm(person: Partial<Person>, config: PolishValidatorConfig<unknown> = {}) {
  const model = signal<Person>({
    pesel: '44051401359',
    birthDate: '1944-05-14',
    sex: 'male',
    ...person,
  });
  return TestBed.runInInjectionContext(() =>
    form(model, (p) => {
      pesel(p.pesel);
      peselMatches(p.pesel, { birthDate: p.birthDate, sex: p.sex, ...config });
    }),
  );
}

describe('peselMatches', () => {
  it.each(['1944-05-14', new Date('1944-05-14T00:00:00Z'), new Date(1944, 4, 14)])(
    'accepts the matching date %s',
    (birthDate) => expect(personForm({ birthDate })().valid()).toBe(true),
  );

  it.each(['1944-05-15', '14.05.1944', new Date(1944, 4, 15)])(
    'shows the error for %s on the date field only',
    (birthDate) => {
      const f = personForm({ birthDate });
      expect(f.birthDate().errors()).toMatchObject([
        {
          kind: 'pl.pesel.birthDateMismatch',
          message: 'Data urodzenia nie zgadza się z numerem PESEL',
        },
      ]);
      expect(f.pesel().valid()).toBe(true);
      expect(f.sex().valid()).toBe(true);
    },
  );

  it('shows the error on the sex field only', () => {
    const f = personForm({ sex: 'female' });
    expect(f.sex().errors()).toMatchObject([{ kind: 'pl.pesel.sexMismatch' }]);
    expect(f.pesel().valid()).toBe(true);
    expect(f.birthDate().valid()).toBe(true);
  });

  it('reacts to a change of the PESEL', () => {
    const f = personForm({});
    f.pesel().value.set('02070803628'); // a woman born on 8 July 1902
    expect(f.birthDate().valid()).toBe(false);
    expect(f.sex().valid()).toBe(false);
  });

  it('checks nothing when the fields are empty or the PESEL is invalid', () => {
    expect(personForm({ birthDate: null, sex: '' })().valid()).toBe(true);
    expect(personForm({ birthDate: '' })().valid()).toBe(true);

    const f = personForm({ pesel: '44051401358', birthDate: '2000-01-01', sex: 'female' });
    expect(f.birthDate().valid()).toBe(true);
    expect(f.sex().valid()).toBe(true);
  });

  it('checks only the given fields', () => {
    const model = signal({ pesel: '44051401359' });
    const f = TestBed.runInInjectionContext(() => form(model, (p) => peselMatches(p.pesel, {})));
    expect(f().valid()).toBe(true);
  });

  it('supports when and message', () => {
    expect(personForm({ sex: 'female' }, { when: () => false })().valid()).toBe(true);
    const f = personForm({ sex: 'female' }, { message: 'Sprawdź' });
    expect(f.sex().errors()).toMatchObject([{ message: 'Sprawdź' }]);
  });
});

describe('peselOrDocument', () => {
  function documentForm(
    value: { pesel: string; passport: string },
    config?: PolishValidatorConfig<unknown>,
  ) {
    return TestBed.runInInjectionContext(() =>
      form(signal(value), (p) => {
        pesel(p.pesel);
        passport(p.passport);
        peselOrDocument(p.pesel, p.passport, config);
      }),
    );
  }

  it('requires at least one of the fields', () => {
    const f = documentForm({ pesel: '', passport: '' });
    expect(f.pesel().errors()).toMatchObject([{ kind: 'pl.peselOrDocument' }]);
    expect(f.passport().errors()).toMatchObject([{ kind: 'pl.peselOrDocument' }]);

    f.passport().value.set('ZS0000177');
    expect(f().valid()).toBe(true);
    f.passport().value.set('');
    f.pesel().value.set('44051401359');
    expect(f().valid()).toBe(true);
  });

  it('supports when', () => {
    expect(documentForm({ pesel: '', passport: '' }, { when: () => false })().valid()).toBe(true);
    expect(documentForm({ pesel: '', passport: '' }, { when: () => true })().valid()).toBe(false);
  });
});
