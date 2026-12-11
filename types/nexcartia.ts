/**
 * Nexcartia Storefront Data Architecture & Shopify Schema Mapping
 * Framework-Agnostic Types for Next.js, Vite + React, and Shopify Theme Integration
 */

export type ProductCategory = 'pet' | 'smart-home' | 'travel-gear';
export type CategoryFilter = 'all' | ProductCategory;

export interface PetSpecs {
  sizeWeightRange: string;
  washableDurableMaterials: string;
  waterBatterySpecs: string;
}

export interface SmartHomeSpecs {
  connectivity: string; // e.g. "Wi-Fi, Matter, Thread, Zigbee"
  powerHubNotes: string;
  rangeCompatibility: string;
}

export interface TravelGearSpecs {
  capacityL: number;
  dimensionsWeight: string;
  carryOnWeatherNotes: string;
}

export type NexcartiaSpecs = PetSpecs | SmartHomeSpecs | TravelGearSpecs;

export interface NexcartiaVariantOption {
  id: string;
  name: string;
  value: string;
  swatchHex?: string;
  priceOffset?: number;
}

export interface NexcartiaVariant {
  id: string;
  title: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  available: boolean;
  options: Record<string, string>; // e.g., { color: 'Charcoal', size: 'Medium' }
  image?: string;
  swatchHex?: string;
  variantGid?: string; // Shopify GraphQL GID e.g. "gid://shopify/ProductVariant/123456"
}

export interface NexcartiaProduct {
  id: string;
  handle: string;
  title: string;
  category: ProductCategory;
  headline: string;
  subtitle: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  galleryImages: string[];
  benefits: string[];
  variants: NexcartiaVariant[];
  specs: NexcartiaSpecs;
  tags?: string[];
  // Shopify Theme & API Integration Fields
  productGid?: string; // Shopify GraphQL GID e.g. "gid://shopify/Product/123456"
  metafields?: Record<string, string | number | boolean | string[]>;
}

export interface NexcartiaCollection {
  id: string;
  handle: string;
  title: string;
  category: ProductCategory;
  description: string;
  image: string;
  productCount: number;
}

export interface CartItem {
  productId: string;
  variantId: string;
  handle: string;
  title: string;
  variantTitle: string;
  price: number;
  quantity: number;
  image: string;
  category: ProductCategory;
  options: Record<string, string>;
  shopifyVariantGid?: string;
}

export interface CartState {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
}

export interface ShopifyCheckoutInput {
  lineItems: Array<{
    variantId: string;
    quantity: number;
  }>;
}
