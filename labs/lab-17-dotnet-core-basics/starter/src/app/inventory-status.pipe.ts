import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'inventoryStatus',
  standalone: true
})
export class InventoryStatusPipe implements PipeTransform {
  transform(inventory: number): string {
    // TODO: return friendly status text based on remaining inventory
    // e.g., "Low stock – 2 left" for inventory < 5
    return 'TODO';
  }
}
