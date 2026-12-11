/**
 * Nexcartia Cart Drawer Component
 * Local cart state management with Shopify checkout handoff
 * Works with Next.js, Vite+React, and Shopify theme integration
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { CartState, CartItem, NexcartiaVariant, ProductCategory } from '../../types/nexcartia';
import {
  getCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  setCartOpen,
  getCheckoutUrl,
  validateCartForCheckout,
  formatPrice,
  isMockMode
} from '../../lib/shopify-adapter';

// ============================================================================
// Types
// ============================================================================

export interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart?: (productId: string, variant: NexcartiaVariant, quantity?: number) => Promise<void>;
  locale?: string;
  className?: string;
}

export interface CartIconProps {
  itemCount: number;
  onClick: () => void;
  className?: string;
  'aria-label'?: string;
}

// ============================================================================
// Cart Context for Global State Management
// ============================================================================

interface CartContextValue {
  cart: CartState;
  addItem: (productId: string, variant: NexcartiaVariant, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, variantId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string, variantId: string) => Promise<void>;
  clear: () => Promise<void>;
  openCart: () => Promise<void>;
  closeCart: () => Promise<void>;
  toggleCart: () => Promise<void>;
  proceedToCheckout: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const CartContext = React.createContext<CartContextValue | null>(null);

export const useCart = (): CartContextValue => {
  const context = React.useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// ============================================================================
// Cart Provider Component
// ============================================================================

export interface CartProviderProps {
  children: React.ReactNode;
  initialCart?: Partial<CartState>;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children, initialCart }) => {
  const [cart, setCart] = useState<CartState>({
    items: [],
    itemCount: 0,
    subtotal: 0,
    isOpen: false,
    ...initialCart,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load cart on mount
  useEffect(() => {
    const loadCart = async () => {
      try {
        setIsLoading(true);
        const loadedCart = await getCart();
        setCart(loadedCart);
      } catch (err) {
        console.error('Failed to load cart:', err);
        setError('Failed to load cart');
      } finally {
        setIsLoading(false);
      }
    };
    loadCart();
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const loadedCart = await getCart();
      setCart(loadedCart);
    } catch (err) {
      console.error('Failed to refresh cart:', err);
    }
  }, []);

  const addItem = useCallback(async (productId: string, variant: NexcartiaVariant, quantity: number = 1) => {
    try {
      setIsLoading(true);
      setError(null);
      const newCart = await addToCart(productId, variant.id, quantity);
      setCart(newCart);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add to cart';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateQuantity = useCallback(async (productId: string, variantId: string, quantity: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const newCart = await updateCartQuantity(productId, variantId, quantity);
      setCart(newCart);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update cart';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const removeItem = useCallback(async (productId: string, variantId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const newCart = await removeFromCart(productId, variantId);
      setCart(newCart);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove from cart';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clear = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const newCart = await clearCart();
      setCart(newCart);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to clear cart';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openCart = useCallback(async () => {
    try {
      const newCart = await setCartOpen(true);
      setCart(newCart);
    } catch (err) {
      console.error('Failed to open cart:', err);
    }
  }, []);

  const closeCart = useCallback(async () => {
    try {
      const newCart = await setCartOpen(false);
      setCart(newCart);
    } catch (err) {
      console.error('Failed to close cart:', err);
    }
  }, []);

  const toggleCart = useCallback(async () => {
    if (cart.isOpen) {
      await closeCart();
    } else {
      await openCart();
    }
  }, [cart.isOpen, closeCart, openCart]);

  const proceedToCheckout = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const validation = validateCartForCheckout(cart);
      if (!validation.valid) {
        throw new Error(`Missing Shopify variant IDs for: ${validation.missingGids.join(', ')}`);
      }

      const checkoutUrl = await getCheckoutUrl();

      // In a real app, this would redirect to Shopify Checkout
      if (typeof window !== 'undefined') {
        window.location.href = checkoutUrl;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to proceed to checkout';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [cart]);

  const value = useMemo(() => ({
    cart,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    openCart,
    closeCart,
    toggleCart,
    proceedToCheckout,
    isLoading,
    error,
  }), [cart, addItem, updateQuantity, removeItem, clear, openCart, closeCart, toggleCart, proceedToCheckout, isLoading, error]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// ============================================================================
// Cart Icon Component (Header)
// ============================================================================

export const CartIcon: React.FC<CartIconProps> = ({
  itemCount,
  onClick,
  className = '',
  'aria-label': ariaLabel = 'Shopping cart'
}) => {
  return (
    <button
      onClick={onClick}
      className={`nexcartia-cart-icon ${className}`}
      aria-label={`${ariaLabel} (${itemCount} items)`}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '44px',
        height: '44px',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        color: '#1a1a1a',
        transition: 'color 0.2s ease',
      }}
      onMouseEnter={(e) => e.currentTarget.style.color = '#666'}
      onMouseLeave={(e) => e.currentTarget.style.color = '#1a1a1a'}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>

      {itemCount > 0 && (
        <span
          className="nexcartia-cart-icon__badge"
          style={{
            position: 'absolute',
            top: '2px',
            right: '2px',
            minWidth: '18px',
            height: '18px',
            padding: '0 4px',
            fontSize: '0.625rem',
            fontWeight: 600,
            lineHeight: '18px',
            textAlign: 'center',
            color: '#fff',
            backgroundColor: '#c96a4a',
            borderRadius: '9px',
            fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
          }}
          aria-hidden="true"
        >
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </button>
  );
};

// ============================================================================
// Cart Item Component
// ============================================================================

interface CartItemComponentProps {
  item: CartItem;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
  locale?: string;
}

const CartItemComponent: React.FC<CartItemComponentProps> = ({ item, onUpdateQuantity, onRemove, locale = 'en' }) => {
  const categoryLabels: Record<ProductCategory, string> = {
    pet: 'Pet',
    'smart-home': 'Smart Home',
    'travel-gear': 'Travel Gear',
  };

  return (
    <div
      className="nexcartia-cart-drawer__item"
      style={{
        display: 'flex',
        gap: '1rem',
        padding: '1rem 0',
        borderBottom: '1px solid #f0ebe5',
      }}
    >
      {/* Product Image */}
      <div style={{ position: 'relative', width: '72px', height: '72px', flexShrink: 0, background: '#f2f0ec' }}>
        <img
          src={item.image}
          alt={`${item.title} - ${item.variantTitle}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          loading="lazy"
        />
      </div>

      {/* Product Details */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
        <span style={{
          fontSize: '0.625rem',
          fontWeight: 500,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: '#888',
          fontFamily: '"Space Grotesk", system-ui, sans-serif',
        }}>
          {categoryLabels[item.category]}
        </span>

        <h4 style={{
          fontSize: '0.9375rem',
          fontWeight: 400,
          lineHeight: 1.3,
          color: '#1a1a1a',
          margin: 0,
          fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
        }}>
          {item.title}
        </h4>

        <p style={{
          fontSize: '0.8125rem',
          fontWeight: 300,
          color: '#666',
          margin: 0,
          fontFamily: '"Inter Tight", system-ui, sans-serif',
        }}>
          {item.variantTitle}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.25rem' }}>
          <span style={{
            fontSize: '1rem',
            fontWeight: 500,
            color: '#1a1a1a',
            fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
          }}>
            {formatPrice(item.price)}
          </span>

          {/* Quantity Selector */}
          <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e8e4dc' }}>
            <button
              onClick={() => onUpdateQuantity(item.quantity - 1)}
              disabled={item.quantity <= 1}
              style={{
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                borderRight: '1px solid #e8e4dc',
                cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer',
                color: item.quantity <= 1 ? '#ccc' : '#1a1a1a',
                fontSize: '1.125rem',
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
              }}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span style={{
              width: '40px',
              textAlign: 'center',
              fontSize: '0.875rem',
              fontWeight: 500,
              color: '#1a1a1a',
              fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
            }}>
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQuantity(item.quantity + 1)}
              style={{
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                borderLeft: '1px solid #e8e4dc',
                cursor: 'pointer',
                color: '#1a1a1a',
                fontSize: '1.125rem',
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
              }}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Remove Button */}
      <button
        onClick={onRemove}
        style={{
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          border: 'none',
          borderRadius: '0',
          cursor: 'pointer',
          color: '#999',
          transition: 'color 0.2s ease',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#c96a4a'}
        onMouseLeave={(e) => e.currentTarget.style.color = '#999'}
        aria-label={`Remove ${item.title} ${item.variantTitle} from cart`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
};

// ============================================================================
// Cart Drawer Component
// ============================================================================

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  locale = 'en',
  className = '',
}) => {
  const { cart, updateQuantity, removeItem, clear, proceedToCheckout, isLoading, error } = useCart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!mounted) return null;
  if (!isOpen) return null;

  const itemTotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      {/* Overlay */}
      <div
        className="nexcartia-cart-drawer__overlay"
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 999,
          backgroundColor: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(2px)',
          opacity: 1,
          transition: 'opacity 0.3s ease',
        }}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className={`nexcartia-cart-drawer ${className}`}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          zIndex: 1000,
          width: '100%',
          maxWidth: '420px',
          background: '#fff',
          boxShadow: '-20px 0 60px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          transform: 'translateX(0)',
          transition: 'transform 0.3s ease',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <header style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.5rem',
          borderBottom: '1px solid #e8e4dc',
        }}>
          <h2 style={{
            fontSize: '1.125rem',
            fontWeight: 400,
            letterSpacing: '-0.01em',
            color: '#1a1a1a',
            margin: 0,
            fontFamily: '"Inter Tight", "Space Grotesk", system-ui, sans-serif',
          }}>
            Your Cart
          </h2>
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 500,
            color: '#888',
            fontFamily: '"Space Grotesk", system-ui, sans-serif',
          }}>
            {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'}
          </span>
        </header>

        {/* Error Message */}
        {error && (
          <div style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#fef2f2',
            borderBottom: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: '0.8125rem',
            fontFamily: '"Inter Tight", system-ui, sans-serif',
          }}>
            {error}
          </div>
        )}

        {/* Cart Items */}
        <div
          className="nexcartia-cart-drawer__items"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          {cart.items.length === 0 ? (
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              color: '#888',
              fontFamily: '"Inter Tight", system-ui, sans-serif',
            }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem', opacity: 0.5 }}>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <p style={{ fontSize: '1.125rem', marginBottom: '0.5rem', fontWeight: 400 }}>Your cart is empty</p>
              <p style={{ fontSize: '0.875rem' }}>Add something from the shop</p>
            </div>
          ) : (
            cart.items.map((item) => (
              <CartItemComponent
                key={`${item.productId}-${item.variantId}`}
                item={item}
                onUpdateQuantity={(quantity) => updateQuantity(item.productId, item.variantId, quantity)}
                onRemove={() => removeItem(item.productId, item.variantId)}
                locale={locale}
              />
            ))
          )}
        </div>

        {/* Cart Footer */}
        {cart.items.length > 0 && (
          <footer style={{
            padding: '1.5rem',
            borderTop: '1px solid #e8e4dc',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}>
            {/* Subtotal */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}>
              <span style={{
                fontSize: '0.875rem',
                fontWeight: 400,
                color: '#666',
                fontFamily: '"Inter Tight", system-ui, sans-serif',
              }}>
                Subtotal
              </span>
              <span style={{
                fontSize: '1.25rem',
                fontWeight: 500,
                color: '#1a1a1a',
                fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
              }}>
                {formatPrice(itemTotal)}
              </span>
            </div>

            {/* Shipping Note */}
            <p style={{
              fontSize: '0.75rem',
              color: '#888',
              fontFamily: '"Inter Tight", system-ui, sans-serif',
              margin: 0,
            }}>
              Shipping and taxes calculated at checkout
            </p>

            {/* Checkout Button */}
            <button
              onClick={proceedToCheckout}
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '1rem',
                fontSize: '0.8125rem',
                fontWeight: 500,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: '#f2f0ec',
                backgroundColor: '#1a1a1a',
                border: 'none',
                borderRadius: '0',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s ease, transform 0.1s ease',
                fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = '#333';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = '#1a1a1a';
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              {isLoading ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ animation: 'spin 1s linear infinite' }}>
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" />
                  </svg>
                  <style>{`
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                  `}</style>
                  Redirecting to checkout...
                </>
              ) : (
                `Proceed to Checkout`
              )}
            </button>

            {/* Continue Shopping */}
            <button
              onClick={onClose}
              style={{
                width: '100%',
                padding: '0.75rem',
                fontSize: '0.8125rem',
                fontWeight: 500,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: '#1a1a1a',
                backgroundColor: 'transparent',
                border: '1px solid #e8e4dc',
                borderRadius: '0',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease, border-color 0.2s ease',
                fontFamily: '"Space Grotesk", "Inter Tight", system-ui, sans-serif',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f2f0ec';
                e.currentTarget.style.borderColor = '#d4cfc8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.borderColor = '#e8e4dc';
              }}
            >
              Continue Shopping
            </button>

            {/* Mock Mode Indicator */}
            {isMockMode() && (
              <p style={{
                fontSize: '0.625rem',
                textAlign: 'center',
                color: '#999',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
              }}>
                Demo mode — checkout redirects to placeholder
              </p>
            )}
          </footer>
        )}
      </aside>
    </>
  );
};

// ============================================================================
// Export all components and hooks
// ============================================================================

export default CartDrawer;