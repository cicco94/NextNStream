import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ContactsComponent } from './contacts.component';

describe('ContactsComponent', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [ContactsComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(ContactsComponent);
    await fixture.whenStable();
    return fixture;
  }

  it('shows mobile, email, LinkedIn and GitHub with working links', async () => {
    const el: HTMLElement = (await render()).nativeElement;
    const links = [...el.querySelectorAll('.card a')].map((a) => a.getAttribute('href'));

    expect(links).toEqual([
      'tel:+393517055908',
      'mailto:ciccottandrea@gmail.com',
      'https://www.linkedin.com/in/ciccottandrea',
      'https://github.com/cicco94',
    ]);
    expect(el.textContent).toContain('+39 3517055908');
  });

  it('opens web profiles in a new tab, but not phone and email', async () => {
    const el: HTMLElement = (await render()).nativeElement;
    const targets = [...el.querySelectorAll('.card a')].map((a) => a.getAttribute('target'));

    expect(targets).toEqual([null, null, '_blank', '_blank']);
  });

  it('copies a contact and shows "Copied!"', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const fixture = await render();
    const el: HTMLElement = fixture.nativeElement;

    (el.querySelectorAll('.card button')[1] as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve)); // let the clipboard promise resolve
    await fixture.whenStable();

    expect(writeText).toHaveBeenCalledWith('ciccottandrea@gmail.com');
    expect(el.querySelectorAll('.card button')[1].textContent?.trim()).toBe('Copied!');
  });

  it('invites to buy a coffee with PayPal (€2 pre-filled) and shows the IBAN', async () => {
    const el: HTMLElement = (await render()).nativeElement;
    const paypal = el.querySelector('.coffee-paypal')!;

    expect(paypal.getAttribute('href')).toBe('https://paypal.me/AndreaCiccotta/2EUR');
    expect(paypal.getAttribute('target')).toBe('_blank');
    expect(el.querySelector('.iban')?.textContent).toBe('IT24 V036 6901 6005 4566 2886 013');
    expect(el.querySelector('.coffee-bank')?.textContent).toContain('Andrea Ciccotta');
  });

  it('offers Revolut as a separate option that opens revolut.me/andreal3nj', async () => {
    const el: HTMLElement = (await render()).nativeElement;
    const revolut = el.querySelector('.coffee-revolut')!;

    expect(revolut.getAttribute('href')).toBe('https://revolut.me/andreal3nj');
    expect(revolut.getAttribute('target')).toBe('_blank');
    expect(revolut.textContent).toContain('@andreal3nj');
    expect(el.querySelectorAll('.coffee-options > *').length).toBe(3);
  });

  it('copies the IBAN without spaces, ready for any banking app', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const fixture = await render();
    const el: HTMLElement = fixture.nativeElement;

    (el.querySelector('.copy-iban') as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();

    expect(writeText).toHaveBeenCalledWith('IT24V0366901600545662886013');
    expect(el.querySelector('.copy-iban')?.textContent?.trim()).toBe('Copied!');
  });
});
