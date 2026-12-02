import { Component, signal } from '@angular/core';
import { CONTACTS, Contact } from './contacts';

/** Main page of the contacts micro-frontend. */
@Component({
  selector: 'ct-contacts',
  templateUrl: './contacts.component.html',
  styleUrl: './contacts.component.css',
})
export class ContactsComponent {
  readonly contacts = CONTACTS;
  /** Label of the contact just copied, to show "Copied!" for a moment */
  readonly copied = signal<string | null>(null);

  isExternal(contact: Contact): boolean {
    return contact.href.startsWith('http');
  }

  async copy(contact: Contact): Promise<void> {
    try {
      await navigator.clipboard.writeText(contact.copy);
      this.copied.set(contact.label);
      setTimeout(() => this.copied.set(null), 1500);
    } catch {
      // Clipboard not available (e.g. not HTTPS): the link still works
    }
  }
}
