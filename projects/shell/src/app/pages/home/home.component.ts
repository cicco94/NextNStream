import { Component } from '@angular/core';
import { PRODUCTS } from './products';
import { ProductShowcaseComponent } from './product-showcase/product-showcase.component';

@Component({
  selector: 'nns-home',
  imports: [ProductShowcaseComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  readonly products = PRODUCTS;
}
