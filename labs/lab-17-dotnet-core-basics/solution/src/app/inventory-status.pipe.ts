import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'inventoryStatus',
  standalone: true
})
export class InventoryStatusPipe implements PipeTransform {
  transform(inventory: number): string {
    if (inventory <= 0) {
      return 'Out of stock';
    }

    if (inventory < 5) {
      return `Low stock – ${inventory} left`;
    }

    return 'In stock';
  }
}
