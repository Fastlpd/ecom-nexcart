/**
 * Nexcartia Motion Tokens
 * Centralized timing and easing constants for consistent motion across the storefront.
 * These should match the CSS variables in themes.
 */

export const MOTION_TOKENS = {
  timings: {
    fast: 120,      // pill press, badge count
    base: 200,      // hover lift, image scale
    modal: 220,     // quick-view panel
    drawer: 280,    // cart drawer slide
    hero: 12000,    // full hero scrub duration
  },
  easings: {
    // cubic-bezier(0.19, 1, 0.22, 1)
    outExpo: [0.19, 1, 0.22, 1],
    // cubic-bezier(0.34, 1.56, 0.64, 1)
    outBack: [0.34, 1.56, 0.64, 1],
    // cubic-bezier(0.4, 0, 0.2, 1)
    easeInOut: [0.4, 0, 0.2, 1],
  },
  springs: {
    // Framer Motion spring configs
    gentle: { type: 'spring', stiffness: 100, damping: 20, mass: 1 },
    snappy: { type: 'spring', stiffness: 300, damping: 30, mass: 1 },
    bouncy: { type: 'spring', stiffness: 200, damping: 10, mass: 1 },
  }
} as const;

export type MotionTimings = typeof MOTION_TOKENS.timings;
export type MotionEasings = typeof MOTION_TOKENS.easings;
export type MotionSprings = typeof MOTION_TOKENS.springs;
