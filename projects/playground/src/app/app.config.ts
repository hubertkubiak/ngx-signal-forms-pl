import { type ApplicationConfig, provideBrowserGlobalErrorListeners, signal } from '@angular/core';
import { type PolishFormsMessagesSource, providePolishFormsMessages } from 'ngx-signal-forms-pl';

/** Changed by the PL/EN switch; the messages in the form follow it. */
export const messagesLanguage = signal<PolishFormsMessagesSource>('pl');

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), providePolishFormsMessages(messagesLanguage)],
};
