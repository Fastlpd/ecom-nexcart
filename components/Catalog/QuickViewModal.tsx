import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { NexcartiaProduct, NexcartiaVariant } from '../../types/nexcartia';
import { formatPrice } from '../../lib/shopify-adapter';

export interface QuickViewModalProps {
  product: NexcartiaProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (variant: NexcartiaVariant) => void;
  locale?: string;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  locale = 'en',
}) => {
  const [selectedVariant, setSelectedVariant] = useState<NexcartiaVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<string>('');
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || null);
      setActiveImage(product.variants[0]?.image || product.image);
      setQuantity(1);
    }
  }, [product]);

  // Focus trap + ESC handling
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    panelRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Spring entrance animation using CSS
  const entranceStyle = {
    opacity: isOpen ? 1 : 0,
    transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.96)',
    transition: 'opacity var(--motion-modal) var(--ease-out-expo), transform var(--motion-modal) var(--ease-out-back)',
  };

  const handleAddToCart = useCallback(() => {
    if (selectedVariant) {
      onAddToCart(selectedVariant);
      onClose();
    }
  }, [selectedVariant, onAddToCart, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!product || !isOpen) return null;

  const specs = product.specs as unknown as Record<string, string | number>;
  const specLabels = product.category === 'pet'
    ? ['Size & Weight', 'Materials', 'Power & Battery']
    : product.category === 'smart-home'
    ? ['Connectivity', 'Power & Hub', 'Range & Compatibility']
    : ['Capacity', 'Dimensions & Weight', 'Carry-On & Weather'];

  return (
    <div
      ref={backdropRef}
      className="nexcartia-quick-view-modal"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 'var(--z-modal, 40)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        backgroundColor: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
        transition: 'opacity var(--motion-fast) ease',
      }}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      <div
        ref={panelRef}
        className="nexcartia-quick-view-modal__content"
        style={{
          width: '100%',
          maxWidth: '900px',
          maxHeight: '90vh',
          background: 'var(--color-paper, #fff)',
          borderRadius: 'var(--radius-none, 0)',
          overflow: 'hidden auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          boxShadow: 'var(--shadow-xl, 0 24px 72px rgba(0,0,0,0.22))',
          ...entranceStyle,
        }}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image Gallery */}
        <div className="nexcartia-quick-view-modal__gallery" style={{ position: 'relative', background: 'var(--color-rule, #f2f0ec)' }}>
          <div style={{ aspectRatio: '1 / 1', position: 'relative' }}>
            <img
              src={activeImage || product.image}
              alt={product.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>

          {/* Thumbnail strip */}
          {(product.galleryImages.length > 1 || product.variants.some(v => v.image)) && (
            <div
              className="nexcartia-quick-view-modal__thumbnails"
              style={{
                display: 'flex',
                gap: '0.5rem',
                padding: '1rem',
                overflowX: 'auto',
              }}
            >
              {product.galleryImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  aria-label={`View image ${i + 1}`}
                  aria-pressed={activeImage === img}
                  style={{
                    flexShrink: 0,
                    width: '72px',
                    height: '72px',
                    border: `2px solid ${activeImage === img ? 'var(--color-ink, #1a1a1a)' : 'transparent'}`,
                    borderRadius: 'var(--radius-none, 0)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    padding: 0,
                    background: 'none',
                    transition: 'border-color var(--motion-fast) ease',
                  }}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
              {product.variants
                .filter(v => v.image && v.image !== product.image)
                .slice(0, 3)
                .map((variant, i) => (
                  <button
                    key={variant.id}
                    onClick={() => { setActiveImage(variant.image!); setSelectedVariant(variant); }}
                    aria-label={variant.title}
                    aria-pressed={selectedVariant?.id === variant.id}
                    style={{
                      flexShrink: 0,
                      width: '72px',
                      height: '72px',
                      border: `2px solid ${selectedVariant?.id === variant.id ? 'var(--color-ink, #1a1a1a)' : 'transparent'}`,
                      borderRadius: 'var(--radius-none, 0)',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      padding: 0,
                      background: 'none',
                      transition: 'border-color var(--motion-fast) ease',
                    }}
                  >
                    <img src={variant.image!} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
            </div>
          )}

          {/* Close button */}
          <button
            onClick={onClose}
            className="nexcartia-quick-view-modal__close"
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(8px)',
              border: '1px solid var(--color-rule, rgba(0,0,0,0.1))',
              borderRadius: 'var(--radius-none, 0)',
              cursor: 'pointer',
              transition: 'background-color var(--motion-fast) ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-ink, #1a1a1a)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.9)'}
            aria-label="Close quick view"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-ink, #1a1a1a)' }}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Product Details */}
        <div className="nexcartia-quick-view-modal__details" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column' }}>
          {/* Category */}
          <span style={{
            fontSize: 'var(--font-size-xs, 11px)',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--color-ink-faint, #888)',
            marginBottom: '0.5rem',
            fontFamily: 'var(--font-ui, sans-serif)',
          }}>
            {product.category}
          </span>

          {/* Title */}
          <h2 id="quick-view-title" style={{
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: '-0.01em',
            color: 'var(--color-ink, #1a1a1a)',
            marginBottom: '0.5rem',
            fontFamily: 'var(--font-display, sans-serif)',
          }}>
            {product.title}
          </h2>

          {/* Headline */}
          <p style={{
            fontSize: '1.125rem',
            fontWeight: 300,
            lineHeight: 1.5,
            color: 'var(--color-ink-soft, #444)',
            marginBottom: '1.5rem',
            fontFamily: 'var(--font-body, sans-serif)',
          }}>
            {product.headline}
          </p>

          {/* Subtitle */}
          <p style={{
            fontSize: '1rem',
            fontWeight: 300,
            lineHeight: 1.6,
            color: 'var(--color-ink-faint, #666)',
            marginBottom: '2rem',
            fontFamily: 'var(--font-body, sans-serif)',
          }}>
            {product.subtitle}
          </p>

          {/* Variant Selector */}
          {product.variants.length > 1 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                fontSize: 'var(--font-size-xs, 11px)',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--color-ink-soft, #444)',
                marginBottom: '0.75rem',
                fontFamily: 'var(--font-ui, sans-serif)',
              }}>
                Select Option
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => { setSelectedVariant(variant); setActiveImage(variant.image || product.image); }}
                    aria-pressed={selectedVariant?.id === variant.id}
                    style={{
                      padding: '0.625rem 1rem',
                      fontSize: 'var(--font-size-sm, 13px)',
                      fontWeight: 500,
                      color: selectedVariant?.id === variant.id ? 'var(--color-paper, #fff)' : 'var(--color-ink, #1a1a1a)',
                      backgroundColor: selectedVariant?.id === variant.id ? 'var(--color-ink, #1a1a1a)' : 'transparent',
                      border: '1px solid var(--color-ink, #1a1a1a)',
                      borderRadius: 'var(--radius-none, 0)',
                      cursor: variant.available ? 'pointer' : 'not-allowed',
                      transition: 'all var(--motion-base) var(--ease-out-expo)',
                      fontFamily: 'var(--font-ui, sans-serif)',
                      opacity: variant.available ? 1 : 0.5,
                    }}
                    disabled={!variant.available}
                  >
                    {variant.title}
                    {!variant.available && ' (Unavailable)'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Specs */}
          <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--color-rule, #e8e4dc)' }}>
            <h3 style={{
              fontSize: 'var(--font-size-xs, 11px)',
              fontWeight: 500,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--color-ink-soft, #444)',
              marginBottom: '1rem',
              fontFamily: 'var(--font-ui, sans-serif)',
            }}>
              Specifications
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {Object.entries(specs).slice(0, 3).map(([key, value], index) => (
                <div key={key} style={{ display: 'flex', gap: '1rem', lineHeight: 1.5 }}>
                  <span style={{
                    fontSize: 'var(--font-size-sm, 13px)',
                    fontWeight: 500,
                    color: 'var(--color-ink-soft, #444)',
                    minWidth: '120px',
                    flexShrink: 0,
                    fontFamily: 'var(--font-ui, sans-serif)',
                  }}>
                    {specLabels[index] || key}
                  </span>
                  <span style={{
                    fontSize: 'var(--font-size-sm, 13px)',
                    color: 'var(--color-ink-faint, #666)',
                    fontFamily: 'var(--font-body, sans-serif)',
                  }}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Benefits */}
          {product.benefits.length > 0 && (
            <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--color-rule, #e8e4dc)' }}>
              <h3 style={{
                fontSize: 'var(--font-size-xs, 11px)',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--color-ink-soft, #444)',
                marginBottom: '1rem',
                fontFamily: 'var(--font-ui, sans-serif)',
              }}>
                Why You&apos;ll Love It
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {product.benefits.map((benefit, i) => (
                  <li key={i} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    fontSize: 'var(--font-size-base, 15px)',
                    lineHeight: 1.5,
                    color: 'var(--color-ink-soft, #444)',
                    fontFamily: 'var(--font-body, sans-serif)',
                  }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: 'var(--color-success, #15803d)', marginTop: '2px' }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Description */}
          <div style={{ marginBottom: '2rem', flex: 1 }}>
            <p style={{
              fontSize: 'var(--font-size-base, 15px)',
              lineHeight: 1.7,
              color: 'var(--color-ink-faint, #555)',
              fontFamily: 'var(--font-body, sans-serif)',
            }}>
              {product.description}
            </p>
          </div>

          {/* Price & Quantity & Add to Cart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
                <span style={{
                  fontSize: '1.75rem',
                  fontWeight: 500,
                  color: 'var(--color-ink, #1a1a1a)',
                  fontFamily: 'var(--font-display, sans-serif)',
                }}>
                  {formatPrice(selectedVariant?.price || product.price)}
                </span>
                {selectedVariant?.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price && (
                  <span style={{
                    fontSize: '1rem',
                    fontWeight: 400,
                    color: 'var(--color-ink-faint, #999)',
                    textDecoration: 'line-through',
                    fontFamily: 'var(--font-body, sans-serif)',
                  }}>
                    {formatPrice(selectedVariant.compareAtPrice)}
                  </span>
                )}
              </div>

              {/* Quantity Selector */}
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-rule, #e8e4dc)' }}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  style={{
                    width: '48px',
                    height: '48px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    borderRight: '1px solid var(--color-rule, #e8e4dc)',
                    cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                    color: quantity <= 1 ? 'var(--color-ink-faint, #ccc)' : 'var(--color-ink, #1a1a1a)',
                    fontSize: '1.5rem',
                    fontFamily: 'var(--font-ui, sans-serif)',
                    transition: 'color var(--motion-fast) ease',
                  }}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span style={{
                  width: '60px',
                  textAlign: 'center',
                  fontSize: '1.125rem',
                  fontWeight: 500,
                  color: 'var(--color-ink, #1a1a1a)',
                  fontFamily: 'var(--font-display, sans-serif)',
                }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={!selectedVariant?.available}
                  style={{
                    width: '48px',
                    height: '48px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    borderLeft: '1px solid var(--color-rule, #e8e4dc)',
                    cursor: selectedVariant?.available ? 'pointer' : 'not-allowed',
                    color: selectedVariant?.available ? 'var(--color-ink, #1a1a1a)' : 'var(--color-ink-faint, #ccc)',
                    fontSize: '1.5rem',
                    fontFamily: 'var(--font-ui, sans-serif)',
                    transition: 'color var(--motion-fast) ease',
                  }}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!selectedVariant?.available}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '1rem',
                fontSize: 'var(--font-size-sm, 13px)',
              }}
            >
              {selectedVariant?.available ? `Add to Cart (${quantity})` : 'Unavailable'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
