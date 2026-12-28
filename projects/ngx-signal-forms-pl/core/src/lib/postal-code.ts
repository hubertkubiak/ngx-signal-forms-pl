export interface PostalCodeOptions {
  /** Accept `00950` as well as `00-950`. Default: `false`. */
  allowWithoutDash?: boolean;
}

/**
 * Checks the format of a Polish postal code (`00-000`). Does not check that the code is in use.
 *
 * @example
 * isValidPostalCode('00-950'); // true
 * isValidPostalCode('00950'); // false
 * isValidPostalCode('00950', { allowWithoutDash: true }); // true
 */
export function isValidPostalCode(
  value: string | null | undefined,
  options: PostalCodeOptions = {},
): boolean {
  const pattern = options.allowWithoutDash ? /^\d{2}-?\d{3}$/ : /^\d{2}-\d{3}$/;
  return pattern.test((value ?? '').trim());
}
