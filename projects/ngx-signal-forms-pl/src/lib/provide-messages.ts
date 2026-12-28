import { computed, isSignal, type Provider, type Signal } from '@angular/core';
import {
  EN_MESSAGES,
  PL_MESSAGES,
  POLISH_FORMS_MESSAGES,
  type PolishFormsMessages,
} from './messages';

/** Built-in language or a complete set of your own messages. */
export type PolishFormsMessagesSource = 'pl' | 'en' | PolishFormsMessages;

/**
 * Sets the messages of all validators. Without it they are in Polish. Pass a signal to change
 * the language at runtime.
 *
 * @example
 * providers: [providePolishFormsMessages('en')]
 *
 * @example
 * providers: [providePolishFormsMessages({ ...PL_MESSAGES, 'pl.nip': 'Sprawdź NIP' })]
 */
export function providePolishFormsMessages(
  source: PolishFormsMessagesSource | Signal<PolishFormsMessagesSource>,
): Provider {
  return {
    provide: POLISH_FORMS_MESSAGES,
    useFactory: () =>
      computed(() => {
        const messages = isSignal(source) ? source() : source;
        return messages === 'pl' ? PL_MESSAGES : messages === 'en' ? EN_MESSAGES : messages;
      }),
  };
}
