export interface MenuItem {
  label: string;
  icon: string;
  link: string;
}

/** Left menu entries. Add a line here when you add a new micro-frontend. */
export const MENU: MenuItem[] = [
  { label: 'Home', icon: '🏠', link: '/' },
  { label: 'Score Manager', icon: '🏆', link: '/score-manager' },
  { label: 'Observability', icon: '📈', link: '/observability' },
  { label: 'Contacts', icon: '✉️', link: '/contacts' },
];
