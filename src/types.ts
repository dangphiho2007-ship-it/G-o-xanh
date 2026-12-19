export type ProductCategory =
  | 'All'
  | 'Classic Bowls'
  | 'Large Soup Bowls'
  | 'Planters'
  | 'Accessories';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  price: number;
  image: string;
  imageAlt: string;
  shortTag?: string;
  dimensions: string;
  weight: string;
  capacity?: string;
  material: string;
  description: string;
  careInstructions: string[];
  ecoImpact: string;
  customizable?: boolean;
  defaultBowlSize?: BowlSizeId;
}

export type BowlSizeId = 'small' | 'medium' | 'large';

export interface BowlSizeOption {
  id: BowlSizeId;
  label: string;
  diameterCm: number;
  radiusCm: number;
  capacityMl: number;
  basePrice: number;
  /** Visual scale relative to the Large bowl on the canvas */
  visualScale: number;
}

export type EngravingFontId = 'script' | 'sans' | 'serif';

export type EngravingPosition = 'rim-top' | 'rim-bottom' | 'center';

export type ImageBlendMode = 'multiply' | 'overlay' | 'source-over';

export type LogoPlacement = 'inside' | 'side';

export type EngravingColor = 'gold' | 'dark';

export interface CustomBowlMeta {
  sizeId: BowlSizeId;
  sizeLabel: string;
  diameterCm: number;
  radiusCm: number;
  basePrice: number;
  imageInlayFee: number;
  engravingFee: number;
  hasCustomImage: boolean;
  uploadedImageName?: string;
  logoPlacement?: LogoPlacement;
  logoPlacementLabel?: string;
  engravingText: string;
  engravingFontId?: EngravingFontId;
  engravingFontLabel: string;
  engravingPositionId?: EngravingPosition;
  engravingPositionLabel: string;
  engravingColor?: EngravingColor;
  blendMode: ImageBlendMode;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
  thumbnail: string;
  isCustom?: boolean;
  customMeta?: CustomBowlMeta;
}
