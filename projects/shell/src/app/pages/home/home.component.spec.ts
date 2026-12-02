import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('explains the two halves: Next (Generative AI) and Stream (cloud data)', async () => {
    const el = await render();

    expect(el.querySelector('h1')?.textContent).toBe('NextNStream');
    expect(el.querySelector('.pillar.next')?.textContent).toContain('Generative AI');
    expect(el.querySelector('.pillar.stream')?.textContent).toContain('Cloud');
  });

  it('shows the Score Manager preview with its technology stack and a link to it', async () => {
    const el = await render();
    const showcase = el.querySelector('nns-product-showcase')!;

    expect(showcase.querySelector('h3')?.textContent).toBe('Score Manager');
    expect(showcase.querySelectorAll('.group').length).toBe(3);
    expect(showcase.textContent).toContain('Spring Boot 4.2');
    expect(showcase.textContent).toContain('MongoDB Atlas');
    expect(showcase.querySelector('a.primary')?.getAttribute('href')).toBe('/score-manager');
  });
});
