import { inject, resource } from '@angular/core';
import {
  type PathKind,
  type SchemaPath,
  type SchemaPathRules,
  validateAsync,
} from '@angular/forms/signals';
import {
  injectPolishErrorFactory,
  isValidNip,
  normalizeNip,
  PolishErrorKind,
  type PolishValidatorConfig,
} from 'ngx-signal-forms-pl';
import { VatClient } from './vat-client';
import type { VatEntity } from './vat-entity';

export interface VatWhitelistOptions {
  /** Report an error when the status is other than `Czynny`. Default: `false`. */
  requireActive?: boolean;
  /** Called with the taxpayer's data after a successful search, also one served from the cache. */
  onResult?: (entity: VatEntity) => void;
  /** Milliseconds to wait after the last change. The initial value is checked at once. Default: 500. */
  debounce?: number;
  /** Day to check, `YYYY-MM-DD`. Default: today in Poland. */
  date?: string;
  /**
   * Treat the field as valid when the list cannot be checked (network error, daily limit).
   * By default the field gets the `pl.vat.unavailable` error, which blocks submitting.
   */
  ignoreUnavailable?: boolean;
}

/**
 * Checks a NIP on the VAT white list (Wykaz podatników VAT) of the Ministry of Finance.
 * The request is sent only for a correct NIP, after all synchronous validators of the field
 * pass. Requires `HttpClient`.
 *
 * The data is informational. The API allows **100 searches a day** and may block access until
 * midnight, so do not use it for bulk checks. In a public application use a proxy with
 * {@link provideVatWhitelist}.
 *
 * @example
 * form(model, (p) => {
 *   nip(p.nip);
 *   vatWhitelist(p.nip, {
 *     requireActive: true,
 *     onResult: (entity) => this.companyName.set(entity.name),
 *   });
 * });
 */
export function vatWhitelist<TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<string, SchemaPathRules.Supported, TPathKind>,
  config: VatWhitelistOptions & PolishValidatorConfig<string, TPathKind> = {},
): void {
  const client = inject(VatClient);
  const createError = injectPolishErrorFactory();

  validateAsync(path, {
    when: config.when,
    debounce: config.debounce ?? 500,
    // A string, so that retyping the same NIP with other separators does not start a new check.
    params: (ctx) => {
      const nip = normalizeNip(ctx.value());
      return isValidNip(nip) ? `${nip}/${config.date ?? todayInPoland()}` : undefined;
    },
    factory: (params) =>
      resource({
        params,
        loader: async ({ params: key, abortSignal }) => {
          const [nip, date] = key.split('/');
          const entity = await client.find(nip, date);
          if (entity && !abortSignal.aborted) {
            config.onResult?.(entity);
          }
          return entity;
        },
      }),
    onSuccess: (entity: VatEntity | null, ctx) => {
      if (!entity) {
        return createError({ kind: PolishErrorKind.VatNotFound }, config, ctx);
      }
      const { statusVat } = entity;
      return config.requireActive && statusVat !== 'Czynny'
        ? createError({ kind: PolishErrorKind.VatInactive, statusVat }, config, ctx)
        : undefined;
    },
    onError: (_, ctx) =>
      config.ignoreUnavailable
        ? undefined
        : createError({ kind: PolishErrorKind.VatUnavailable }, config, ctx),
  });
}

function todayInPoland(): string {
  // The Swedish locale formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date());
}
