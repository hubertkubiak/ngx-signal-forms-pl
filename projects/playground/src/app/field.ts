import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import type { Example } from './examples';

/** One labelled input with its errors, example buttons and the code that validates it. */
@Component({
  selector: 'app-field',
  imports: [FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="field">
      <span class="label">
        {{ label() }}
        @if (hint()) {
          <span class="muted">({{ hint() }})</span>
        }
      </span>
      <input
        type="text"
        autocomplete="off"
        spellcheck="false"
        [formField]="field()"
        [placeholder]="placeholder()"
        [class.ok]="state() === 'ok'"
        [class.bad]="state() === 'bad'"
        [attr.aria-describedby]="id() + '-info'"
      />
    </label>
    <div [id]="id() + '-info'" aria-live="polite">
      @if (field()().pending()) {
        <p class="info">Checking…</p>
      }
      @if (state() === 'bad') {
        @for (error of field()().errors(); track error.kind) {
          <p class="error">{{ error.message }}</p>
        }
      }
      <ng-content />
    </div>
    <div class="row">
      <button type="button" class="chip" (click)="fill(example().valid())">Valid example</button>
      <button type="button" class="chip" (click)="fill(example().invalid())">
        Invalid example
      </button>
    </div>
    <pre><code>{{ example().code }}</code></pre>
  `,
})
export class Field {
  readonly field = input.required<FieldTree<string>>();
  readonly label = input.required<string>();
  readonly hint = input('');
  readonly placeholder = input('');
  readonly example = input.required<Example>();

  protected readonly id = computed(() => this.field()().name());

  protected readonly state = computed(() => {
    const field = this.field()();
    if (!field.touched() && !field.dirty()) {
      return 'untouched';
    }
    return field.invalid() ? 'bad' : field.valid() && field.value() ? 'ok' : 'untouched';
  });

  protected fill(value: string): void {
    this.field()().value.set(value);
    this.field()().markAsTouched();
  }
}
