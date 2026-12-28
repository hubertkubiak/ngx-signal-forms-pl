import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import type { VatEntity } from 'ngx-signal-forms-pl/vat';
import { normalizeNip } from 'ngx-signal-forms-pl/core';
import { messagesLanguage } from './app.config';
import { CustomerForm } from './customer';
import { CUSTOMER_EXAMPLES, DOCTOR_EXAMPLES, type Example, VEHICLE_EXAMPLES } from './examples';
import { Field } from './field';
import { createForm, EMPTY_MODEL, type Model } from './model';

const TABS = [
  { id: 'customer', label: 'Customer' },
  { id: 'vehicle', label: 'Vehicle and property' },
  { id: 'doctor', label: 'Doctor' },
] as const;

type Tab = (typeof TABS)[number]['id'];

@Component({
  selector: 'app-root',
  imports: [CustomerForm, Field],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
})
export class App {
  protected readonly tabs = TABS;
  protected readonly tab = signal<Tab>('customer');
  protected readonly language = messagesLanguage;
  protected readonly vehicleExamples = VEHICLE_EXAMPLES;
  protected readonly doctorExamples = DOCTOR_EXAMPLES;

  protected readonly form = createForm(signal<Model>(structuredClone(EMPTY_MODEL)), (entity) =>
    this.vatEntity.set(entity),
  );

  private readonly vatEntity = signal<VatEntity | null>(null);
  /** Only while the NIP it was found for is still in the field. */
  protected readonly company = computed(() => {
    const entity = this.vatEntity();
    return entity?.nip === normalizeNip(this.form.customer.nip().value()) ? entity : null;
  });

  protected readonly state = computed(() => this.form[this.tab()]());
  protected readonly errors = computed(() =>
    this.state()
      .errorSummary()
      .map((error) => ({
        field: error.fieldTree().name().split('.').at(-1),
        kind: error.kind,
        message: error.message,
      })),
  );

  constructor() {
    this.readUrl();
  }

  protected fillAll(kind: 'valid' | 'invalid'): void {
    const examples: Record<Tab, Record<string, Example>> = {
      customer: CUSTOMER_EXAMPLES,
      vehicle: VEHICLE_EXAMPLES,
      doctor: DOCTOR_EXAMPLES,
    };
    for (const [name, example] of Object.entries(examples[this.tab()])) {
      const field = this.stringField(this.tab(), name)!;
      field().value.set(example[kind]());
      field().markAsTouched();
    }
  }

  protected clear(): void {
    const { type } = this.form.customer().value();
    this.form().reset(structuredClone(EMPTY_MODEL));
    this.form.customer.type().value.set(type);
  }

  /** Links can open a tab and fill in fields: `?tab=doctor&npwz=5425740`. */
  private readUrl(): void {
    const params = new URLSearchParams(location.search);
    const tab = TABS.find(({ id }) => id === params.get('tab'))?.id;
    if (tab) {
      this.tab.set(tab);
    }
    if (params.get('lang') === 'en') {
      this.language.set('en');
    }
    if (params.has('nip')) {
      this.form.customer.type().value.set('company');
    }
    for (const [name, value] of params) {
      const field = this.stringField(this.tab(), name);
      field?.().value.set(value);
      field?.().markAsTouched();
    }
  }

  private stringField(tab: Tab, name: string): FieldTree<string> | undefined {
    const examples = { ...CUSTOMER_EXAMPLES, ...VEHICLE_EXAMPLES, ...DOCTOR_EXAMPLES };
    const fields = this.form[tab] as unknown as Record<string, FieldTree<string> | undefined>;
    return Object.hasOwn(examples, name) ? fields[name] : undefined;
  }
}
