import { InventoryStatusPipe } from './inventory-status.pipe';

describe('InventoryStatusPipe (Lab TODO)', () => {
  const pipe = new InventoryStatusPipe();

  it('labels low inventory', () => {
    expect(pipe.transform(2)).toContain('Low');
  });

  it('labels healthy inventory', () => {
    expect(pipe.transform(12)).toContain('In stock');
  });
});
