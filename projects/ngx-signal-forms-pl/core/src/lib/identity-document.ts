import { compact } from './internal';

/**
 * Letters count as A=10 … Z=35. The check digit has weight 9, which equals -1 modulo 10,
 * so a valid number gives a sum divisible by 10.
 * Source: ICAO-style 7-3-1 weights, described at
 * https://pl.wikipedia.org/wiki/Dow%C3%B3d_osobisty and
 * http://www.algorytm.org/numery-identyfikacyjne/numer-dowodu-osobistego.html
 */
const ID_CARD_WEIGHTS = [7, 3, 1, 9, 7, 3, 1, 7, 3];
const PASSPORT_WEIGHTS = [7, 3, 9, 1, 7, 3, 1, 7, 3];

/**
 * Checks a Polish identity card number: 3 letters, 6 digits, check digit in 4th position.
 * Spaces and letter case are ignored.
 *
 * @example
 * isValidIdCard('ABA 300000'); // true
 */
export function isValidIdCard(value: string | null | undefined): boolean {
  const number = compact(value).toUpperCase();
  return /^[A-Z]{3}\d{6}$/.test(number) && hasValidSum(number, ID_CARD_WEIGHTS);
}

/**
 * Checks a Polish passport number: 2 letters, 7 digits, check digit in 3rd position.
 * Spaces and letter case are ignored.
 *
 * @example
 * isValidPassport('EA 0000001'); // false
 */
export function isValidPassport(value: string | null | undefined): boolean {
  const number = compact(value).toUpperCase();
  return /^[A-Z]{2}\d{7}$/.test(number) && hasValidSum(number, PASSPORT_WEIGHTS);
}

function hasValidSum(number: string, weights: readonly number[]): boolean {
  const sum = weights.reduce((total, weight, i) => total + parseInt(number[i], 36) * weight, 0);
  return sum % 10 === 0;
}
