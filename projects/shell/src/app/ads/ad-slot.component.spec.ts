import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { AdSlotComponent } from './ad-slot.component';
import { ADSENSE_CONFIG, AdSenseConfig } from './adsense.config';

describe('AdSlotComponent (Google AdSense)', () => {
  async function render(config: AdSenseConfig) {
    await TestBed.configureTestingModule({
      imports: [AdSlotComponent],
      providers: [provideZonelessChangeDetection(), { provide: ADSENSE_CONFIG, useValue: config }],
    }).compileComponents();
    const fixture = TestBed.createComponent(AdSlotComponent);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => {
    document.getElementById('adsense-script')?.remove();
    delete (window as unknown as { adsbygoogle?: unknown }).adsbygoogle;
  });

  it('shows nothing and loads nothing while AdSense is not configured', async () => {
    const el = await render({ client: '', slot: '' });

    expect(el.querySelector('ins')).toBeNull();
    expect(document.getElementById('adsense-script')).toBeNull();
  });

  it('shows one labelled ad and loads the AdSense script once configured', async () => {
    const el = await render({ client: 'ca-pub-1234567890123456', slot: '987654321' });
    const ins = el.querySelector('ins.adsbygoogle')!;

    expect(el.querySelector('.ad-label')?.textContent).toBe('Advertisement');
    expect(ins.getAttribute('data-ad-client')).toBe('ca-pub-1234567890123456');
    expect(ins.getAttribute('data-ad-slot')).toBe('987654321');
    expect((document.getElementById('adsense-script') as HTMLScriptElement).src).toContain(
      'adsbygoogle.js?client=ca-pub-1234567890123456',
    );
    expect((window as unknown as { adsbygoogle: unknown[] }).adsbygoogle).toHaveLength(1);
  });
});
