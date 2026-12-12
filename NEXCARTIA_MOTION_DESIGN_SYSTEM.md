# Nexcartia Motion & Card Flow Design System

> **Unified motion language for the Nexcartia storefront** — a single coherent system that serves both **marketing storytelling** (hero, brand pages) and **transactional application** (catalog, cart, checkout) without visual or behavioral dissonance.

---

## 1. Motion Philosophy: "Calm Precision"

| Principle | Marketing Layer | Application Layer |
|-----------|-----------------|-------------------|
| **Pacing** | Slow, deliberate, cinematic (hero scrub: 12–20s) | Snappy, predictable, <200ms (card hover, drawer slide) |
| **Easing** | Custom cubic-bezier per component (see §3) | Shared `ease-out-expo` for exits, `ease-out-back` for entrances |
| **Continuity** | Scroll position ↔ video frame ↔ panel opacity = **single timeline** | Shared `transition` tokens so hover/tap/drawer feel like one surface |
| **Reduced Motion** | Static poster + instant panel swap | All animations collapse to `0ms` via `prefers-reduced-motion` media query |

---

## 2. Card Flow Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      PRODUCT CARD STATES                        │
├──────────────┬──────────────┬──────────────┬────────────────────┤
│   REST       │   HOVER      │   ACTIVE     │   QUICK-VIEW       │
│   (default)  │   (lift)     │   (press)    │   (modal)          │
├──────────────┼──────────────┼──────────────┼────────────────────┤
│ transform:   │ transform:   │ transform:   │ Backdrop blur +    │
│ translateY(0)│ translateY(-4px)│ scale(0.98) │ slide-up panel    │
│ box-shadow:  │ box-shadow:  │ box-shadow:  │ 0→1 opacity        │
│ none         │ 0 12px 40px  │ 0 4px 12px   │ focus trap         │
│              │ rgba(0,0,0,.08)│ rgba(0,0,0,.12)│ Esc to close     │
│ Image:       │ Image:       │ Image:       │ Variant pills      │
│ scale(1)     │ scale(1.05)  │ scale(1.02)  │ Specs accordion    │
│ Opacity 0→1  │              │              │ Add-to-cart →      │
│ on load      │              │              │ CartDrawer slide   │
└──────────────┴──────────────┴──────────────┴────────────────────┘
```

### 2.1 Card → Quick-View → Cart Choreography

```mermaid
sequenceDiagram
    participant User
    participant Card
    participant QuickView
    participant CartDrawer
    
    User->>Card: Hover (lift + image scale)
    User->>Card: Click "Quick View"
    Card->>QuickView: requestAnimationFrame → open
    Note over QuickView: Backdrop blur-in (150ms)<br/>Panel slide-up (220ms, ease-out-expo)
    User->>QuickView: Select variant (pill press: scale 0.95→1)
    User->>QuickView: Click "Add to Cart"
    QuickView->>CartDrawer: Close modal (120ms ease-in)
    CartDrawer->>User: Slide-in from right (280ms, ease-out-back)
    Note over CartDrawer: Badge count animate: 0→1 (spring)
```

**Timing Constants (shared tokens):**
```css
:root {
  --motion-fast: 120ms;      /* pill press, badge count */
  --motion-base: 200ms;      /* hover lift, image scale */
  --motion-modal: 220ms;     /* quick-view panel */
  --motion-drawer: 280ms;    /* cart drawer slide */
  --motion-hero: 12000ms;    /* full hero scrub duration */
  
  --ease-out-expo: cubic-bezier(0.19, 1, 0.22, 1);
  --ease-out-back: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
}
```

---

## 3. Hero ↔ Catalog Motion Continuity

The **Cast & Render hero** and **Catalog grid** share a **scroll velocity signal**:

```typescript
// lib/scroll-velocity.ts — single source of truth
export function useScrollVelocity() {
  const [velocity, setVelocity] = useState(0);
  useEffect(() => {
    let lastY = window.scrollY, lastT = performance.now();
    const onScroll = () => {
      const now = performance.now();
      const dy = window.scrollY - lastY;
      const dt = now - lastT;
      setVelocity(dy / dt); // px/ms
      lastY = window.scrollY; lastT = now;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return velocity;
}
```

**Usage:**
- **Hero**: `velocity` → `requestVideoFrameCallback` delta (already implemented)
- **Catalog**: `velocity > 0.5` → stagger card entrance delay (prevents layout thrash on fast scroll)
- **CategoryFilter**: `velocity` → indicator dot follows active tab with spring physics

---

## 4. Theme-Aware Motion Adaptation

| Theme | Hero Scrub Feel | Card Hover | Drawer | Focus Ring |
|-------|-----------------|------------|--------|------------|
| **Editorial** (paper/ink/gold) | Silk: `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Gentle lift (4px), warm shadow | Soft slide, gold accent line | 2px solid `var(--color-gold)` |
| **Campaign** (electric coral) | Sharp: `cubic-bezier(0.55, 0.06, 0.68, 0.19)` | Aggressive lift (8px), high-contrast shadow | Snap-in (180ms), coral bar | 3px solid `var(--color-coral)` |
| **Blueprint** (technical cyan/mono) | Linear: `cubic-bezier(0, 0, 1, 1)` (frame-accurate) | Technical: translateY(-2px) + border flash | Instant (0ms), mono grid lines | 1px dashed `var(--color-cyan)` |

**Implementation:** Each theme CSS file overrides `--ease-hero`, `--ease-card`, `--motion-drawer` — components read via `getComputedStyle()`.

---

## 5. Card Component Specification (Production-Ready)

### 5.1 `ProductCard` — Enhanced from Current

```tsx
// components/Catalog/ProductCard.tsx (new, split from CatalogGrid.tsx)
interface ProductCardProps {
  product: NexcartiaProduct;
  onAddToCart: (variant: NexcartiaVariant) => void;
  onQuickView: () => void;
  locale?: string;
  /** For stagger entrance */
  index?: number;
  /** Scroll velocity from shared hook */
  scrollVelocity?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product, onAddToCart, onQuickView, index = 0, scrollVelocity = 0
}) => {
  const [hovered, setHovered] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  
  // Stagger delay based on scroll velocity (fast scroll = less stagger)
  const staggerDelay = useMemo(() => 
    scrollVelocity > 0.5 ? 0 : index * 40, [index, scrollVelocity]
  );
  
  const style = useMemo(() => ({
    '--stagger-delay': `${staggerDelay}ms`,
    '--lift-distance': '4px',
    '--image-scale-hover': '1.05',
    '--shadow-hover': '0 12px 40px rgba(0,0,0,0.08)',
  }), [staggerDelay]);

  return (
    <article
      className="nexcartia-product-card"
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image with progressive enhancement */}
      <div className="nexcartia-card__media">
        <img
          src={selectedVariant.image || product.image}
          alt={`${product.title} — ${selectedVariant.title}`}
          loading={index < 4 ? 'eager' : 'lazy'}
          onLoad={() => setImgLoaded(true)}
          style={{
            opacity: imgLoaded ? 1 : 0,
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
            transition: 'transform 400ms var(--ease-out-expo), opacity 300ms ease',
          }}
        />
        {!imgLoaded && <div className="nexcartia-card__placeholder" aria-hidden="true" />}
      </div>

      {/* Variant swatches — keyboard accessible */}
      <div className="nexcartia-card__swatches" role="group" aria-label="Color options">
        {product.variants.slice(0, 4).map(v => (
          <button
            key={v.id}
            onClick={() => setSelectedVariant(v)}
            aria-pressed={selectedVariant.id === v.id}
            aria-label={`${v.options.color || v.title}, ${formatPrice(v.price)}`}
            className="nexcartia-card__swatch"
            style={{
              backgroundColor: v.swatchHex || v.options.color || '#ccc',
              borderColor: selectedVariant.id === v.id ? 'var(--color-ink)' : 'transparent',
              transform: selectedVariant.id === v.id ? 'scale(1.15)' : 'scale(1)',
              transition: 'transform 120ms var(--ease-out-back), border-color 120ms ease',
            }}
          />
        ))}
      </div>

      {/* Quick View — consistent with hero CTA pattern */}
      <button
        className="nexcartia-card__quick-view"
        onClick={onQuickView}
        style={{
          opacity: hovered ? 1 : 0,
          transform: hovered ? 'translateY(0)' : 'translateY(-8px)',
          transition: 'opacity 200ms var(--ease-out-expo), transform 200ms var(--ease-out-expo)',
        }}
      >
        Quick View
      </button>

      {/* Content — editorial typography */}
      <div className="nexcartia-card__content">
        <p className="nexcartia-card__category">{product.category}</p>
        <h3 className="nexcartia-card__title">{product.title}</h3>
        <p className="nexcartia-card__price">{formatPrice(product.price)}</p>
      </div>
    </article>
  );
};
```

### 5.2 `QuickViewModal` — Application-Grade

```tsx
// components/Catalog/QuickViewModal.tsx
interface QuickViewModalProps {
  product: NexcartiaProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (variant: NexcartiaVariant) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product, isOpen, onClose, onAddToCart
}) => {
  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0] || null);
  const [quantity, setQuantity] = useState(1);
  const panelRef = useRef<HTMLDivElement>(null);

  // Focus trap + ESC
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKey);
    panelRef.current?.focus();
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Spring entrance animation
  const { x, y, opacity } = useSpring({
    from: { opacity: 0, y: 30 },
    to: { opacity: 1, y: 0 },
    config: { tension: 280, friction: 25 }, // ease-out-back feel
    immediate: !isOpen,
  });

  if (!product) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="nexcartia-quick-view-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="qv-title"
        >
          <motion.div
            ref={panelRef}
            className="nexcartia-quick-view-panel"
            style={{ x, y, opacity }}
            tabIndex={-1}
            onClick={e => e.stopPropagation()}
          >
            {/* Gallery, variant pills, specs accordion, quantity, Add to Cart → CartDrawer */}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
```

---

## 6. CartDrawer Motion — Application Climax

```tsx
// components/Cart/CartDrawer.tsx — motion enhancements
const drawerVariants = {
  closed: { x: '100%', opacity: 0 },
  open: { 
    x: 0, opacity: 1,
    transition: { type: 'spring', stiffness: 300, damping: 30 } // ease-out-back
  },
};

const itemVariants = {
  enter: { opacity: 1, x: 0, height: 'auto', transition: { duration: 0.25 } },
  exit: { opacity: 0, x: -20, height: 0, transition: { duration: 0.2 } },
};

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, cart, ... }) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div
          className="nexcartia-cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.aside
          className="nexcartia-cart-drawer"
          variants={drawerVariants}
          initial="closed"
          animate="open"
          exit="closed"
        >
          <Header onClose={onClose} />
          <AnimatePresence mode="popLayout">
            {cart.items.map(item => (
              <motion.div
                key={item.variantId}
                variants={itemVariants}
                className="nexcartia-cart-item"
              >
                {/* Image, title, variant, quantity stepper, line price */}
              </motion.div>
            ))}
          </AnimatePresence>
          <Footer 
            subtotal={cart.subtotal} 
            onCheckout={() => {
              // 1. Badge spring: 0→count
              // 2. Redirect to Shopify checkout
            }} 
          />
        </motion.aside>
      </>
    )}
  </AnimatePresence>
);
```

---

## 7. Implementation Roadmap

| Phase | Deliverable | Files |
|-------|-------------|-------|
| **1. Token Foundation** | CSS custom properties for all timings/easings; `prefers-reduced-motion` collapse | `storefront/themes/*.css`, `lib/motion-tokens.ts` |
| **2. Shared Velocity Hook** | `useScrollVelocity()` + context provider | `lib/scroll-velocity.ts`, `components/ScrollVelocityProvider.tsx` |
| **3. Card System Split** | Extract `ProductCard`, `QuickViewModal`, `CategoryFilter` from `CatalogGrid.tsx` | `components/Catalog/ProductCard.tsx`, `QuickViewModal.tsx`, `CategoryFilter.tsx` |
| **4. Motion Integration** | Apply stagger, velocity-aware entrance, spring animations (Framer Motion or vanilla `useSpring`) | All card components, `CartDrawer.tsx` |
| **5. Theme Overrides** | Each theme CSS overrides motion tokens per §4 | `storefront/themes/editorial.css`, `campaign.css`, `blueprint.css` |
| **6. Accessibility Audit** | Focus traps, ARIA, reduced-motion, keyboard nav, screen-reader announcements | All interactive components |
| **7. Performance Budget** | `< 100ms` JS main-thread on card interactions; `< 200ms` drawer open | Lighthouse CI, `web-vitals` monitoring |

---

## 8. Why This Unifies Marketing + Application

1. **Single Scroll Timeline** — Hero scrub velocity feeds catalog stagger; user perceives one continuous "page"
2. **Shared Easing Language** — `ease-out-expo` appears in hero panel fade, card lift, drawer slide — muscle memory transfers
3. **Theme as Motion Skin** — Same component, different personality (silk vs snap vs linear) without code forks
4. **Card → Modal → Drawer** — One choreographed journey: *discover → evaluate → commit* with zero layout shifts
5. **Reduced Motion = Functional Parity** — Not "animations off", but "instant state changes" — marketing still reads, app still works

---

## 9. Prompt for Deeper Understanding (Your Request)

> **Copy this into a new session to continue the design exploration:**
>
> ```
> Continue designing the Nexcartia motion system. Focus on:
> 1. Micro-interaction spec for variant swatch pills (press ripple, selection ring, keyboard roving)
> 2. CategoryFilter tab indicator — spring-following active tab with velocity-based overshoot
> 3. Hero-to-Catalog handoff: when hero panels finish, catalog cards cascade in using same CUES timing
> 4. Loading skeletons that morph into real cards (shimmer → content) using shared motion tokens
> 5. Cart badge animation: spring counter with number morphing, not just scale
> 6. Error states: shake (campaign), subtle pulse (editorial), red border flash (blueprint)
> 7. Write the Framer Motion / vanilla spring config that powers all of the above
> 8. Create a motion regression test suite (Playwright + pixelmatch) for CI
> ```

---

*Generated for Nexcartia E-Commerce OS — Motion Design System v1.0*