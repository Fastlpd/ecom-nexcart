import React, { useState, useMemo } from 'react';
import type { NexcartiaProduct, NexcartiaVariant } from '../../types/nexcartia';
import { formatPrice } from '../../lib/shopify-adapter';
import { useScrollVelocity } from '../../lib/scroll-velocity';

export interface ProductCardProps {
  product: NexcartiaProduct;
  onAddToCart: (variant: NexcartiaVariant) => void;
  onQuickView: () => void;
  locale?: string;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onQuickView,
  locale = 'en',
  index = 0,
}) => {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [hovered, setHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { velocity } = useScrollVelocity();

  // Stagger delay based on scroll velocity (fast scroll = less stagger to prevent lag)
  const staggerDelay = useMemo(() => {
    const baseStagger = 60; // ms
    const v = Math.abs(velocity);
    if (v > 2) return 0; // No stagger when scrolling fast
    return Math.max(0, index * (baseStagger * (1 - v / 2)));
  }, [index, velocity]);

  const handleVariantChange = (variant: NexcartiaVariant) => {
    setSelectedVariant(variant);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(selectedVariant);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickView();
  };

  const specs = product.specs as unknown as Record<string, string | number>;
  const specLabels = product.category === 'pet'
    ? ['Size & Weight', 'Materials', 'Power & Battery']
    : product.category === 'smart-home'
    ? ['Connectivity', 'Power & Hub', 'Range & Compatibility']
    : ['Capacity', 'Dimensions & Weight', 'Carry-On & Weather'];

  return (
    <article
      className="nexcartia-product-card"
      style={{
        position: 'relative',
        background: 'var(--color-paper, #fff)',
        border: '1px solid var(--color-rule, #e8e4dc)',
        borderRadius: 'var(--radius-none, 0)',
        overflow: 'hidden',
        transition: 'border-color var(--motion-base) var(--ease-out-expo), box-shadow var(--motion-base) var(--ease-out-expo), transform var(--motion-base) var(--ease-out-expo), opacity 0.5s ease',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hovered ? 'var(--shadow-md, 0 12px 40px rgba(0,0,0,0.08))' : 'none',
        borderColor: hovered ? 'var(--color-ink-faint, #d4cfc8)' : 'var(--color-rule, #e8e4dc)',
        animation: `nexcartia-fade-in 0.6s var(--ease-out-expo) forwards`,
        animationDelay: `${staggerDelay}ms`,
        opacity: 0,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <style>{`
        @keyframes nexcartia-fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Product Image */}
      <div
        className="nexcartia-product-card__image-wrapper"
        style={{
          position: 'relative',
          aspectRatio: '1 / 1',
          overflow: 'hidden',
          background: 'var(--color-rule, #f2f0ec)',
        }}
      >
        <img
          src={selectedVariant.image || product.image}
          alt={`${product.title} - ${selectedVariant.title}`}
          className="nexcartia-product-card__image"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s var(--ease-out-expo), opacity 0.3s ease',
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
            opacity: imageLoaded ? 1 : 0,
          }}
          onLoad={() => setImageLoaded(true)}
          loading="lazy"
        />

        {/* Variant color swatches */}
        {product.variants.length > 1 && (
          <div
            className="nexcartia-product-card__swatches"
            style={{
              position: 'absolute',
              bottom: '0.75rem',
              left: '0.75rem',
              right: '0.75rem',
              display: 'flex',
              gap: '0.375rem',
              justifyContent: 'center',
              padding: '0 0.5rem',
              opacity: hovered ? 1 : 0.8,
              transition: 'opacity var(--motion-base)',
            }}
            role="group"
            aria-label="Color options"
          >
            {product.variants.slice(0, 5).map((variant) => (
              <button
                key={variant.id}
                onClick={() => handleVariantChange(variant)}
                aria-pressed={selectedVariant.id === variant.id}
                aria-label={variant.options.color || variant.title}
                className="nexcartia-product-card__swatch"
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  border: `2px solid ${selectedVariant.id === variant.id ? 'var(--color-ink, #1a1a1a)' : 'rgba(255,255,255,0.8)'}`,
                  backgroundColor: variant.options.color
                    ? variant.swatchHex || '#ccc'
                    : 'transparent',
                  cursor: 'pointer',
                  transition: 'transform var(--motion-fast) var(--ease-out-back), border-color var(--motion-fast) ease',
                  boxShadow: selectedVariant.id === variant.id ? '0 0 0 2px var(--color-paper, #fff), 0 0 0 4px var(--color-ink, #1a1a1a)' : '0 1px 3px rgba(0,0,0,0.1)',
                  transform: selectedVariant.id === variant.id ? 'scale(1.2)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        )}

        {/* Quick View Button */}
        <button
          onClick={handleQuickView}
          className="nexcartia-product-card__quick-view"
          style={{
            position: 'absolute',
            top: '0.75rem',
            right: '0.75rem',
            padding: '0.5rem 0.875rem',
            fontSize: 'var(--font-size-xs, 11px)',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--color-ink, #1a1a1a)',
            backgroundColor: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(8px)',
            border: '1px solid var(--color-rule, rgba(0,0,0,0.1))',
            borderRadius: 'var(--radius-none, 0)',
            cursor: 'pointer',
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'translateY(0)' : 'translateY(-8px)',
            transition: 'opacity var(--motion-base) var(--ease-out-expo), transform var(--motion-base) var(--ease-out-expo), background-color var(--motion-base) ease',
            fontFamily: 'var(--font-ui, sans-serif)',
          }}
        >
          Quick View
        </button>
      </div>

      {/* Product Info */}
      <div className="nexcartia-product-card__info" style={{ padding: '1.25rem' }}>
        <span
          className="nexcartia-product-card__category"
          style={{
            display: 'inline-block',
            fontSize: 'var(--font-size-xs, 10px)',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--color-ink-faint, #888)',
            marginBottom: '0.5rem',
            fontFamily: 'var(--font-ui, sans-serif)',
          }}
        >
          {product.category}
        </span>

        <h3
          className="nexcartia-product-card__title"
          style={{
            fontSize: 'var(--font-size-base, 17px)',
            fontWeight: 400,
            lineHeight: 1.3,
            color: 'var(--color-ink, #1a1a1a)',
            marginBottom: '0.375rem',
            fontFamily: 'var(--font-display, sans-serif)',
          }}
        >
          {product.title}
        </h3>

        {/* Key Specs */}
        <div
          className="nexcartia-product-card__specs"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.375rem',
            marginBottom: '1rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--color-rule, #f0ebe5)',
          }}
        >
          {Object.entries(specs).slice(0, 2).map(([key, value], idx) => (
            <div key={key} style={{ display: 'flex', gap: '0.5rem', fontSize: '12px' }}>
              <span style={{ fontWeight: 500, color: 'var(--color-ink-soft, #444)', minWidth: '80px' }}>
                {specLabels[idx] || key}:
              </span>
              <span style={{ color: 'var(--color-ink-faint, #666)' }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Price & Add to Cart */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              fontSize: '1.125rem',
              fontWeight: 500,
              color: 'var(--color-ink, #1a1a1a)',
              fontFamily: 'var(--font-display, sans-serif)',
            }}
          >
            {formatPrice(selectedVariant.price)}
          </span>

          <button
            onClick={handleAddToCart}
            disabled={!selectedVariant.available}
            className="btn btn-primary"
            style={{
              padding: '0.5rem 1rem',
              fontSize: '12px',
              height: 'auto',
              opacity: selectedVariant.available ? 1 : 0.5,
            }}
          >
            {selectedVariant.available ? 'Add' : 'Out'}
          </button>
        </div>
      </div>
    </article>
  );
};
