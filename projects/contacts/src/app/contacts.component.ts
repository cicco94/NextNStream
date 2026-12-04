import { Component, signal } from '@angular/core';
import { COFFEE, CONTACTS, Contact, formatIban } from './contacts';

/** Main page of the contacts micro-frontend. */
@Component({
  selector: 'ct-contacts',
  templateUrl: './contacts.component.html',
  styleUrl: './contacts.component.css',
})
export class ContactsComponent {
  readonly contacts = CONTACTS;
  readonly coffee = COFFEE;
  readonly iban = formatIban(COFFEE.bankTransfer.iban);
  /** Label of what was just copied (a contact, or 'IBAN'), to show "Copied!" for a moment */
  readonly copied = signal<string | null>(null);

  isExternal(contact: Contact): boolean {
    return contact.href.startsWith('http');
  }

  copy(contact: Contact): Promise<void> {
    return this.copyText(contact.label, contact.copy);
  }

  async copyText(label: string, text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(label);
      setTimeout(() => this.copied.set(null), 1500);
    } catch {
      // Clipboard not available (e.g. not HTTPS): the link still works
    }
  }
}
