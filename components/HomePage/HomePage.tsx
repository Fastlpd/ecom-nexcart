/**
 * Nexcartia Home Page Component
 * Enriched front page with Hero, category filter, catalog grid, and editorial narrative
 * Works with Next.js, Vite+React, and Shopify theme integration
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Hero } from '../Hero/Hero';
import { CatalogGrid, CategoryFilter, ProductCard, QuickViewModal } from '../Catalog/CatalogGrid';
import { CartDrawer, CartProvider, CartIcon, useCart } from '../Cart/CartDrawer';
import type { NexcartiaProduct, NexcartiaVariant, ProductCategory, CartItem, NexcartiaCollection } from '../../types/nexcartia';
import {
  getProducts,
  getCollections,
  getCategories,
  addToCart as adapterAddToCart,
  isMockMode
} from '../../lib/shopify-adapter';

// ============================================================================
// Types
// ============================================================================

export interface HomePageProps {
  locale?: string;
  className?: string;
}

export interface EditorialSectionProps {
  title: string;
  subtitle?: string;
  content: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  background?: 'none' | 'warm' | 'dark';
  className?: string;
}

// ============================================================================
// Category Data
// ============================================================================

const CATEGORY_DATA = [
  {
    id: 'pet' as ProductCategory,
    label: 'Pet',
    handle: 'pet',
    description: 'Thoughtfully designed essentials for the modern pet parent',
    image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&q=80',
  },
  {
    id: 'smart-home' as ProductCategory,
    label: 'Smart Home',
    handle: 'smart-home',
    description: 'Seamless connectivity for a home that thinks with you',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&q=80',
  },
  {
    id: 'travel-gear' as ProductCategory,
    label: 'Travel Gear',
    handle: 'travel-gear',
    description: 'Durable companions for wherever the journey takes you',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
  },
];

// ============================================================================
// Editorial Section Component
// ============================================================================

const EditorialSection: React.FC<EditorialSectionProps> = ({
  title,
  subtitle,
  content,
  align = 'center',
  background = 'none',
  className = '',
}) => {
  const backgrounds = {
    none: 'transparent',
    warm: '#faf8f5',
    dark: '#1a1a1a',
  };

  const textColors = {
    none: '#1a1a1a',
    warm: '#1a1a1a',
    dark: '#f2f0ec',
  };

  const mutedColors = {
    none: '#666',
    warm: '#666',
    dark: '#aaa',
  };

  const bgColor = backgrounds[background];
  const textColor = textColors[background];
  const mutedColor = mutedColors[background];

  const alignStyles: Record<string, React.CSSProperties> = {
    left: { textAlign: 'left', alignItems: 'flex-start' },
    center: { textAlign: 'center', alignItems: 'center' },
    right: { textAlign: 'right', alignItems: 'flex-end' },
  };

  return (
    <section
      className={`nexcartia-editorial-section ${className}`}
      style={{
        padding: '6rem 1.5rem',
        backgroundColor: bgColor,
        color: textColor,
        ...alignStyles[align],
      }}
    >
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        width: '100%',
      }}>
        {subtitle && (
          <p style={{
            fontSize: '0.6875rem',
            fontWeight: 500,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: mutedColor,
            marginBottom: '1rem',
            fontFamily: '"Space Grotesk", system-ui, sans-serif',
          }}>
            {subtitle}
          </p>
        )}
        <h2 style={{
          fontSize: 'clamp(2rem, 5vw, 3.5rem)',
          fontWeight: 300,
          lineHeight: 1.15,
          letterSpacing: '-0.02em',
          color: textColor,
          marginBottom: '1.5rem',
          fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
        }}>
          {title}
        </h2>
        <div style={{
          fontSize: '1.125rem',
          lineHeight: 1.7,
          color: mutedColor,
          fontFamily: '"Inter Tight", system-ui, sans-serif',
          maxWidth: '60ch',
          margin: '0 auto',
        }}>
          {content}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// Category Showcase Component
// ============================================================================

interface CategoryShowcaseProps {
  categories: typeof CATEGORY_DATA;
  onCategoryClick: (category: ProductCategory) => void;
  locale?: string;
}

const CategoryShowcase: React.FC<CategoryShowcaseProps> = ({ categories, onCategoryClick, locale = 'en' }) => {
  return (
    <section className="nexcartia-category-showcase" style={{ padding: '6rem 1.5rem', background: '#fff' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <p style={{
            fontSize: '0.6875rem',
            fontWeight: 500,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#888',
            marginBottom: '1rem',
            fontFamily: '"Space Grotesk", system-ui, sans-serif',
          }}>
            Shop by Category
          </p>
          <h2 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 300,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: '#1a1a1a',
            marginBottom: '1rem',
            fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
          }}>
            Three Worlds, One Philosophy
          </h2>
          <p style={{
            fontSize: '1.125rem',
            lineHeight: 1.7,
            color: '#666',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
            maxWidth: '60ch',
            margin: '0 auto',
          }}>
            Each category represents a different facet of considered living —
            from the companions who share our homes to the spaces we inhabit and the journeys we take.
          </p>
        </header>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.5rem',
        }}>
          {categories.map((category) => (
            <article
              key={category.id}
              onClick={() => onCategoryClick(category.id)}
              style={{
                position: 'relative',
                border: '1px solid #e8e4dc',
                borderRadius: '0',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
                background: '#fff',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#d4cfc8';
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e8e4dc';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
                <img
                  src={category.image}
                  alt={category.label}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.4s ease',
                  }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)',
                  opacity: 0,
                  transition: 'opacity 0.3s ease',
                }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = '0'}
                />
              </div>
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{
                  fontSize: '0.625rem',
                  fontWeight: 500,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#888',
                  fontFamily: '"Space Grotesk", system-ui, sans-serif',
                }}>
                  {category.label}
                </span>
                <h3 style={{
                  fontSize: '1.25rem',
                  fontWeight: 400,
                  lineHeight: 1.2,
                  color: '#1a1a1a',
                  margin: 0,
                  fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
                }}>
                  {category.label}
                </h3>
                <p style={{
                  fontSize: '0.9375rem',
                  lineHeight: 1.6,
                  color: '#666',
                  margin: 0,
                  fontFamily: '"Inter Tight", system-ui, sans-serif',
                }}>
                  {category.description}
                </p>
                <span style={{
                  marginTop: '0.5rem',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: '#1a1a1a',
                  fontFamily: '"Space Grotesk", system-ui, sans-serif',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                }}>
                  Explore →
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// Featured Products Section
// ============================================================================

interface FeaturedProductsProps {
  products: NexcartiaProduct[];
  title: string;
  subtitle?: string;
  onAddToCart: (product: NexcartiaProduct, variant: NexcartiaVariant) => void;
  onQuickView: (product: NexcartiaProduct) => void;
  maxProducts?: number;
  locale?: string;
}

const FeaturedProducts: React.FC<FeaturedProductsProps> = ({
  products,
  title,
  subtitle,
  onAddToCart,
  onQuickView,
  maxProducts = 4,
  locale = 'en',
}) => {
  const featuredProducts = products.slice(0, maxProducts);

  return (
    <section className="nexcartia-featured-products" style={{ padding: '6rem 1.5rem', background: '#faf8f5' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
          {subtitle && (
            <p style={{
              fontSize: '0.6875rem',
              fontWeight: 500,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#888',
              marginBottom: '1rem',
              fontFamily: '"Space Grotesk", system-ui, sans-serif',
            }}>
              {subtitle}
            </p>
          )}
          <h2 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 300,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: '#1a1a1a',
            marginBottom: '1rem',
            fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
          }}>
            {title}
          </h2>
        </header>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
        }}>
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={(variant) => onAddToCart(product, variant)}
              onQuickView={() => onQuickView(product)}
              locale={locale}
            />
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <button style={{
            padding: '0.875rem 2rem',
            fontSize: '0.75rem',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: '#1a1a1a',
            backgroundColor: 'transparent',
            border: '1px solid #1a1a1a',
            borderRadius: '0',
            cursor: 'pointer',
            transition: 'background-color 0.2s ease, color 0.2s ease',
            fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
          }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1a1a1a';
              e.currentTarget.style.color = '#f2f0ec';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#1a1a1a';
            }}
          >
            View All Products
          </button>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// Brand Values / Philosophy Section
// ============================================================================

const BrandPhilosophy: React.FC<{ locale?: string }> = ({ locale = 'en' }) => {
  const values = [
    {
      icon: React.createElement('svg', { width: '28', height: '28', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' },
        React.createElement('circle', { cx: '12', cy: '12', r: '10' }),
        React.createElement('path', { d: 'M12 6v6l4 2' })
      ),
      title: 'Timeless Design',
      description: 'Products that transcend trends, crafted to remain relevant and beautiful for years to come.',
    },
    {
      icon: React.createElement('svg', { width: '28', height: '28', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' },
        React.createElement('path', { d: 'M22 11.08V12a10 10 0 1 1-5.93-9.14' }),
        React.createElement('polyline', { points: '22 4 12 14.01 9 11.01' })
      ),
      title: 'Considered Materials',
      description: 'Every material is chosen for durability, sustainability, and tactile quality.',
    },
    {
      icon: React.createElement('svg', { width: '28', height: '28', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' },
        React.createElement('path', { d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' })
      ),
      title: 'Quiet Function',
      description: 'Design that serves without announcing itself — intuitive, reliable, unobtrusive.',
    },
  ];

  return (
    <section className="nexcartia-brand-philosophy" style={{ padding: '6rem 1.5rem', background: '#fff' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <p style={{
            fontSize: '0.6875rem',
            fontWeight: 500,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#888',
            marginBottom: '1rem',
            fontFamily: '"Space Grotesk", system-ui, sans-serif',
          }}>
            Our Philosophy
          </p>
          <h2 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 300,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: '#1a1a1a',
            marginBottom: '1rem',
            fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
          }}>
            Designed for the Long Now
          </h2>
          <p style={{
            fontSize: '1.125rem',
            lineHeight: 1.7,
            color: '#666',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
            maxWidth: '60ch',
            margin: '0 auto',
          }}>
            We believe the best products are the ones you never need to replace.
            Every Nexcartia item is engineered with intention — to reduce waste,
            elevate daily rituals, and quietly improve the way you live.
          </p>
        </header>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2rem',
        }}>
          {values.map((value, index) => (
            <article key={index} style={{ textAlign: 'center', padding: '0 1rem' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '72px',
                height: '72px',
                border: '1px solid #e8e4dc',
                borderRadius: '0',
                marginBottom: '1.5rem',
                color: '#1a1a1a',
              }}>
                {value.icon}
              </div>
              <h3 style={{
                fontSize: '1.125rem',
                fontWeight: 400,
                lineHeight: 1.3,
                color: '#1a1a1a',
                marginBottom: '0.75rem',
                fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
              }}>
                {value.title}
              </h3>
              <p style={{
                fontSize: '0.9375rem',
                lineHeight: 1.6,
                color: '#666',
                fontFamily: '"Inter Tight", system-ui, sans-serif',
              }}>
                {value.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// Newsletter Signup Section
// ============================================================================

const NewsletterSignup: React.FC<{ locale?: string }> = ({ locale = 'en' }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    // Simulate API call
    await new Promise(r => setTimeout(r, 1000));
    setStatus('success');
    setEmail('');
    setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <section className="nexcartia-newsletter" style={{ padding: '6rem 1.5rem', background: '#1a1a1a' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <p style={{
          fontSize: '0.6875rem',
          fontWeight: 500,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: '#888',
          marginBottom: '1rem',
          fontFamily: '"Space Grotesk", system-ui, sans-serif',
        }}>
          Stay Connected
        </p>
        <h2 style={{
          fontSize: 'clamp(2rem, 5vw, 3rem)',
          fontWeight: 300,
          lineHeight: 1.15,
          letterSpacing: '-0.02em',
          color: '#f2f0ec',
          marginBottom: '1.5rem',
          fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
        }}>
          Join the Nexcartia Community
        </h2>
        <p style={{
          fontSize: '1.125rem',
          lineHeight: 1.7,
          color: '#aaa',
          marginBottom: '2rem',
          fontFamily: '"Inter Tight", system-ui, sans-serif',
        }}>
          Early access to new collections, design stories, and considered living insights.
          No spam, just thoughtful updates.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={status === 'submitting' || status === 'success'}
              style={{
                flex: 1,
                padding: '1rem 1.25rem',
                fontSize: '0.9375rem',
                color: '#f2f0ec',
                backgroundColor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '0',
                fontFamily: '"Inter Tight", system-ui, sans-serif',
                outline: 'none',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = '#fff'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
            <button
              type="submit"
              disabled={status === 'submitting' || status === 'success' || !email}
              style={{
                padding: '1rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#1a1a1a',
                backgroundColor: '#f2f0ec',
                border: 'none',
                borderRadius: '0',
                cursor: status === 'submitting' || status === 'success' || !email ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s ease, opacity 0.2s ease',
                fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
                whiteSpace: 'nowrap',
                opacity: status === 'submitting' || status === 'success' || !email ? 0.5 : 1,
              }}
            >
              {status === 'submitting' ? 'Subscribing...' : status === 'success' ? 'Subscribed!' : 'Subscribe'}
            </button>
          </div>
          <p style={{
            fontSize: '0.75rem',
            color: '#666',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
          }}>
            By subscribing, you agree to our Privacy Policy.
          </p>
        </form>
      </div>
    </section>
  );
};

// ============================================================================
// Footer Component
// ============================================================================

const Footer: React.FC<{ locale?: string }> = ({ locale = 'en' }) => {
  const currentYear = new Date().getFullYear();

  const navSections = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', href: '/shop' },
        { label: 'Pet', href: '/shop?category=pet' },
        { label: 'Smart Home', href: '/shop?category=smart-home' },
        { label: 'Travel Gear', href: '/shop?category=travel-gear' },
        { label: 'New Arrivals', href: '/shop?sort=new' },
      ],
    },
    {
      title: 'About',
      links: [
        { label: 'Our Story', href: '/about' },
        { label: 'Design Philosophy', href: '/philosophy' },
        { label: 'Sustainability', href: '/sustainability' },
        { label: 'Journal', href: '/journal' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Contact', href: '/contact' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Shipping & Returns', href: '/shipping-returns' },
        { label: 'Warranty', href: '/warranty' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'My Account', href: '/account' },
        { label: 'Order History', href: '/account/orders' },
        { label: 'Wishlist', href: '/account/wishlist' },
        { label: 'Settings', href: '/account/settings' },
      ],
    },
  ];

  const socialLinks = [
    { label: 'Instagram', href: 'https://instagram.com', icon: React.createElement('svg', { width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' }, React.createElement('rect', { x: '2', y: '2', width: '20', height: '20', rx: '5', ry: '5' }), React.createElement('path', { d: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z' }), React.createElement('line', { x1: '17.5', y1: '6.5', x2: '17.51', y2: '6.5' })) },
    { label: 'Twitter', href: 'https://twitter.com', icon: React.createElement('svg', { width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' }, React.createElement('path', { d: 'M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z' })) },
    { label: 'Pinterest', href: 'https://pinterest.com', icon: React.createElement('svg', { width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' }, React.createElement('line', { x1: '12', y1: '17', x2: '12', y2: '22' }), React.createElement('path', { d: 'M5 17h14v-2.5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2.5' }), React.createElement('circle', { cx: '12', cy: '12', r: '10' })) },
    { label: 'Email', href: 'mailto:hello@nexcartia.com', icon: React.createElement('svg', { width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' }, React.createElement('path', { d: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z' }), React.createElement('polyline', { points: '22,6 12,13 2,6' })) },
  ];

  return (
    <footer className="nexcartia-footer" style={{ background: '#fff', borderTop: '1px solid #e8e4dc' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 1.5rem 2rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr repeat(4, 1fr)',
          gap: '3rem',
          marginBottom: '4rem',
        }}>
          {/* Brand */}
          <div style={{ gridColumn: 'span 1' }}>
            <h3 style={{
              fontSize: '1.5rem',
              fontWeight: 300,
              letterSpacing: '-0.01em',
              color: '#1a1a1a',
              marginBottom: '1rem',
              fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
            }}>
              Nexcartia
            </h3>
            <p style={{
              fontSize: '0.9375rem',
              lineHeight: 1.7,
              color: '#666',
              marginBottom: '1.5rem',
              fontFamily: '"Inter Tight", system-ui, sans-serif',
            }}>
              Considered essentials for modern living.
              Designed to last, priced fairly, made responsibly.
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  style={{
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid #e8e4dc',
                    borderRadius: '0',
                    color: '#666',
                    transition: 'border-color 0.2s ease, color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#1a1a1a';
                    e.currentTarget.style.color = '#1a1a1a';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#e8e4dc';
                    e.currentTarget.style.color = '#666';
                  }}
                  aria-label={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Nav Sections */}
          {navSections.map((section) => (
            <nav key={section.title}>
              <h4 style={{
                fontSize: '0.6875rem',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#444',
                marginBottom: '1rem',
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
              }}>
                {section.title}
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      style={{
                        fontSize: '0.9375rem',
                        color: '#666',
                        textDecoration: 'none',
                        transition: 'color 0.2s ease',
                        fontFamily: '"Inter Tight", system-ui, sans-serif',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#1a1a1a'}
                      onMouseLeave={(e) => e.currentTarget.style.color = '#666'}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom Bar */}
        <div style={{
          paddingTop: '2rem',
          borderTop: '1px solid #e8e4dc',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}>
          <p style={{
            fontSize: '0.8125rem',
            color: '#888',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
          }}>
            © {currentYear} Nexcartia. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: '2rem' }}>
            <a href="/privacy" style={{ fontSize: '0.8125rem', color: '#888', textDecoration: 'none', fontFamily: '"Inter Tight", system-ui, sans-serif' }}>Privacy Policy</a>
            <a href="/terms" style={{ fontSize: '0.8125rem', color: '#888', textDecoration: 'none', fontFamily: '"Inter Tight", system-ui, sans-serif' }}>Terms of Service</a>
            <a href="/accessibility" style={{ fontSize: '0.8125rem', color: '#888', textDecoration: 'none', fontFamily: '"Inter Tight", system-ui, sans-serif' }}>Accessibility</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

// ============================================================================
// Main Home Page Component
// ============================================================================

const HomePageContent: React.FC<HomePageProps> = ({ locale = 'en', className = '' }) => {
  const [products, setProducts] = useState<NexcartiaProduct[]>([]);
  const [collections, setCollections] = useState<NexcartiaCollection[]>([]);
  const [categories, setCategories] = useState<{ id: string; label: string; handle: string }[]>([]);
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { cart, addItem, isLoading: cartLoading } = useCart();

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [productsData, collectionsData, categoriesData] = await Promise.all([
          getProducts(),
          getCollections(),
          getCategories(),
        ]);
        setProducts(productsData);
        setCollections(collectionsData);
        setCategories(categoriesData);
      } catch (err) {
        console.error('Failed to load home page data:', err);
        setError('Failed to load products. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleAddToCart = useCallback(async (product: NexcartiaProduct, variant: NexcartiaVariant) => {
    try {
      await addItem(product.id, variant, 1);
    } catch (err) {
      console.error('Add to cart failed:', err);
    }
  }, [addItem]);

  const handleQuickView = useCallback((product: NexcartiaProduct) => {
    // Quick view is handled by CatalogGrid's internal state
    console.log('Quick view:', product.title);
  }, []);

  const handleCategoryChange = useCallback(async (category: ProductCategory | 'all') => {
    setActiveCategory(category);
    try {
      setLoading(true);
      const productsData = await getProducts(category);
      setProducts(productsData);
    } catch (err) {
      console.error('Failed to load category products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Hero content
  const heroProps = {
    headline: 'Considered Essentials for Modern Living',
    subtitle: 'Three categories. One philosophy. Products designed to last.',
    ctaLabel: 'Explore Collections',
    ctaHref: '#categories',
    className: 'nexcartia-home-hero',
  };

  if (loading) {
    return (
      <div className={`nexcartia-home-page ${className}`} style={{ minHeight: '100vh', background: '#faf8f5' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div style={{ textAlign: 'center', fontFamily: '"Inter Tight", system-ui, sans-serif' }}>
            <div style={{
              width: '48px',
              height: '48px',
              border: '2px solid #e8e4dc',
              borderTopColor: '#1a1a1a',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1.5rem',
            }} />
            <style>{`
              @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
            <p style={{ fontSize: '1.125rem', color: '#666' }}>Loading Nexcartia...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`nexcartia-home-page ${className}`} style={{ minHeight: '100vh', background: '#faf8f5', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '400px', fontFamily: '"Inter Tight", system-ui, sans-serif' }}>
          <p style={{ fontSize: '1.5rem', fontWeight: 300, color: '#1a1a1a', marginBottom: '1rem' }}>Something went wrong</p>
          <p style={{ fontSize: '1rem', color: '#666', marginBottom: '2rem' }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '0.875rem 2rem',
              fontSize: '0.75rem',
              fontWeight: 500,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#f2f0ec',
              backgroundColor: '#1a1a1a',
              border: 'none',
              borderRadius: '0',
              cursor: 'pointer',
              fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`nexcartia-home-page ${className}`}>
      {/* Hero Section */}
      <Hero {...heroProps} />

      {/* Category Showcase */}
      <CategoryShowcase
        categories={CATEGORY_DATA}
        onCategoryClick={handleCategoryChange}
        locale={locale}
      />

      {/* Editorial Narrative - Brand Philosophy */}
      <EditorialSection
        title="Why We Exist"
        subtitle="Our Philosophy"
        align="center"
        background="warm"
        content={
          <>
            <p style={{ marginBottom: '1.5rem' }}>
              The modern marketplace is loud. Endless options, manufactured urgency,
              planned obsolescence. We started Nexcartia because we wanted something different —
              a place where every product earns its place in your life.
            </p>
            <p style={{ marginBottom: '1.5rem' }}>
              Our three categories — Pet, Smart Home, Travel Gear — represent the three domains
              where considered design matters most: the companions who share our homes,
              the spaces we inhabit daily, and the journeys that expand our world.
            </p>
            <p>
              We don't chase trends. We engineer for the long now.
              Every material, every detail, every decision is made with a simple question:
              will this still matter in ten years?
            </p>
          </>
        }
      />

      {/* Featured Products */}
      <FeaturedProducts
        products={products}
        title="Featured Essentials"
        subtitle="Curated from our latest collections"
        onAddToCart={handleAddToCart}
        onQuickView={handleQuickView}
        maxProducts={4}
        locale={locale}
      />

      {/* Brand Values */}
      <BrandPhilosophy locale={locale} />

      {/* Newsletter */}
      <NewsletterSignup locale={locale} />

      {/* Footer */}
      <Footer locale={locale} />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={cart.isOpen}
        onClose={() => { /* close handled by context */ }}
        locale={locale}
      />
    </div>
  );
};

// ============================================================================
// Export with Provider Wrapper
// ============================================================================

export const HomePage: React.FC<HomePageProps> = (props) => {
  return (
    <CartProvider>
      <HomePageContent {...props} />
    </CartProvider>
  );
};

export default HomePage;