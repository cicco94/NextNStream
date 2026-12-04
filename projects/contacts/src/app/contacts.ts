export interface Contact {
  label: string;
  icon: string;
  /** Text shown on the card */
  value: string;
  /** What happens on click: call, write an email, open a profile */
  href: string;
  /** Text copied by the "Copy" button */
  copy: string;
}

/** Contacts of the NextNStream author. Edit here to change what the page shows. */
export const CONTACTS: Contact[] = [
  { label: 'Mobile', icon: '📱', value: '+39 3517055908', href: 'tel:+393517055908', copy: '+393517055908' },
  {
    label: 'Email',
    icon: '✉️',
    value: 'ciccottandrea@gmail.com',
    href: 'mailto:ciccottandrea@gmail.com',
    copy: 'ciccottandrea@gmail.com',
  },
  {
    label: 'LinkedIn',
    icon: '💼',
    value: 'linkedin.com/in/ciccottandrea',
    href: 'https://www.linkedin.com/in/ciccottandrea',
    copy: 'https://www.linkedin.com/in/ciccottandrea',
  },
  {
    label: 'GitHub',
    icon: '🐙',
    value: 'github.com/cicco94',
    href: 'https://github.com/cicco94',
    copy: 'https://github.com/cicco94',
  },
];

/**
 * "Buy me a coffee". Payments happen entirely on PayPal / in the payer's banking app:
 * the site only shows links and the IBAN, no payment data goes through NextNStream.
 * Three separate ways: PayPal, Revolut (revolut.me link) and a plain SEPA bank transfer (IBAN).
 */
export const COFFEE = {
  amount: '€2',
  paypal: {
    // paypal.me/<user>/<amount><currency> opens PayPal with the amount already filled in
    url: 'https://paypal.me/AndreaCiccotta/2EUR',
    display: 'paypal.me/AndreaCiccotta',
  },
  revolut: {
    // revolut.me/<revtag> opens the Revolut app (or a web page to pay by card / Apple Pay).
    // The payer types the amount: personal revolut.me links can't pre-fill it.
    url: 'https://revolut.me/andreal3nj',
    display: '@andreal3nj',
  },
  bankTransfer: {
    bank: 'Revolut',
    holder: 'Andrea Ciccotta',
    iban: 'IT24V0366901600545662886013',
    reference: 'A coffee for NextNStream',
  },
};

/** "IT24V0366901600545662886013" → "IT24 V036 6901 6005 4566 2886 013" (easier to read and check) */
export function formatIban(iban: string): string {
  return iban.replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim();
}
