import { Component } from '@angular/core';
import { MONITORED_PRODUCTS } from './observability';

/** Main page of the observability micro-frontend: what is monitored and the links to the live dashboards. */
@Component({
  selector: 'ob-observability',
  templateUrl: './observability.component.html',
  styleUrl: './observability.component.css',
})
export class ObservabilityComponent {
  readonly products = MONITORED_PRODUCTS;
}
