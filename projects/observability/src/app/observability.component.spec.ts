import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ObservabilityComponent } from './observability.component';
import { MONITORED_PRODUCTS } from './observability';

describe('ObservabilityComponent', () => {
  async function render(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [ObservabilityComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(ObservabilityComponent);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('explains what is monitored from the outside and from the inside', async () => {
    const el = await render();
    const titles = [...el.querySelectorAll('.pillar h2')].map((h) => h.textContent?.trim());

    expect(titles).toEqual(['Uptime checks', 'Application metrics']);
  });

  it('shows one card per monitored product, Score Manager first', async () => {
    const el = await render();
    const products = el.querySelectorAll('.product');

    expect(products.length).toBe(MONITORED_PRODUCTS.length);
    expect(products[0].querySelector('h3')?.textContent).toContain('Score Manager');
  });

  it('links Score Manager to its public Grafana dashboard, in a new tab', async () => {
    const el = await render();
    const link = el.querySelector('.product .link')!;

    expect(link.getAttribute('href')).toBe(
      'https://mightycab57.grafana.net/public-dashboards/5832dadbf77d449999577bcacc10faa3',
    );
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener');
    expect(link.querySelector('.tool')?.textContent).toBe('Grafana');
  });
});
