import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent (layout)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
  });

  it('renders topbar, sidebar, content and footer', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('nns-topbar')?.textContent).toContain('NextNStream');
    expect(el.querySelectorAll('nns-sidebar a').length).toBe(4); // Home, Score Manager, Observability, Contacts
    expect(el.querySelector('main router-outlet')).toBeTruthy();
    expect(el.querySelector('nns-footer')).toBeTruthy();
  });

  it('starts with the menu closed and opens it with the burger button', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(fixture.componentInstance.sidebarCollapsed()).toBe(true);
    expect(el.querySelector('.layout')?.classList).toContain('collapsed');
    expect(el.querySelector('nns-sidebar .label')).toBeNull();

    (el.querySelector('.burger') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(fixture.componentInstance.sidebarCollapsed()).toBe(false);
    expect(el.querySelector('.layout')?.classList).not.toContain('collapsed');
    expect(el.querySelectorAll('nns-sidebar .label').length).toBe(4);
  });
});
