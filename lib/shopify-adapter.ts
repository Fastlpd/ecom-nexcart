/**
 * Nexcartia Shopify Adapter
 * Framework-agnostic data access layer with mock/local mode and TODO stubs for live Storefront API
 *
 * Usage:
 *   import { getProducts, getProductByHandle, getCollections, getCart, addToCart } from './lib/shopify-adapter';
 *
 * Environment:
 *   USE_MOCK_CATALOG=true  → Uses local mock data (default for local dev)
 *   USE_MOCK_CATALOG=false → Uses live Shopify Storefront API (requires SHOPIFY_STORE_DOMAIN, SHOPIFY_STOREFRONT_TOKEN)
 */

import type {
  NexcartiaProduct,
  NexcartiaVariant,
  NexcartiaCollection,
  CartItem,
  CartState,
  ShopifyCheckoutInput,
  ProductCategory,
  CategoryFilter
} from '../types/nexcartia';

import {
  NEXCARTIA_MOCK_PRODUCTS,
  NEXCARTIA_MOCK_COLLECTIONS,
  CATEGORIES
} from '../data/nexcartia-mock';

// ============================================================================
// Configuration
// ============================================================================

const USE_MOCK_CATALOG = process.env.USE_MOCK_CATALOG !== 'false'; // Default: true for local dev
const SHOPIFY_STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN;
const SHOPIFY_STOREFRONT_TOKEN = process.env.SHOPIFY_STOREFRONT_TOKEN;
const SHOPIFY_API_VERSION = '2024-07';

// ============================================================================
// Type Guards & Mappers (Shopify GraphQL → Nexcartia Types)
// ============================================================================

/**
 * Maps Shopify Storefront API Product to NexcartiaProduct
 * TODO: Implement when USE_MOCK_CATALOG=false
 */
function mapShopifyProductToNexcartia(shopifyProduct: any): NexcartiaProduct {
  // This is a stub for future Shopify integration
  // The actual mapping will depend on your Shopify metafield structure
  throw new Error('Live Shopify mapping not implemented yet. Set USE_MOCK_CATALOG=true for local development.');
}

/**
 * Maps Shopify Storefront API Collection to NexcartiaCollection
 */
function mapShopifyCollectionToNexcartia(shopifyCollection: any): NexcartiaCollection {
  throw new Error('Live Shopify mapping not implemented yet.');
}

/**
 * Maps Shopify Cart to CartState
 */
function mapShopifyCartToCartState(shopifyCart: any): CartState {
  throw new Error('Live Shopify cart mapping not implemented yet.');
}

// ============================================================================
// Mock Data Access (Local Development)
// ============================================================================

/**
 * Get all products, optionally filtered by category
 */
export async function getProducts(category?: CategoryFilter): Promise<NexcartiaProduct[]> {
  if (USE_MOCK_CATALOG) {
    let products = [...NEXCARTIA_MOCK_PRODUCTS];
    if (category && category !== 'all') {
      products = products.filter(p => p.category === category);
    }
    // Simulate network delay
    await new Promise(r => setTimeout(r, 50));
    return products;
  }

  // TODO: Live Shopify Storefront API query
  // const query = `...` (GraphQL for products with metafields)
  // const response = await shopifyFetch(query);
  // return response.data.products.edges.map(mapShopifyProductToNexcartia);
  throw new Error('Live Shopify not configured. Set USE_MOCK_CATALOG=true or configure Shopify credentials.');
}

/**
 * Get a single product by handle
 */
export async function getProductByHandle(handle: string): Promise<NexcartiaProduct | null> {
  if (USE_MOCK_CATALOG) {
    await new Promise(r => setTimeout(r, 30));
    return NEXCARTIA_MOCK_PRODUCTS.find(p => p.handle === handle) || null;
  }

  // TODO: Live Shopify Storefront API query by handle
  throw new Error('Live Shopify not configured.');
}

/**
 * Get product by ID (internal ID or Shopify GID)
 */
export async function getProductById(id: string): Promise<NexcartiaProduct | null> {
  if (USE_MOCK_CATALOG) {
    await new Promise(r => setTimeout(r, 30));
    return NEXCARTIA_MOCK_PRODUCTS.find(p => p.id === id || p.productGid === id) || null;
  }

  // TODO: Live Shopify Storefront API query by GID
  throw new Error('Live Shopify not configured.');
}

/**
 * Get all collections
 */
export async function getCollections(): Promise<NexcartiaCollection[]> {
  if (USE_MOCK_CATALOG) {
    await new Promise(r => setTimeout(r, 30));
    return [...NEXCARTIA_MOCK_COLLECTIONS];
  }

  // TODO: Live Shopify Storefront API query
  throw new Error('Live Shopify not configured.');
}

/**
 * Get collection by handle
 */
export async function getCollectionByHandle(handle: string): Promise<NexcartiaCollection | null> {
  if (USE_MOCK_CATALOG) {
    await new Promise(r => setTimeout(r, 30));
    return NEXCARTIA_MOCK_COLLECTIONS.find(c => c.handle === handle) || null;
  }

  throw new Error('Live Shopify not configured.');
}

/**
 * Get available category filters
 */
export async function getCategories(): Promise<{ id: string; label: string; handle: string }[]> {
  if (USE_MOCK_CATALOG) {
    return [...CATEGORIES];
  }

  // TODO: Could derive from Shopify collections or product tags
  throw new Error('Live Shopify not configured.');
}

/**
 * Search products by query string
 */
export async function searchProducts(query: string): Promise<NexcartiaProduct[]> {
  if (USE_MOCK_CATALOG) {
    await new Promise(r => setTimeout(r, 50));
    const lowerQuery = query.toLowerCase();
    return NEXCARTIA_MOCK_PRODUCTS.filter(p =>
      p.title.toLowerCase().includes(lowerQuery) ||
      p.description.toLowerCase().includes(lowerQuery) ||
      p.tags?.some(t => t.toLowerCase().includes(lowerQuery)) ||
      p.handle.toLowerCase().includes(lowerQuery)
    );
  }

  // TODO: Live Shopify Storefront API search
  throw new Error('Live Shopify not configured.');
}

// ============================================================================
// Cart Operations (Local State → Shopify Checkout Handoff)
// ============================================================================

/**
 * Local in-memory cart state (for mock mode)
 * In production, this would be replaced by Shopify Cart API
 */
let mockCartState: CartState = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  isOpen: false,
};

function recalculateCart(state: CartState): CartState {
  const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { ...state, itemCount, subtotal };
}

/**
 * Get current cart state
 */
export async function getCart(): Promise<CartState> {
  if (USE_MOCK_CATALOG) {
    return { ...mockCartState };
  }

  // TODO: Live Shopify Cart API
  throw new Error('Live Shopify not configured.');
}

/**
 * Add item to cart
 */
export async function addToCart(
  productId: string,
  variantId: string,
  quantity: number = 1
): Promise<CartState> {
  if (USE_MOCK_CATALOG) {
    const product = await getProductById(productId);
    if (!product) throw new Error(`Product not found: ${productId}`);

    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) throw new Error(`Variant not found: ${variantId}`);
    if (!variant.available) throw new Error('Variant not available');

    const existingIndex = mockCartState.items.findIndex(
      item => item.productId === productId && item.variantId === variantId
    );

    if (existingIndex >= 0) {
      mockCartState.items[existingIndex].quantity += quantity;
    } else {
      mockCartState.items.push({
        productId: product.id,
        variantId: variant.id,
        handle: product.handle,
        title: product.title,
        variantTitle: variant.title,
        price: variant.price,
        quantity,
        image: variant.image || product.image,
        category: product.category,
        options: variant.options,
        shopifyVariantGid: variant.variantGid,
      });
    }

    mockCartState = recalculateCart(mockCartState);
    return { ...mockCartState };
  }

  // TODO: Live Shopify Cart API - cartLinesAdd mutation
  throw new Error('Live Shopify not configured.');
}

/**
 * Update item quantity in cart
 */
export async function updateCartQuantity(
  productId: string,
  variantId: string,
  quantity: number
): Promise<CartState> {
  if (USE_MOCK_CATALOG) {
    if (quantity <= 0) {
      return removeFromCart(productId, variantId);
    }

    const itemIndex = mockCartState.items.findIndex(
      item => item.productId === productId && item.variantId === variantId
    );

    if (itemIndex === -1) {
      throw new Error('Item not in cart');
    }

    mockCartState.items[itemIndex].quantity = quantity;
    mockCartState = recalculateCart(mockCartState);
    return { ...mockCartState };
  }

  // TODO: Live Shopify Cart API - cartLinesUpdate mutation
  throw new Error('Live Shopify not configured.');
}

/**
 * Remove item from cart
 */
export async function removeFromCart(
  productId: string,
  variantId: string
): Promise<CartState> {
  if (USE_MOCK_CATALOG) {
    mockCartState.items = mockCartState.items.filter(
      item => !(item.productId === productId && item.variantId === variantId)
    );
    mockCartState = recalculateCart(mockCartState);
    return { ...mockCartState };
  }

  // TODO: Live Shopify Cart API - cartLinesRemove mutation
  throw new Error('Live Shopify not configured.');
}

/**
 * Clear entire cart
 */
export async function clearCart(): Promise<CartState> {
  if (USE_MOCK_CATALOG) {
    mockCartState = { items: [], itemCount: 0, subtotal: 0, isOpen: false };
    return { ...mockCartState };
  }

  // TODO: Live Shopify Cart API
  throw new Error('Live Shopify not configured.');
}

/**
 * Toggle cart drawer open/closed
 */
export async function setCartOpen(isOpen: boolean): Promise<CartState> {
  if (USE_MOCK_CATALOG) {
    mockCartState = { ...mockCartState, isOpen };
    return { ...mockCartState };
  }

  // Cart drawer is a UI concern, not part of Shopify Cart API
  throw new Error('Live Shopify not configured.');
}

// ============================================================================
// Shopify Checkout Handoff
// ============================================================================

/**
 * Generate Shopify Checkout URL from current cart
 * This is the handoff point: local cart → Shopify Checkout
 */
export async function getCheckoutUrl(): Promise<string> {
  if (USE_MOCK_CATALOG) {
    // In mock mode, we can't create a real checkout
    // Return a placeholder that would work with a real Shopify store
    const params = new URLSearchParams();
    mockCartState.items.forEach((item, index) => {
      if (item.shopifyVariantGid) {
        params.append(`items[${index}][variant_id]`, item.shopifyVariantGid.replace('gid://shopify/ProductVariant/', ''));
        params.append(`items[${index}][quantity]`, item.quantity.toString());
      }
    });

    const storeDomain = SHOPIFY_STORE_DOMAIN || 'your-store.myshopify.com';
    return `https://${storeDomain}/cart/${params.toString()}`;
  }

  // TODO: Live Shopify Checkout API
  // 1. Create cart via Storefront API cartCreate
  // 2. Add lines via cartLinesAdd
  // 3. Return cart.checkoutUrl
  throw new Error('Live Shopify not configured.');
}

/**
 * Create ShopifyCheckoutInput from current cart state
 * Used for programmatic checkout creation
 */
export async function createCheckoutInput(): Promise<ShopifyCheckoutInput> {
  const cart = await getCart();
  return {
    lineItems: cart.items.map(item => ({
      variantId: item.shopifyVariantGid || item.variantId, // Use Shopify GID if available
      quantity: item.quantity,
    })),
  };
}

/**
 * Validate that all cart items have shopifyVariantGid for checkout handoff
 */
export function validateCartForCheckout(cart: CartState): { valid: boolean; missingGids: string[] } {
  const missingGids = cart.items
    .filter(item => !item.shopifyVariantGid)
    .map(item => `${item.title} (${item.variantTitle})`);

  return {
    valid: missingGids.length === 0,
    missingGids,
  };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Check if running in mock mode
 */
export function isMockMode(): boolean {
  return USE_MOCK_CATALOG;
}

/**
 * Get the current configuration status
 */
export function getAdapterConfig(): {
  mockMode: boolean;
  shopifyConfigured: boolean;
  storeDomain?: string;
} {
  return {
    mockMode: USE_MOCK_CATALOG,
    shopifyConfigured: !!(SHOPIFY_STORE_DOMAIN && SHOPIFY_STOREFRONT_TOKEN),
    storeDomain: SHOPIFY_STORE_DOMAIN,
  };
}

/**
 * Format price for display
 */
export function formatPrice(price: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(price);
}

/**
 * Get variant by ID across all products (useful for cart operations)
 */
export async function getVariantById(variantId: string): Promise<{ product: NexcartiaProduct; variant: NexcartiaVariant } | null> {
  if (USE_MOCK_CATALOG) {
    for (const product of NEXCARTIA_MOCK_PRODUCTS) {
      const variant = product.variants.find(v => v.id === variantId);
      if (variant) return { product, variant };
    }
    return null;
  }

  throw new Error('Live Shopify not configured.');
}
