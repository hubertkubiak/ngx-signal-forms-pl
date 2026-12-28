import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken, type Provider } from '@angular/core';
import { type EntityResponseDto, toVatEntity, type VatEntity } from './vat-entity';

export interface VatWhitelistConfig {
  /** Address of the API or of your proxy, without a trailing slash. */
  baseUrl: string;
}

const VAT_WHITELIST_CONFIG = new InjectionToken<VatWhitelistConfig>('VAT_WHITELIST_CONFIG', {
  providedIn: 'root',
  factory: () => ({ baseUrl: 'https://wykazpodatnikowvat.mf.gov.pl/api' }),
});

/**
 * Changes the address of the VAT white list API, e.g. to a proxy on your backend.
 * Without it the browser calls the Ministry of Finance directly.
 *
 * @example
 * providers: [provideVatWhitelist({ baseUrl: '/api/vat' })]
 * // GET /api/vat/search/nip/1234563218?date=2026-12-28
 */
export function provideVatWhitelist(config: VatWhitelistConfig): Provider {
  return { provide: VAT_WHITELIST_CONFIG, useValue: config };
}

/** Searches the white list and remembers the answers, because the daily limit is 100 searches. */
@Injectable({ providedIn: 'root' })
export class VatClient {
  private readonly http = inject(HttpClient);
  private readonly config = inject(VAT_WHITELIST_CONFIG);
  private readonly cache = new Map<string, Promise<VatEntity | null>>();

  /** Resolves with `null` when the NIP is not on the list. Failed requests are not cached. */
  find(nip: string, date: string): Promise<VatEntity | null> {
    const key = `${nip}/${date}`;
    let result = this.cache.get(key);
    if (!result) {
      result = this.request(nip, date);
      this.cache.set(key, result);
      result.catch(() => this.cache.delete(key));
    }
    return result;
  }

  private request(nip: string, date: string): Promise<VatEntity | null> {
    return new Promise((resolve, reject) => {
      this.http
        .get<EntityResponseDto>(`${this.config.baseUrl}/search/nip/${nip}`, { params: { date } })
        .subscribe({
          next: ({ result }) => resolve(result.subject && toVatEntity(result.subject, nip)),
          error: reject,
        });
    });
  }
}
