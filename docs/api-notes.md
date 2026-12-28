# Signal Forms API notes

What the library relies on, checked in the `.d.ts` files and sources of `@angular/forms` 22.3.4.

- **Validator options.** Built-in validators take `{ when, message }` or `{ when, error }`; `message` and `error` exclude each other. The type (`BaseValidatorConfig`) is not exported, so `PolishValidatorConfig` repeats it.
- **`when` in other rules.** `disabled()`, `hidden()` and `readonly()` take `{ when }`. Passing the function directly is deprecated.
- **Empty values.** Built-in validators skip `''`, `null`, `undefined`, `false` and `NaN`. Ours validate strings, so they skip the first three.
- **Injection context.** `form()` compiles the schema function inside `runInInjectionContext`, so `inject()` works there. It does not work inside the validation functions, so messages are injected while the schema is built.
- **Cross-field errors.** An error from `validateTree()` reaches only the field the rule is attached to and its descendants. It cannot target a sibling, so `peselMatches()` attaches `validate()` to the birth date and sex fields and reads the PESEL with `valueOf()`.
- **Finding an error.** `field().getError(kind)` returns an error by kind. `hasPolishError()` adds type checking of the kind.
- **Dates.** `<input type="date">` bound to a `Date | null` model uses `valueAsDate`, which is midnight **UTC**. That is why `parsePesel()` returns UTC midnight and `toIsoDate()` treats it separately.
- **Async validation.** `validateAsync()` and `validateHttp()` start only when the synchronous validators of the field pass. `onSuccess` runs inside a `computed`, so it must not write to signals.
- **Debounce.** `validateAsync({ debounce })` delays changes, but the initial value of a field is checked at once.
- **Builder.** Angular 22.3 deprecates the ng-packagr builder in favour of `@angular/build:library`. Entry points are the keys of `exports` in the library's `package.json`.
