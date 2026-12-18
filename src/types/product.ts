export type GarmentCategory =
  | 'T-Shirts'
  | 'Shirts'
  | 'Sweatshirts'
  | 'Hoodies'
  | 'Jackets'
  | 'Coats'
  | 'Trousers'
  | 'Footwear'
  | 'Accessories';

export type ShowroomCategory =
  | 'Tops'
  | 'Bottoms'
  | 'Outerwear'
  | 'Footwear'
  | 'Accessories';

export type GarmentSize =
  | 'S'
  | 'M'
  | 'L'
  | 'XL'
  | 'One Size'
  | '40'
  | '41'
  | '42'
  | '43'
  | '44';

export type AccessorySlot = 'watch' | 'sunglasses' | 'belt' | 'bag' | 'cap';

export type GarmentSilhouette =
  | 'crew-tee'
  | 'ringer-tee'
  | 'sweatshirt'
  | 'linen-shirt'
  | 'hoodie'
  | 'tailored-jacket'
  | 'blazer'
  | 'overcoat'
  | 'trousers'
  | 'sneakers'
  | 'loafers'
  | 'leather-shoes'
  | 'belt'
  | 'watch'
  | 'sunglasses'
  | 'bag'
  | 'cap';

export interface ProductColor {
  id?: string;
  name: string;
  hex: string;
}

export interface ProductColorVariant {
  id: string;
  name: string;
  hex: string;
  modelImage?: string;
  productImage: string;
  hasVerifiedModelImage: boolean;
  imagePosition?: string;
  imageScale?: number;
  imageOrigin?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: GarmentCategory;
  collection: 'Atelier Essentials' | 'Architectural Tailoring' | 'Nocturne Capsule';
  silhouette: GarmentSilhouette;
  accessorySlot?: AccessorySlot;
  primaryColorHex: string;
  image: string;
  imagePosition?: string;
  imageScale?: number;
  imageOrigin?: string;
  modelImage?: string;
  variants: ProductColorVariant[];
  availableColors: ProductColor[];
  galleryImages: string[];
  availableSizes: GarmentSize[];
  stockStatus: 'In Stock' | 'Limited Run' | 'Atelier Made';
  material: string;
  careNote: string;
  fitNote: string;
  featured: boolean;
  showroomCategory?: ShowroomCategory;
  showroomOrder?: number;
}
