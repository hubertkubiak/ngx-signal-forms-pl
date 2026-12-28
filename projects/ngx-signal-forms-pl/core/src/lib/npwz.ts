import { weightedSum } from './internal';

/**
 * Checks the licence number (NPWZ) of a **doctor or dentist**: 7 digits, of which the first is
 * the check digit and is never 0. Nurses, midwives, pharmacists and other professions use
 * different formats, which this function does not support.
 *
 * Source: Supreme Medical Chamber (NIL),
 * https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/zasady-weryfikowania-nr-prawa-wykonywania-zawodu
 *
 * @example
 * isValidNpwz('5425740'); // true (the example published by NIL)
 */
export function isValidNpwz(value: string | null | undefined): boolean {
  const npwz = (value ?? '').trim();
  return (
    /^[1-9]\d{6}$/.test(npwz) &&
    weightedSum(npwz.slice(1), [1, 2, 3, 4, 5, 6]) % 11 === Number(npwz[0])
  );
}
