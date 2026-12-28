import type { ReadonlyFieldState } from '@angular/forms/signals';
import type { PolishErrorKind } from './messages';

/**
 * Tells whether a field has an error of the given kind. Unlike `field().getError('…')`,
 * a typo in the kind is a compilation error.
 *
 * @example
 * hasPolishError(this.form.pesel, PolishErrorKind.Pesel);
 */
export function hasPolishError(
  field: () => Pick<ReadonlyFieldState<unknown>, 'errors'>,
  kind: PolishErrorKind,
): boolean {
  return field()
    .errors()
    .some((error) => error.kind === kind);
}
