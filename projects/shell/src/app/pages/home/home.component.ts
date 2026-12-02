import { Component } from '@angular/core';
import { PRODUCTS } from './products';
import { ProductShowcaseComponent } from './product-showcase/product-showcase.component';
import { FlowDiagramComponent } from './flow-diagram/flow-diagram.component';

@Component({
  selector: 'nns-home',
  imports: [ProductShowcaseComponent, FlowDiagramComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  readonly products = PRODUCTS;
}
