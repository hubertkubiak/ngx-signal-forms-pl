import { inject } from '@angular/core';
import type {
  FieldContext,
  LogicFn,
  OneOrMany,
  PathKind,
  ValidationError,
} from '@angular/forms/signals';
import {
  POLISH_FORMS_MESSAGES,
  type PolishErrorKind,
  type PolishErrorParams,
  type PolishFormsMessages,
} from './messages';

/**
 * Options shared by all validators, the same as in the validators built into Signal Forms.
 * `message` and `error` exclude each other.
 */
export type PolishValidatorConfig<TValue, TPathKind extends PathKind = PathKind.Root> = {
  /** Runs the validator only when the function returns `true`. */
  when?: NoInfer<LogicFn<TValue, boolean, TPathKind>>;
} & (
  | {
      /** Message for this field. Wins over the global messages. */
      message?: string | LogicFn<TValue, string, TPathKind>;
      error?: never;
    }
  | {
      /** Custom error or errors to report instead of the default one. */
      error?: OneOrMany<ValidationError> | LogicFn<TValue, OneOrMany<ValidationError>, TPathKind>;
      message?: never;
    }
);

/** An error reported by this library. */
export type PolishValidationError = {
  [K in PolishErrorKind]: { kind: K; message: string } & (K extends keyof PolishErrorParams
    ? PolishErrorParams[K]
    : unknown);
}[PolishErrorKind];

/** An error before its message is chosen. */
export type PolishErrorData = {
  [K in PolishErrorKind]: { kind: K } & (K extends keyof PolishErrorParams
    ? PolishErrorParams[K]
    : unknown);
}[PolishErrorKind];

export type CreatePolishError = <TValue, TPathKind extends PathKind>(
  data: PolishErrorData,
  config: PolishValidatorConfig<TValue, TPathKind> | undefined,
  ctx: FieldContext<TValue, TPathKind>,
) => OneOrMany<ValidationError>;

/**
 * Returns a function that turns error data into the final error: custom `error`, custom
 * `message` or the global message, in this order. Call it in a schema function, which always
 * runs in an injection context.
 */
export function injectPolishErrorFactory(): CreatePolishError {
  const messages = inject(POLISH_FORMS_MESSAGES);
  return (data, config, ctx) => {
    if (config?.error) {
      return typeof config.error === 'function' ? config.error(ctx) : config.error;
    }
    const { message } = config ?? {};
    const custom = typeof message === 'function' ? message(ctx) : message;
    return { ...data, message: custom ?? globalMessage(messages(), data) };
  };
}

function globalMessage(messages: PolishFormsMessages, data: PolishErrorData): string {
  const message = messages[data.kind];
  // The type of a message function matches the kind it is stored under.
  return typeof message === 'function'
    ? (message as (params: PolishErrorData) => string)(data)
    : message;
}

/** Same rule as the built-in validators: `required()` decides about empty fields. */
export function isEmpty(value: unknown): boolean {
  return value === '' || value === null || value === undefined;
}
