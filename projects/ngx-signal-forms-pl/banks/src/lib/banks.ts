import { isValidNrb } from 'ngx-signal-forms-pl/core';
import { BANKS } from './banks.data';

export interface BankInfo {
  /** Name of the bank or another institution that keeps accounts. */
  name: string;
  /** Settlement number: digits 3-10 of the account number. */
  settlementNumber: string;
}

let names: Map<string, string> | undefined;

/**
 * Finds the bank that keeps an account. Accepts an NRB, also with spaces or the `PL` prefix.
 * Returns `null` when the number is invalid or the bank is unknown.
 *
 * The data comes from Narodowy Bank Polski and is updated with new versions of this package.
 * Banks merge and change names, so treat the result as information only.
 *
 * @example
 * getBankFromNrb('24 1020 0000 0000 0000 0000 0000');
 */
export function getBankFromNrb(value: string | null | undefined): BankInfo | null {
  const nrb = (value ?? '').replace(/[\s-]/g, '').replace(/^PL/i, '');
  if (!isValidNrb(nrb)) {
    return null;
  }
  const settlementNumber = nrb.slice(2, 10);
  names ??= parseBanks();
  // A few banks use single settlement numbers within an identifier of another bank.
  const name = names.get(settlementNumber) ?? names.get(settlementNumber.slice(0, 4));
  return name ? { name, settlementNumber } : null;
}

function parseBanks(): Map<string, string> {
  return new Map(
    BANKS.split('\n').flatMap((line) => {
      const [ids] = /^[\d ]+/.exec(line)!;
      const name = line.slice(ids.length);
      return ids
        .trim()
        .split(' ')
        .map((id) => [id, name] as const);
    }),
  );
}
