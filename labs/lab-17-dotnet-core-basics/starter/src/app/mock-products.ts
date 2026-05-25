import { Product } from './product.model';

export const MOCK_PRODUCTS: Product[] = [
  { id: 1, name: 'DevBoard Mini', price: 149, inventory: 12, category: 'hardware' },
  { id: 2, name: 'Latency Logger Pro', price: 89, inventory: 3, category: 'hardware' },
  { id: 3, name: 'Feature Flag Dashboard', price: 39, inventory: 18, category: 'software' },
  { id: 4, name: 'API Contract Linter', price: 59, inventory: 6, category: 'software' },
  { id: 5, name: 'Circuit Stickers Pack', price: 19, inventory: 25, category: 'accessory' },
  { id: 6, name: 'Observability Hoodie', price: 64, inventory: 4, category: 'accessory' }
];
