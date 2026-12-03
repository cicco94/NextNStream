import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DEFAULT_DESCRIPTION, SeoService, SITE_URL } from './seo.service';

@Component({ template: '' })
class PageComponent {}

describe('SeoService', () => {
  let router: Router;

  const meta = (selector: string) => document.head.querySelector(`meta[${selector}]`)?.getAttribute('content');
  const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: '', component: PageComponent, title: 'Home' },
          {
            path: 'score-manager',
            title: 'Score Manager · NextNStream',
            data: { description: 'Real-time game leaderboards.' },
            children: [{ path: '', component: PageComponent }],
          },
        ]),
      ],
    });
    router = TestBed.inject(Router);
    TestBed.inject(SeoService).start();
  });

  it('uses the default description and the home canonical on the home page', async () => {
    await router.navigateByUrl('/');

    expect(meta('name="description"')).toBe(DEFAULT_DESCRIPTION);
    expect(canonical()).toBe(`${SITE_URL}/`);
  });

  it("uses the page's own title, description and URL", async () => {
    await router.navigateByUrl('/score-manager?gameId=1');

    expect(meta('name="description"')).toBe('Real-time game leaderboards.');
    expect(meta('property="og:title"')).toBe('Score Manager · NextNStream');
    expect(meta('property="og:url"')).toBe(`${SITE_URL}/score-manager`);
    expect(canonical()).toBe(`${SITE_URL}/score-manager`);
  });
});
