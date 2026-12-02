import { Component } from '@angular/core';

/**
 * Diagram of how data moves in NextNStream:
 * Frontend (Next) → Cloud / Backend (Stream) → Database.
 * The database is deliberately generic: the storage technology may change.
 */
@Component({
  selector: 'nns-flow-diagram',
  templateUrl: './flow-diagram.component.html',
  styleUrl: './flow-diagram.component.css',
})
export class FlowDiagramComponent {}
