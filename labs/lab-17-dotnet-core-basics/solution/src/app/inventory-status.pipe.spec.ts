import { InventoryStatusPipe } from './inventory-status.pipe';

describe('InventoryStatusPipe', () => {
  const pipe = new InventoryStatusPipe();

  it('labels low inventory', () => {
    expect(pipe.transform(2)).toBe('Low stock – 2 left');
  });

  it('labels healthy inventory', () => {
    expect(pipe.transform(12)).toBe('In stock');
  });

  it('labels out of stock', () => {
    expect(pipe.transform(0)).toBe('Out of stock');
  });
});
