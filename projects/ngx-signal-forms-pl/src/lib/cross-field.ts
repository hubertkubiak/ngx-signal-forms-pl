import {
  type PathKind,
  type SchemaPath,
  type SchemaPathRules,
  validate,
} from '@angular/forms/signals';
import { parsePesel, type PeselInfo, type Sex, toIsoDate } from 'ngx-signal-forms-pl/core';
import { PolishErrorKind } from './messages';
import {
  injectPolishErrorFactory,
  isEmpty,
  type PolishErrorData,
  type PolishValidatorConfig,
} from './polish-error';

type Path<TValue, TPathKind extends PathKind> = SchemaPath<
  TValue,
  SchemaPathRules.Supported,
  TPathKind
>;

export interface PeselMatchesFields<TPathKind extends PathKind = PathKind.Root> {
  /** Date of birth: a `Date` or a `YYYY-MM-DD` string. */
  birthDate?: Path<string | Date | null, TPathKind>;
  /** Sex: `'male'`, `'female'` or empty. */
  sex?: Path<Sex | '' | null, TPathKind>;
}

/**
 * Checks that the date of birth and sex entered in other fields match the PESEL number.
 * The error appears on the field that does not match, not on the PESEL. Nothing is checked
 * while the PESEL is invalid or the other field is empty.
 *
 * @example
 * form(model, (p) => {
 *   pesel(p.pesel);
 *   peselMatches(p.pesel, { birthDate: p.birthDate, sex: p.sex });
 * });
 */
export function peselMatches<TPathKind extends PathKind = PathKind.Root>(
  peselPath: Path<string, TPathKind>,
  config: PeselMatchesFields<TPathKind> & PolishValidatorConfig<unknown>,
): void {
  if (config.birthDate) {
    validateMatch(peselPath, config.birthDate, config, (value, info) =>
      isSameDay(value, info.birthDate)
        ? undefined
        : { kind: PolishErrorKind.PeselBirthDateMismatch },
    );
  }
  if (config.sex) {
    validateMatch(peselPath, config.sex, config, (value, info) =>
      value === info.sex ? undefined : { kind: PolishErrorKind.PeselSexMismatch },
    );
  }
}

/**
 * Requires a PESEL or a document number, e.g. for customers without Polish citizenship.
 * When both are empty, both fields get the error.
 *
 * @example
 * form(model, (p) => {
 *   pesel(p.pesel);
 *   passport(p.passport);
 *   peselOrDocument(p.pesel, p.passport);
 * });
 */
export function peselOrDocument<TPathKind extends PathKind = PathKind.Root>(
  peselPath: Path<string | null, TPathKind>,
  documentPath: Path<string | null, TPathKind>,
  config?: PolishValidatorConfig<unknown>,
): void {
  const createError = injectPolishErrorFactory();
  for (const path of [peselPath, documentPath]) {
    validate(path, (ctx) => {
      if (config?.when && !config.when(ctx)) {
        return undefined;
      }
      return isEmpty(ctx.valueOf(peselPath)) && isEmpty(ctx.valueOf(documentPath))
        ? createError({ kind: PolishErrorKind.PeselOrDocument }, config, ctx)
        : undefined;
    });
  }
}

function validateMatch<TValue, TPathKind extends PathKind>(
  peselPath: Path<string, TPathKind>,
  path: Path<TValue, TPathKind>,
  config: PolishValidatorConfig<unknown>,
  check: (value: NonNullable<TValue>, info: PeselInfo) => PolishErrorData | undefined,
): void {
  const createError = injectPolishErrorFactory();
  validate(path, (ctx) => {
    const value = ctx.value();
    if ((config.when && !config.when(ctx)) || isEmpty(value)) {
      return undefined;
    }
    const info = parsePesel(ctx.valueOf(peselPath));
    const error = info && check(value as NonNullable<TValue>, info);
    return error ? createError(error, config, ctx) : undefined;
  });
}

function isSameDay(value: string | Date, birthDate: Date): boolean {
  return (value instanceof Date ? toIsoDate(value) : value) === toIsoDate(birthDate);
}
