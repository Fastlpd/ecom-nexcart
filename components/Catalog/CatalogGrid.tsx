/**
 * Nexcartia Catalog Grid Component
 * Filterable product grid with category-specific quick-view specs
 * Works with Next.js, Vite+React, and Shopify theme integration
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import type { NexcartiaProduct, NexcartiaVariant, ProductCategory, CategoryFilter as CategoryFilterType, CartItem } from '../../types/nexcartia';
import { formatPrice } from '../../lib/shopify-adapter';

// ============================================================================
// Types
// ============================================================================

export interface CatalogGridProps {
  products: NexcartiaProduct[];
  categories: { id: string; label: string; handle: string }[];
  activeCategory: CategoryFilterType;
  onCategoryChange: (category: CategoryFilterType) => void;
  onAddToCart: (product: NexcartiaProduct, variant: NexcartiaVariant) => void;
  onQuickView: (product: NexcartiaProduct) => void;
  locale?: string;
  className?: string;
}

export interface ProductCardProps {
  product: NexcartiaProduct;
  onAddToCart: (variant: NexcartiaVariant) => void;
  onQuickView: () => void;
  locale?: string;
}

export interface QuickViewModalProps {
  product: NexcartiaProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (variant: NexcartiaVariant) => void;
  locale?: string;
}

// ============================================================================
// Category Filter Component
// ============================================================================

export const CategoryFilter: React.FC<{
  categories: { id: string; label: string; handle: string }[];
  activeCategory: CategoryFilterType;
  onChange: (category: CategoryFilterType) => void;
  className?: string;
}> = ({ categories, activeCategory, onChange, className = '' }) => {
  return (
    <div
      className={`nexcartia-category-filter ${className}`}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.5rem',
        marginBottom: '3rem',
        justifyContent: 'center',
      }}
      role="tablist"
      aria-label="Product categories"
    >
      {categories.map((cat) => (
        <button
          key={cat.id}
          role="tab"
          aria-selected={activeCategory === cat.id}
          aria-controls={`panel-${cat.id}`}
          id={`tab-${cat.id}`}
          onClick={() => onChange(cat.id as ProductCategory | 'all')}
          className="nexcartia-category-filter__button"
          style={{
            padding: '0.625rem 1.25rem',
            fontSize: '0.8125rem',
            fontWeight: 500,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            color: activeCategory === cat.id ? '#f2f0ec' : '#1a1a1a',
            backgroundColor: activeCategory === cat.id ? '#1a1a1a' : 'transparent',
            border: '1px solid #1a1a1a',
            borderRadius: '0',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
          }}
          onMouseEnter={(e) => {
            if (activeCategory !== cat.id) {
              e.currentTarget.style.backgroundColor = '#1a1a1a';
              e.currentTarget.style.color = '#f2f0ec';
            }
          }}
          onMouseLeave={(e) => {
            if (activeCategory !== cat.id) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#1a1a1a';
            }
          }}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
};

// ============================================================================
// Product Card Component
// ============================================================================

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onQuickView,
  locale = 'en',
}) => {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [hovered, setHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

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

  // Category-specific spec labels
  const getSpecLabels = (category: ProductCategory) => {
    switch (category) {
      case 'pet':
        return ['Size & Weight', 'Materials', 'Power & Battery'];
      case 'smart-home':
        return ['Connectivity', 'Power & Hub', 'Range & Compatibility'];
      case 'travel-gear':
        return ['Capacity', 'Dimensions & Weight', 'Carry-On & Weather'];
      default:
        return ['Spec 1', 'Spec 2', 'Spec 3'];
    }
  };

  const specLabels = getSpecLabels(product.category);
  const specs = product.specs as unknown as Record<string, string | number>;

  return (
    <article
      className="nexcartia-product-card"
      style={{
        position: 'relative',
        background: '#fff',
        border: '1px solid #e8e4dc',
        borderRadius: '0',
        overflow: 'hidden',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hovered ? '0 12px 40px rgba(0,0,0,0.08)' : 'none',
        borderColor: hovered ? '#d4cfc8' : '#e8e4dc',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Product Image */}
      <div
        className="nexcartia-product-card__image-wrapper"
        style={{
          position: 'relative',
          aspectRatio: '1 / 1',
          overflow: 'hidden',
          background: '#f2f0ec',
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
            transition: 'transform 0.4s ease, opacity 0.3s ease',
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
                  border: `2px solid ${selectedVariant.id === variant.id ? '#1a1a1a' : 'rgba(255,255,255,0.8)'}`,
                  backgroundColor: variant.options.color
                    ? variant.swatchHex || '#ccc'
                    : 'transparent',
                  backgroundImage: variant.options.color ? 'none' : 'linear-gradient(45deg, #ddd 25%, transparent 25%), linear-gradient(-45deg, #ddd 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ddd 75%), linear-gradient(-45deg, transparent 75%, #ddd 75%)',
                  backgroundSize: '10px 10px',
                  backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease',
                  boxShadow: selectedVariant.id === variant.id ? '0 0 0 2px #fff, 0 0 0 4px #1a1a1a' : '0 1px 3px rgba(0,0,0,0.1)',
                  transform: selectedVariant.id === variant.id ? 'scale(1.15)' : 'scale(1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = selectedVariant.id === variant.id ? 'scale(1.25)' : 'scale(1.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = selectedVariant.id === variant.id ? 'scale(1.15)' : 'scale(1)';
                }}
              />
            ))}
            {product.variants.length > 5 && (
              <span
                className="nexcartia-product-card__swatch-more"
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  border: '2px solid rgba(0,0,0,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.625rem',
                  fontWeight: 600,
                  color: '#666',
                  background: '#fff',
                }}
              >
                +{product.variants.length - 5}
              </span>
            )}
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
            fontSize: '0.6875rem',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: '#1a1a1a',
            backgroundColor: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(0,0,0,0.1)',
            borderRadius: '0',
            cursor: 'pointer',
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'translateY(0)' : 'translateY(-8px)',
            transition: 'opacity 0.2s ease, transform 0.2s ease, background-color 0.2s ease',
            fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#1a1a1a';
            e.currentTarget.style.color = '#f2f0ec';
            e.currentTarget.style.borderColor = '#1a1a1a';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.9)';
            e.currentTarget.style.color = '#1a1a1a';
            e.currentTarget.style.borderColor = 'rgba(0,0,0,0.1)';
          }}
        >
          Quick View
        </button>

        {/* Sale badge */}
        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <span
            className="nexcartia-product-card__sale-badge"
            style={{
              position: 'absolute',
              top: '0.75rem',
              left: '0.75rem',
              padding: '0.375rem 0.75rem',
              fontSize: '0.625rem',
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#fff',
              backgroundColor: '#c96a4a',
              borderRadius: '0',
              fontFamily: '"Space Grotesk", system-ui, sans-serif',
            }}
          >
            Sale
          </span>
        )}
      </div>

      {/* Product Info */}
      <div
        className="nexcartia-product-card__info"
        style={{
          padding: '1.25rem',
        }}
      >
        {/* Category tag */}
        <span
          className="nexcartia-product-card__category"
          style={{
            display: 'inline-block',
            fontSize: '0.625rem',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: '#888',
            marginBottom: '0.5rem',
            fontFamily: '"Space Grotesk", system-ui, sans-serif',
          }}
        >
          {product.category === 'smart-home' ? 'Smart Home' : product.category === 'travel-gear' ? 'Travel Gear' : 'Pet'}
        </span>

        {/* Title */}
        <h3
          className="nexcartia-product-card__title"
          style={{
            fontSize: '1.0625rem',
            fontWeight: 400,
            lineHeight: 1.3,
            letterSpacing: '-0.01em',
            color: '#1a1a1a',
            marginBottom: '0.375rem',
            fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
          }}
        >
          {product.title}
        </h3>

        {/* Headline */}
        <p
          className="nexcartia-product-card__headline"
          style={{
            fontSize: '0.875rem',
            fontWeight: 300,
            lineHeight: 1.4,
            color: '#666',
            marginBottom: '0.75rem',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.headline}
        </p>

        {/* Key Specs (Category-specific) */}
        <div
          className="nexcartia-product-card__specs"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.375rem',
            marginBottom: '1rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid #f0ebe5',
          }}
        >
          {Object.entries(specs).slice(0, 3).map(([key, value], index) => (
            <div
              key={key}
              className="nexcartia-product-card__spec"
              style={{
                display: 'flex',
                gap: '0.5rem',
                fontSize: '0.75rem',
                lineHeight: 1.4,
                fontFamily: '"Inter Tight", system-ui, sans-serif',
              }}
            >
              <span
                className="nexcartia-product-card__spec-label"
                style={{
                  fontWeight: 500,
                  color: '#444',
                  minWidth: '90px',
                  flexShrink: 0,
                  fontFamily: '"Space Grotesk", system-ui, sans-serif',
                }}
              >
                {specLabels[index] || key}:
              </span>
              <span
                className="nexcartia-product-card__spec-value"
                style={{
                  color: '#666',
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* Price & Add to Cart */}
        <div
          className="nexcartia-product-card__footer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div className="nexcartia-product-card__price">
            <span
              className="nexcartia-product-card__current-price"
              style={{
                fontSize: '1.125rem',
                fontWeight: 500,
                color: '#1a1a1a',
                fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
              }}
            >
              {formatPrice(selectedVariant.price)}
            </span>
            {selectedVariant.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price && (
              <span
                className="nexcartia-product-card__compare-price"
                style={{
                  marginLeft: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 400,
                  color: '#999',
                  textDecoration: 'line-through',
                  fontFamily: '"Inter Tight", system-ui, sans-serif',
                }}
              >
                {formatPrice(selectedVariant.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!selectedVariant.available}
            className="nexcartia-product-card__add-to-cart"
            style={{
              padding: '0.625rem 1.25rem',
              fontSize: '0.75rem',
              fontWeight: 500,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: selectedVariant.available ? '#f2f0ec' : '#999',
              backgroundColor: selectedVariant.available ? '#1a1a1a' : '#e8e4dc',
              border: 'none',
              borderRadius: '0',
              cursor: selectedVariant.available ? 'pointer' : 'not-allowed',
              transition: 'background-color 0.2s ease, transform 0.1s ease',
              fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              if (selectedVariant.available) {
                e.currentTarget.style.backgroundColor = '#333';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedVariant.available) {
                e.currentTarget.style.backgroundColor = '#1a1a1a';
                e.currentTarget.style.transform = 'translateY(0)';
              }
            }}
          >
            {selectedVariant.available ? 'Add to Cart' : 'Unavailable'}
          </button>
        </div>
      </div>
    </article>
  );
};

// ============================================================================
// Quick View Modal Component
// ============================================================================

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

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || null);
      setActiveImage(product.variants[0]?.image || product.image);
      setQuantity(1);
    }
  }, [product]);

  if (!product || !isOpen) return null;

  const specs = product.specs as unknown as Record<string, string | number>;
  const specLabels = product.category === 'pet'
    ? ['Size & Weight', 'Materials', 'Power & Battery']
    : product.category === 'smart-home'
    ? ['Connectivity', 'Power & Hub', 'Range & Compatibility']
    : ['Capacity', 'Dimensions & Weight', 'Carry-On & Weather'];

  const handleAddToCart = () => {
    if (selectedVariant) {
      onAddToCart(selectedVariant);
      onClose();
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div
      className="nexcartia-quick-view-modal"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        backgroundColor: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={handleOverlayClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      <div
        className="nexcartia-quick-view-modal__content"
        style={{
          width: '100%',
          maxWidth: '900px',
          maxHeight: '90vh',
          background: '#fff',
          borderRadius: '0',
          overflow: 'hidden auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        }}
      >
        {/* Image Gallery */}
        <div className="nexcartia-quick-view-modal__gallery" style={{ position: 'relative', background: '#f2f0ec' }}>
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
                    border: `2px solid ${activeImage === img ? '#1a1a1a' : 'transparent'}`,
                    borderRadius: '0',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    padding: 0,
                    background: 'none',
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
                      border: `2px solid ${selectedVariant?.id === variant.id ? '#1a1a1a' : 'transparent'}`,
                      borderRadius: '0',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      padding: 0,
                      background: 'none',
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
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(0,0,0,0.1)',
              borderRadius: '0',
              cursor: 'pointer',
              transition: 'background-color 0.2s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1a1a1a'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.9)'}
            aria-label="Close quick view"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#1a1a1a' }}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Product Details */}
        <div className="nexcartia-quick-view-modal__details" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
          {/* Category */}
          <span style={{
            fontSize: '0.625rem',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: '#888',
            marginBottom: '0.5rem',
            fontFamily: '"Space Grotesk", system-ui, sans-serif',
          }}>
            {product.category === 'smart-home' ? 'Smart Home' : product.category === 'travel-gear' ? 'Travel Gear' : 'Pet'}
          </span>

          {/* Title */}
          <h2 id="quick-view-title" style={{
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: '-0.01em',
            color: '#1a1a1a',
            marginBottom: '0.5rem',
            fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
          }}>
            {product.title}
          </h2>

          {/* Headline */}
          <p style={{
            fontSize: '1.125rem',
            fontWeight: 300,
            lineHeight: 1.5,
            color: '#444',
            marginBottom: '1.5rem',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
          }}>
            {product.headline}
          </p>

          {/* Subtitle */}
          <p style={{
            fontSize: '1rem',
            fontWeight: 300,
            lineHeight: 1.6,
            color: '#666',
            marginBottom: '2rem',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
          }}>
            {product.subtitle}
          </p>

          {/* Variant Selector */}
          {product.variants.length > 1 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                fontSize: '0.6875rem',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#444',
                marginBottom: '0.75rem',
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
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
                      fontSize: '0.8125rem',
                      fontWeight: 500,
                      color: selectedVariant?.id === variant.id ? '#f2f0ec' : '#1a1a1a',
                      backgroundColor: selectedVariant?.id === variant.id ? '#1a1a1a' : 'transparent',
                      border: '1px solid #1a1a1a',
                      borderRadius: '0',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedVariant?.id !== variant.id) {
                        e.currentTarget.style.backgroundColor = '#1a1a1a';
                        e.currentTarget.style.color = '#f2f0ec';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedVariant?.id !== variant.id) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = '#1a1a1a';
                      }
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
          <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #e8e4dc' }}>
            <h3 style={{
              fontSize: '0.6875rem',
              fontWeight: 500,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#444',
              marginBottom: '1rem',
              fontFamily: '"Space Grotesk", system-ui, sans-serif',
            }}>
              Specifications
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {Object.entries(specs).slice(0, 3).map(([key, value], index) => (
                <div key={key} style={{ display: 'flex', gap: '1rem', lineHeight: 1.5 }}>
                  <span style={{
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    color: '#444',
                    minWidth: '120px',
                    flexShrink: 0,
                    fontFamily: '"Space Grotesk", system-ui, sans-serif',
                  }}>
                    {specLabels[index] || key}
                  </span>
                  <span style={{
                    fontSize: '0.8125rem',
                    color: '#666',
                    fontFamily: '"Inter Tight", system-ui, sans-serif',
                  }}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Benefits */}
          {product.benefits.length > 0 && (
            <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #e8e4dc' }}>
              <h3 style={{
                fontSize: '0.6875rem',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#444',
                marginBottom: '1rem',
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
              }}>
                Why You\'ll Love It
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {product.benefits.map((benefit, i) => (
                  <li key={i} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    fontSize: '0.875rem',
                    lineHeight: 1.5,
                    color: '#444',
                    fontFamily: '"Inter Tight", system-ui, sans-serif',
                  }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: '#2d7d2d', marginTop: '2px' }}>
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
              fontSize: '0.9375rem',
              lineHeight: 1.7,
              color: '#555',
              fontFamily: '"Inter Tight", system-ui, sans-serif',
            }}>
              {product.description}
            </p>
          </div>

          {/* Price & Quantity & Add to Cart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
                <span style={{
                  fontSize: '1.5rem',
                  fontWeight: 500,
                  color: '#1a1a1a',
                  fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
                }}>
                  {formatPrice(selectedVariant?.price || product.price)}
                </span>
                {selectedVariant?.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price && (
                  <span style={{
                    fontSize: '1rem',
                    fontWeight: 400,
                    color: '#999',
                    textDecoration: 'line-through',
                    fontFamily: '"Inter Tight", system-ui, sans-serif',
                  }}>
                    {formatPrice(selectedVariant.compareAtPrice)}
                  </span>
                )}
              </div>

              {/* Quantity Selector */}
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e8e4dc' }}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  style={{
                    width: '44px',
                    height: '44px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    borderRight: '1px solid #e8e4dc',
                    cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                    color: quantity <= 1 ? '#ccc' : '#1a1a1a',
                    fontSize: '1.25rem',
                    fontFamily: '"Space Grotesk", system-ui, sans-serif',
                  }}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span style={{
                  width: '50px',
                  textAlign: 'center',
                  fontSize: '1rem',
                  fontWeight: 500,
                  color: '#1a1a1a',
                  fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
                }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={!selectedVariant?.available}
                  style={{
                    width: '44px',
                    height: '44px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    borderLeft: '1px solid #e8e4dc',
                    cursor: selectedVariant?.available ? 'pointer' : 'not-allowed',
                    color: selectedVariant?.available ? '#1a1a1a' : '#ccc',
                    fontSize: '1.25rem',
                    fontFamily: '"Space Grotesk", system-ui, sans-serif',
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
              style={{
                padding: '1rem 2rem',
                fontSize: '0.8125rem',
                fontWeight: 500,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: selectedVariant?.available ? '#f2f0ec' : '#999',
                backgroundColor: selectedVariant?.available ? '#1a1a1a' : '#e8e4dc',
                border: 'none',
                borderRadius: '0',
                cursor: selectedVariant?.available ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s ease, transform 0.1s ease',
                fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
                width: '100%',
              }}
              onMouseEnter={(e) => {
                if (selectedVariant?.available) {
                  e.currentTarget.style.backgroundColor = '#333';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedVariant?.available) {
                  e.currentTarget.style.backgroundColor = '#1a1a1a';
                  e.currentTarget.style.transform = 'translateY(0)';
                }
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

// ============================================================================
// Catalog Grid Component
// ============================================================================

export const CatalogGrid: React.FC<CatalogGridProps> = ({
  products,
  categories,
  activeCategory,
  onCategoryChange,
  onAddToCart,
  onQuickView,
  locale = 'en',
  className = '',
}) => {
  const [quickViewProduct, setQuickViewProduct] = useState<NexcartiaProduct | null>(null);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return products;
    return products.filter(p => p.category === activeCategory);
  }, [products, activeCategory]);

  const handleAddToCart = useCallback((product: NexcartiaProduct, variant: NexcartiaVariant) => {
    onAddToCart(product, variant);
  }, [onAddToCart]);

  const handleQuickView = useCallback((product: NexcartiaProduct) => {
    setQuickViewProduct(product);
  }, []);

  const handleQuickViewAddToCart = useCallback((variant: NexcartiaVariant) => {
    if (quickViewProduct) {
      onAddToCart(quickViewProduct, variant);
    }
  }, [quickViewProduct, onAddToCart]);

  return (
    <div className={`nexcartia-catalog-grid ${className}`}>
      {/* Category Filter */}
      <CategoryFilter
        categories={categories}
        activeCategory={activeCategory}
        onChange={onCategoryChange}
      />

      {/* Product Grid */}
      <div
        className="nexcartia-catalog-grid__products"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem',
        }}
        role="tabpanel"
        aria-label={`${activeCategory === 'all' ? 'All Products' : activeCategory} products`}
      >
        {filteredProducts.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '4rem 2rem',
            color: '#888',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
          }}>
            <p style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>No products found</p>
            <p style={{ fontSize: '0.875rem' }}>Try selecting a different category</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={(variant) => handleAddToCart(product, variant)}
              onQuickView={() => handleQuickView(product)}
              locale={locale}
            />
          ))
        )}
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleQuickViewAddToCart}
        locale={locale}
      />
    </div>
  );
};

export default CatalogGrid;