import { ChangeDetectionStrategy, Component, computed, effect, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { parsePesel, toIsoDate } from 'ngx-signal-forms-pl';
import { getBankFromNrb } from 'ngx-signal-forms-pl/banks';
import type { VatEntity } from 'ngx-signal-forms-pl/vat';
import { CUSTOMER_EXAMPLES } from './examples';
import { Field } from './field';
import type { Customer } from './model';

@Component({
  selector: 'app-customer',
  imports: [Field, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './customer.html',
})
export class CustomerForm {
  readonly form = input.required<FieldTree<Customer>>();
  readonly company = input<VatEntity | null>(null);

  protected readonly examples = CUSTOMER_EXAMPLES;
  protected readonly isPerson = computed(() => this.form().type().value() === 'person');
  protected readonly bank = computed(() => getBankFromNrb(this.form().nrb().value()));

  constructor() {
    // Fill in the date of birth and sex as soon as the PESEL is correct.
    effect(() => {
      const info = parsePesel(this.form().pesel().value());
      if (info) {
        this.form().birthDate().value.set(toIsoDate(info.birthDate));
        this.form().sex().value.set(info.sex);
      }
    });
  }
}
