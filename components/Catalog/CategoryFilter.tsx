import React from 'react';
import type { CategoryFilter as CategoryFilterType, ProductCategory } from '../../types/nexcartia';

export interface CategoryFilterProps {
  categories: { id: string; label: string; handle: string }[];
  activeCategory: CategoryFilterType;
  onChange: (category: CategoryFilterType) => void;
  className?: string;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  activeCategory,
  onChange,
  className = '',
}) => {
  return (
    <div
      className={`nexcartia-category-filter ${className}`}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.75rem',
        marginBottom: '4rem',
        justifyContent: 'center',
      }}
      role="tablist"
      aria-label="Product categories"
    >
      {categories.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`panel-${cat.id}`}
            id={`tab-${cat.id}`}
            onClick={() => onChange(cat.id as ProductCategory | 'all')}
            className={`nexcartia-category-filter__button ${isActive ? 'is-active' : ''}`}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: 'var(--font-size-xs, 12px)',
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: isActive ? 'var(--color-paper, #fff)' : 'var(--color-ink, #1a1a1a)',
              backgroundColor: isActive ? 'var(--color-ink, #1a1a1a)' : 'transparent',
              border: '1px solid var(--color-ink, #1a1a1a)',
              borderRadius: 'var(--radius-full, 999px)',
              cursor: 'pointer',
              transition: 'all var(--motion-base) var(--ease-out-expo)',
              fontFamily: 'var(--font-ui, sans-serif)',
              position: 'relative',
              overflow: 'hidden',
              transform: isActive ? 'scale(1.05)' : 'scale(1)',
            }}
          >
            {cat.label}
            {isActive && (
              <span
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: '20%',
                  right: '20%',
                  height: '2px',
                  background: 'var(--color-accent, #f04d23)',
                  animation: 'nexcartia-slide-up 0.3s var(--ease-out-back)',
                }}
              />
            )}
          </button>
        );
      })}
      <style>{`
        @keyframes nexcartia-slide-up {
          from { transform: translateY(4px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .nexcartia-category-filter__button:hover:not(.is-active) {
          background-color: var(--color-rule, rgba(0,0,0,0.05));
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
};
