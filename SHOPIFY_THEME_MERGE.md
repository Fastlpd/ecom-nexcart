# Nexcartia Shopify Theme Merge & Code Integration Guide

This guide details the procedure for merging the Nexcartia storefront code (types, scroll-scrub Hero, catalog components, cart state, and CSS themes) into Shopify Liquid themes, Hydrogen (Headless Remix), or custom storefronts.

---

## 1. Architectural Overview & Normalized Schema

Nexcartia is engineered with a **normalized schema layer** (`types/nexcartia.ts`) that decouples frontend presentation from backend data sources.

| Nexcartia Field | Shopify Storefront API Mapping | Liquid Theme Mapping |
| :--- | :--- | :--- |
| `id` | `Product.id` | `product.id` |
| `shopifyGid` | `Product.id` (e.g. `gid://shopify/Product/12345`) | `"gid://shopify/Product/" \|\| product.id` |
| `handle` | `Product.handle` | `product.handle` |
| `title` | `Product.title` | `product.title` |
| `description` | `Product.description` | `product.description` |
| `category` | `Product.metafields.custom.category` | `product.metafields.custom.category` |
| `variants[].shopifyVariantGid` | `ProductVariant.id` (e.g. `gid://shopify/ProductVariant/67890`) | `variant.id` |
| `metafields.specs` | `Product.metafields.custom.specs` (JSON) | `product.metafields.custom.specs` |

---

## 2. File Directory & Import Reference

```
AI Ecommerce OS/
├── index.html                   # Standalone Cast & Render scroll-scrub motion reference
├── package.json                 # Core dependencies and build scripts
├── tsconfig.json                # TypeScript strict config
├── SHOPIFY_THEME_MERGE.md       # This integration guide
│
├── types/
│   └── nexcartia.ts             # Typed interfaces, specs, CartState, Shopify input
│
├── data/
│   └── nexcartia-mock.ts        # Seed products across Pet, Smart Home, Travel Gear
│
├── lib/
│   └── shopify-adapter.ts       # Bridge layer: Mock <-> Shopify Storefront API
│
├── components/
│   ├── Hero/Hero.tsx            # Cast & Render video frame scrub component
│   ├── Catalog/CatalogGrid.tsx  # Category tabs, ProductCard, QuickViewModal
│   ├── Cart/CartDrawer.tsx      # Local cart state + Shopify checkout handoff
│   └── HomePage/HomePage.tsx    # Full composed storefront page
│
└── storefront/themes/
    ├── editorial.css            # Calibrated Paper/Ink theme
    ├── campaign.css             # High-contrast, electric promo theme
    └── blueprint.css            # Technical, grid-based monospaced theme
```

---

## 3. Shopify Checkout Handoff Protocol

When a customer initiates checkout in `CartDrawer.tsx`, Nexcartia executes a direct handoff to Shopify checkout using variant GIDs.

### Checkout URL Format
```
https://{shop-domain}.myshopify.com/cart/{variant_id}:{quantity},{variant_id}:{quantity}?checkout
```

### Code Implementation (`lib/shopify-adapter.ts`)
```typescript
export function getCheckoutUrl(cart: CartState, shopDomain = 'nexcartia.myshopify.com'): string {
  if (cart.items.length === 0) return '#';

  const lineItems = cart.items
    .map(item => {
      // Extract numeric ID from Shopify GID if present
      const variantId = item.shopifyVariantGid.replace('gid://shopify/ProductVariant/', '');
      return `${variantId}:${item.quantity}`;
    })
    .join(',');

  return `https://${shopDomain}/cart/${lineItems}?checkout`;
}
```

---

## 4. Liquid Theme Merge Instructions (Shopify Dawn / Classic)

To embed Nexcartia features into standard Shopify Liquid themes:

### Step 1: CSS Injection
Copy `storefront/themes/editorial.css` (or `campaign.css` / `blueprint.css`) into your theme's `assets/` directory and include it in `layout/theme.liquid`:
```liquid
{{ 'editorial.css' | asset_url | stylesheet_tag }}
```

### Step 2: Liquid Hero Section
Create `sections/scroll-hero.liquid`:
```liquid
<div class="nexcartia-hero-wrapper" data-section-id="{{ section.id }}">
  {% render 'cast-render-hero' %}
</div>

{% schema %}
{
  "name": "Scroll Scrub Hero",
  "settings": [
    { "type": "url", "id": "video_url", "label": "MP4 Video URL" }
  ],
  "presets": [{ "name": "Scroll Scrub Hero" }]
}
{% endschema %}
```

### Step 3: Metafield Configuration in Shopify Admin
Navigate to **Settings → Custom Data → Products**:
1. Add Metafield: `custom.category` (Type: Single line text) — Options: `pet`, `smart-home`, `travel-gear`.
2. Add Metafield: `custom.specs` (Type: JSON) — Holds category-specific technical specifications.

---

## 5. Hydrogen / Headless Remix Merge Instructions

For Shopify Hydrogen app integration:

1. Copy `types/nexcartia.ts`, `components/`, and `storefront/themes/` into your Hydrogen project `app/`.
2. Map Storefront GraphQL query results to `NexcartiaProduct` using `lib/shopify-adapter.ts`.
3. Set environment variables:
   ```env
   USE_MOCK_CATALOG=false
   SHOPIFY_STORE_DOMAIN=nexcartia.myshopify.com
   SHOPIFY_STOREFRONT_TOKEN=your_public_storefront_access_token
   ```

---

## 6. Pre-Commit Verification Checklist

Before pushing to GitHub:
- [x] All TypeScript interfaces exported and passing `tsc --noEmit`
- [x] `index.html` standalone scroll-scrub test verified
- [x] `components/Hero/Hero.tsx` supporting RAF scrubbing and panel cross-fades
- [x] `storefront/themes/` housing all three themes (`editorial.css`, `campaign.css`, `blueprint.css`)
- [x] Cart drawer executing valid Shopify checkout URL formatting with variant GIDs
- [x] `package.json` & `tsconfig.json` ready for CI/CD build runs
