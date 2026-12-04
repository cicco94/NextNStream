import { Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { TopbarComponent } from './layout/topbar/topbar.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { FooterComponent } from './layout/footer/footer.component';
import { MENU } from './menu';
import { AdSlotComponent } from './ads/ad-slot.component';

/** Same breakpoint as the @media rules in app.component.css */
const MOBILE_QUERY = '(max-width: 768px)';

function isMobile(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(MOBILE_QUERY).matches;
}

@Component({
  selector: 'nns-root',
  imports: [RouterOutlet, TopbarComponent, SidebarComponent, FooterComponent, AdSlotComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly menu = MENU;
  /** The menu starts closed (icons only) on every screen; ☰ opens it */
  readonly sidebarCollapsed = signal(true);

  constructor() {
    // On phones the open menu covers the page: close it after choosing a page
    const subscription = inject(Router).events.subscribe((event) => {
      if (event instanceof NavigationEnd && isMobile()) {
        this.sidebarCollapsed.set(true);
      }
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
  }

  closeSidebar(): void {
    this.sidebarCollapsed.set(true);
  }
}
