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
});
