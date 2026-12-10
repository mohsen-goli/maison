import type { GarmentCategory, GarmentSize } from './product';

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  category: GarmentCategory;
  variantId: string;
  name: string;
  price: number;
  size: GarmentSize;
  colorName: string;
  colorHex: string;
  quantity: number;
  image?: string;
}

export interface CheckoutFormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  shippingMethod: 'standard' | 'express' | 'atelier';
  notes: string;
}
