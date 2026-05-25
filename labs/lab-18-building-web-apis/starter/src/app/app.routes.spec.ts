import { routes } from './app.routes';
import { AdminGuard } from './admin.guard';
import { ProductResolver } from './product.resolver';

const findRoute = (path: string) => routes.find((route) => route.path === path);

describe('app.routes (Lab TODO)', () => {
  it('wires ProductResolver for /products/:id', () => {
    const route = findRoute('products/:id');
    expect(route?.resolve?.['product']).toBe(ProductResolver);
  });

  it('protects admin route with AdminGuard', () => {
    const route = findRoute('admin');
    const candidates = route?.canMatch
      ? Array.isArray(route.canMatch)
        ? route.canMatch
        : [route.canMatch]
      : [];

    expect(candidates.length).toBeGreaterThan(0);
    expect(candidates).toContain(AdminGuard as any);
  });
});
