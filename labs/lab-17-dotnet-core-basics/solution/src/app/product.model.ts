export interface Product {
  id: number;
  name: string;
  price: number;
  inventory: number;
  category: 'hardware' | 'software' | 'accessory';
}

export interface CartEntry {
  product: Product;
  quantity: number;
}
