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
