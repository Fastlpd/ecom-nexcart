const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const dotenv = require('dotenv');
const { renderPinterestTemplate } = require('./templates/pinterest-template');
const { VideoRenderValidationError, renderVideoToMp4 } = require('./renderer/video-renderer');
const { launchBrowser } = require('./core/puppeteer');

dotenv.config({ path: path.join(__dirname, '.env') });

// Supported locales
const SUPPORTED_LOCALES = ['en', 'es', 'fr', 'ja'];
const DEFAULT_LOCALE = 'en';

function detectLocale(request) {
  // Check ?lang= query param first
  const queryLang = request.query?.lang;
  if (queryLang && SUPPORTED_LOCALES.includes(queryLang)) {
    return queryLang;
  }
  // Fall back to Accept-Language header
  const acceptLanguage = request.get('accept-language') || '';
  for (const locale of SUPPORTED_LOCALES) {
    if (acceptLanguage.includes(locale)) {
      return locale;
    }
  }
  return DEFAULT_LOCALE;
}

async function loadLocale(localeCode) {
  try {
    const localePath = path.join(__dirname, 'storefront', 'locales', `${localeCode}.json`);
    const content = await fs.readFile(localePath, 'utf-8');
    return JSON.parse(content);
  } catch {
    // Fallback to English
    const localePath = path.join(__dirname, 'storefront', 'locales', 'en.json');
    const content = await fs.readFile(localePath, 'utf-8');
    return JSON.parse(content);
  }
}

function renderStorefrontHtml(locale, theme = 'editorial') {
  const t = locale;
  const dir = t.dir || 'ltr';
  const themeCss = `/storefront/themes/${theme}.css`;
  const products = Object.values(t.products);

  return `<!doctype html>
<html lang="${t.code}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(t.hero.title)} — ${escapeHtml(t.hero.subtitle)}</title>
  <meta name="description" content="${escapeHtml(t.hero.description)}">
  <link rel="stylesheet" href="${themeCss}" media="print" onload="this.media='all'">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root { color-scheme: light dark; }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; font-family: 'Inter', system-ui, sans-serif; line-height: 1.6; }
    a { color: inherit; text-decoration: none; }
    img { max-width: 100%; height: auto; display: block; }
    [hidden] { display: none !important; }
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
    /* Skip link */
    .skip-link { position: absolute; top: -100%; left: 16px; padding: 12px 16px; background: var(--accent); color: var(--accent-fg); border-radius: 0 0 8px 8px; z-index: 10000; font-weight: 600; }
    .skip-link:focus { top: 0; }

    /* ===== CRITICAL LAYOUT & TYPOGRAPHY (inlined to prevent FOUC) ===== */
    :root {
      --color-bg: #faf9f6;
      --color-bg-elevated: #ffffff;
      --color-bg-muted: #f0ede6;
      --color-fg: #1a1816;
      --color-fg-muted: #6b6760;
      --color-accent: #c85a38;
      --color-accent-hover: #b04d2f;
      --color-border: #e0ddd5;
      --color-border-strong: #d0ccc5;
      --color-focus: #c85a38;
      --font-sans: 'Inter', system-ui, sans-serif;
      --font-serif: 'Space Grotesk', system-ui, sans-serif;
      --space-1: 4px;
      --space-2: 8px;
      --space-3: 12px;
      --space-4: 16px;
      --space-5: 20px;
      --space-6: 24px;
      --space-8: 32px;
      --space-10: 40px;
      --space-12: 48px;
      --space-16: 64px;
      --radius-sm: 4px;
      --radius-md: 8px;
      --radius-lg: 12px;
      --radius-full: 999px;
      --shadow-sm: 0 1px 2px rgba(26,24,22,0.05);
      --shadow-md: 0 4px 12px rgba(26,24,22,0.08);
      --shadow-lg: 0 12px 28px rgba(26,24,22,0.12);
      --transition-fast: 120ms;
      --transition-normal: 200ms;
      --transition-slow: 350ms;
      --text-xs: 0.75rem;
      --text-sm: 0.875rem;
      --text-base: 1rem;
      --text-lg: 1.125rem;
      --text-xl: 1.5rem;
      --text-2xl: 2rem;
      --text-3xl: 2.5rem;
      --z-sticky: 100;
      --container-max: 1280px;
      --container-padding: 24px;
    }

    /* Container & header */
    .container { max-width: var(--container-max); margin: 0 auto; padding: 0 var(--container-padding); }
    .header-inner { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); padding: var(--space-4) 0; }
    .logo { display: flex; align-items: center; gap: var(--space-3); font-family: var(--font-serif); font-size: var(--text-xl); font-weight: 700; color: var(--color-fg); }
    .nav-list { display: flex; gap: var(--space-6); list-style: none; margin: 0; padding: 0; }
    .nav-link { font-size: var(--text-sm); font-weight: 500; color: var(--color-fg-muted); transition: color var(--transition-fast); }
    .nav-link:hover { color: var(--color-fg); }
    .header-controls { display: flex; align-items: center; gap: var(--space-4); }
    .locale-selector, .theme-selector { display: flex; gap: var(--space-2); }
    .locale-btn, .theme-btn { padding: var(--space-1) var(--space-3); font-size: var(--text-xs); font-weight: 600; color: var(--color-fg-muted); background: transparent; border: 1px solid var(--color-border); border-radius: var(--radius-full); cursor: pointer; transition: all var(--transition-fast); }
    .locale-btn.active, .theme-btn.active { color: #fff; background: var(--color-accent); border-color: var(--color-accent); }

    /* Hero */
    .hero { padding: var(--space-16) 0; }
    .hero-content { max-width: 720px; }
    .hero-title { font-family: var(--font-serif); font-size: clamp(var(--text-3xl), 5vw, 4rem); font-weight: 700; line-height: 1.1; color: var(--color-fg); margin: 0 0 var(--space-4); }
    .hero-subtitle { font-size: var(--text-xl); color: var(--color-fg-muted); margin: 0 0 var(--space-4); }
    .hero-description { font-size: var(--text-lg); color: var(--color-fg-muted); margin: 0 0 var(--space-6); max-width: 560px; }
    .hero-ctas { display: flex; gap: var(--space-4); flex-wrap: wrap; }
    .btn { display: inline-flex; align-items: center; justify-content: center; padding: var(--space-3) var(--space-6); font-size: var(--text-sm); font-weight: 600; border-radius: var(--radius-md); cursor: pointer; transition: all var(--transition-fast); border: none; }
    .btn-primary { background: var(--color-accent); color: #fff; }
    .btn-primary:hover { background: var(--color-accent-hover); }
    .btn-secondary { background: var(--color-bg-muted); color: var(--color-fg); border: 1px solid var(--color-border); }
    .btn-secondary:hover { background: var(--color-border); }

    /* Section header */
    .section-header { text-align: center; margin-bottom: var(--space-10); }
    .section-title { font-family: var(--font-serif); font-size: var(--text-3xl); font-weight: 700; color: var(--color-fg); margin: 0 0 var(--space-2); }
    .section-subtitle { font-size: var(--text-lg); color: var(--color-fg-muted); margin: 0; }

    /* Product tabs */
    .product-tabs { display: flex; justify-content: center; gap: var(--space-2); margin-bottom: var(--space-8); flex-wrap: wrap; }
    .tab-btn { padding: var(--space-2) var(--space-5); font-size: var(--text-sm); font-weight: 600; color: var(--color-fg-muted); background: transparent; border: 1px solid var(--color-border); border-radius: var(--radius-full); cursor: pointer; transition: all var(--transition-fast); }
    .tab-btn:hover { color: var(--color-fg); border-color: var(--color-border-strong); }
    .tab-btn.active { color: #fff; background: var(--color-accent); border-color: var(--color-accent); }

    /* ===== PRODUCT CARD CRITICAL STYLES ===== */
    .catalog-section { position: relative; }
    .scroll-progress { position: fixed; top: 0; left: 0; height: 3px; background: var(--color-accent); transform-origin: left center; transform: scaleX(0); z-index: var(--z-sticky); pointer-events: none; }
    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: var(--space-6); }
    .product-card { position: relative; background: var(--color-bg-elevated); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; transition: transform var(--transition-normal), box-shadow var(--transition-normal), border-color var(--transition-normal); }
    .product-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); border-color: var(--color-border-strong); }
    .spotlight-ring { position: absolute; inset: -2px; border-radius: var(--radius-lg); border: 2px solid var(--color-accent); opacity: 0; pointer-events: none; transition: opacity var(--transition-normal); box-shadow: 0 0 16px rgba(200,90,56,0.5), inset 0 0 16px rgba(200,90,56,0.2); z-index: 1; }
    .product-card[data-spotlight="active"] { border-color: var(--color-accent); box-shadow: var(--shadow-lg), 0 0 32px rgba(200,90,56,0.3), 0 0 64px rgba(200,90,56,0.15); transform: translateY(-8px); z-index: 10; }
    .product-card[data-spotlight="active"] .spotlight-ring { opacity: 1; }
    .product-image-wrap { position: relative; aspect-ratio: 1; overflow: hidden; background: var(--color-bg-muted); }
    .product-image { width: 100%; height: 100%; object-fit: cover; transition: transform var(--transition-slow); }
    .product-card:hover .product-image { transform: scale(1.05); }
    .product-badge { position: absolute; top: var(--space-3); left: var(--space-3); padding: var(--space-1) var(--space-2); font-size: var(--text-xs); font-weight: 700; color: #fff; background: var(--color-accent); border-radius: var(--radius-full); z-index: 2; }
    .product-image-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(26,24,22,0.4); color: #fff; opacity: 0; transition: opacity var(--transition-normal); z-index: 2; }
    .product-card:hover .product-image-overlay { opacity: 1; }
    .product-card[data-spotlight="active"] .product-image-overlay { opacity: 1; }
    .product-info { padding: var(--space-4); }
    .product-name { font-family: var(--font-serif); font-size: var(--text-lg); font-weight: 600; color: var(--color-fg); margin: 0 0 var(--space-1); }
    .product-price { font-family: var(--font-serif); font-size: var(--text-xl); font-weight: 700; color: var(--color-accent); margin: 0 0 var(--space-3); }
    .product-actions { display: flex; gap: var(--space-2); }
    .action-btn { flex: 1; padding: var(--space-2) var(--space-3); font-size: var(--text-sm); font-weight: 600; border-radius: var(--radius-md); cursor: pointer; transition: all var(--transition-fast); border: 1px solid var(--color-border); background: var(--color-bg-elevated); color: var(--color-fg); }
    .action-btn.primary { background: var(--color-accent); border-color: var(--color-accent); color: #fff; }
    .action-btn.primary:hover { background: var(--color-accent-hover); }
    .action-btn.secondary:hover { background: var(--color-bg-muted); }
    .action-btn:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }

    /* Variant selector */
    .variant-selector { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-3); padding-top: var(--space-3); border-top: 1px solid var(--color-border); opacity: 0; transform: translateY(-8px); transition: opacity var(--transition-normal), transform var(--transition-normal); }
    .product-card[data-spotlight="active"] .variant-selector { opacity: 1; transform: translateY(0); }
    .variant-group { display: flex; flex-direction: column; gap: var(--space-1); min-width: 120px; }
    .variant-label { font-size: var(--text-xs); font-weight: 500; color: var(--color-fg-muted); text-transform: uppercase; letter-spacing: 0.05em; }
    .variant-options { display: flex; flex-wrap: wrap; gap: var(--space-1); }
    .variant-option { padding: var(--space-1) var(--space-3); font-size: var(--text-xs); font-weight: 500; color: var(--color-fg-muted); background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-full); cursor: pointer; transition: all var(--transition-fast); white-space: nowrap; }
    .variant-option:hover { border-color: var(--color-border-strong); color: var(--color-fg); }
    .variant-option.active { color: #fff; background: var(--color-accent); border-color: var(--color-accent); }
    .variant-option:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
    .swatch-option { width: 28px; height: 28px; border-radius: 50%; border: 2px solid transparent; cursor: pointer; transition: transform var(--transition-fast), box-shadow var(--transition-fast); position: relative; }
    .swatch-option::after { content: ''; position: absolute; inset: -3px; border-radius: 50%; border: 2px solid var(--color-accent); opacity: 0; transition: opacity var(--transition-fast); }
    .swatch-option:hover::after, .swatch-option.active::after { opacity: 1; }
    .swatch-option:hover { transform: scale(1.15); box-shadow: 0 0 0 3px rgba(200,90,56,0.3); }
    .swatch-option:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }

    /* ===== SCRUBBER CRITICAL STYLES ===== */
    .scrubber-timeline { position: relative; height: 48px; border-radius: var(--radius-lg); background: var(--color-bg-muted); border: 1px solid var(--color-border); cursor: pointer; }
    .scrubber-track { position: absolute; inset: 4px; border-radius: calc(var(--radius-lg) - 4px); background: var(--color-bg); }
    .scrubber-fill { position: absolute; top: 4px; left: 4px; bottom: 4px; border-radius: calc(var(--radius-lg) - 4px); background: var(--color-accent); transition: width 60ms cubic-bezier(0.25, 0.46, 0.45, 0.94); }
    .scrubber-handle { position: absolute; top: 50%; width: 20px; height: 20px; margin-top: -10px; border-radius: 50%; background: #fff; border: 3px solid var(--color-accent); box-shadow: 0 2px 8px rgba(26,24,22,0.2); transform: translateX(-50%); transition: transform 60ms cubic-bezier(0.25, 0.46, 0.45, 0.94); z-index: 2; }
    .scrubber-handle:hover { box-shadow: 0 4px 16px rgba(200,90,56,0.4); transform: translateX(-50%) scale(1.15); }
    .scrubber-markers { position: absolute; inset: 0; display: flex; justify-content: space-between; padding: 0 var(--space-4); pointer-events: none; }
    .scrubber-marker { width: 2px; height: 16px; margin-top: 8px; background: var(--color-border-strong); border-radius: 1px; }
    .frame-counter, .time-display { display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-serif); font-size: var(--text-sm); font-weight: 600; color: var(--color-fg); }
    .frame-preview { min-height: 60px; background: var(--color-bg-muted); border: 1px solid var(--color-border); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: var(--color-fg-muted); }

    /* ===== PREVIEW SYNC BAR ===== */
    .preview-sync-bar { position: sticky; bottom: 0; left: 0; right: 0; z-index: var(--z-sticky); padding: var(--space-4) var(--space-6); background: linear-gradient(180deg, transparent, var(--color-bg-elevated) 40%); border-top: 1px solid var(--color-border); display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); opacity: 0; transform: translateY(100%); transition: opacity var(--transition-normal), transform var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94); pointer-events: none; }
    .preview-sync-bar.visible { opacity: 1; transform: translateY(0); pointer-events: auto; }
    .preview-sync-content { display: flex; align-items: center; gap: var(--space-4); flex: 1; max-width: 800px; margin: 0 auto; }
    .preview-sync-image { width: 64px; height: 64px; border-radius: var(--radius-md); object-fit: cover; box-shadow: var(--shadow-md); }
    .preview-sync-name { font-family: var(--font-serif); font-size: var(--text-lg); font-weight: 600; color: var(--color-fg); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .preview-sync-price { font-family: var(--font-serif); font-size: var(--text-xl); font-weight: 600; color: var(--color-accent); }
    .preview-sync-btn { padding: var(--space-2) var(--space-4); font-size: var(--text-sm); font-weight: 600; border-radius: var(--radius-md); cursor: pointer; transition: all var(--transition-fast); }
    .preview-sync-btn.primary { color: #fff; background: var(--color-accent); }
    .preview-sync-btn.primary:hover { background: var(--color-accent-hover); }
    .preview-sync-btn.secondary { color: var(--color-fg); background: var(--color-bg-muted); border: 1px solid var(--color-border); }
    .preview-sync-btn.secondary:hover { background: var(--color-border); }

    /* ===== PREVIEWER FORM ===== */
    .previewer-form .control-group { opacity: 0; transform: translateY(12px); animation: fadeInUp var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards; }
    .previewer-form .control-group:nth-child(1) { animation-delay: 0ms; }
    .previewer-form .control-group:nth-child(2) { animation-delay: 40ms; }
    .previewer-form .control-group:nth-child(3) { animation-delay: 80ms; }
    .previewer-form .control-group:nth-child(4) { animation-delay: 120ms; }
    .previewer-form .control-group:nth-child(5) { animation-delay: 160ms; }
    .previewer-form .control-group:nth-child(6) { animation-delay: 200ms; }
    .previewer-form .control-group:nth-child(7) { animation-delay: 240ms; }
    .previewer-form .control-group:nth-child(8) { animation-delay: 280ms; }
    .previewer-form .control-group:nth-child(9) { animation-delay: 320ms; }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    .benefits-row .control-group[style*="display: none"] { animation: collapseOut var(--transition-fast) forwards; }
    @keyframes collapseOut { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-8px); } }
    .pin-preview-container { transition: opacity var(--transition-fast); }
    .pin-preview-container.updating { opacity: 0.5; }

    /* ===== REDUCED MOTION GUARD ===== */
    @media (prefers-reduced-motion: reduce) {
      .product-card, .product-image, .spotlight-ring, .preview-sync-bar, .product-image-overlay,
      .variant-selector, .variant-option, .swatch-option, .scrubber-handle, .scrubber-fill,
      .previewer-form .control-group, .pin-preview-container, .benefits-row .control-group {
        transition: none !important;
        animation: none !important;
        transform: none !important;
      }
      .product-card::before, .product-card::after { transition: none !important; }
      html { scroll-behavior: auto; }
    }

    /* ===== ENTRANCE ANIMATION (triggered by IntersectionObserver) ===== */
    @keyframes cardEntrance { from { opacity: 0; transform: translateY(24px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
    .product-card { animation: cardEntrance var(--transition-slow) cubic-bezier(0.25, 0.46, 0.45, 0.94) backwards; }
    .product-card.visible { animation-play-state: running; }
    .product-card:not(.visible) { animation-play-state: paused; opacity: 0; }
    .product-card:nth-child(1) { animation-delay: 0ms; }
    .product-card:nth-child(2) { animation-delay: 60ms; }
    .product-card:nth-child(3) { animation-delay: 120ms; }
    .product-card:nth-child(4) { animation-delay: 180ms; }
    .product-card:nth-child(5) { animation-delay: 240ms; }
    .product-card:nth-child(6) { animation-delay: 300ms; }

    /* ===== TAB SWITCH ANIMATION ===== */
    .tab-btn { position: relative; overflow: hidden; }
    .tab-btn::before { content: ''; position: absolute; inset: 0; background: var(--color-accent); transform: scaleX(0); transform-origin: right; transition: transform var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94); z-index: -1; }
    .tab-btn.active::before { transform: scaleX(1); transform-origin: left; }
    .tab-btn span { position: relative; z-index: 1; transition: color var(--transition-fast); }
    .tab-btn.active span { color: #fff; }

    /* ===== VARIANT SELECTION FEEDBACK ===== */
    .variant-option, .swatch-option { position: relative; }
    .variant-option:active, .swatch-option:active { transform: scale(0.95); }
    .variant-option.active { animation: variantSelect 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94); }
    .swatch-option.active { animation: variantSelect 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94); }
    @keyframes variantSelect { 0% { transform: scale(1); } 50% { transform: scale(1.15); box-shadow: 0 0 16px rgba(200,90,56,0.5); } 100% { transform: scale(1); } }

    /* ===== SPOTLIGHT TRANSITION ===== */
    .product-card { transition: transform var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94), border-color var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94); }
    .spotlight-ring { transition: opacity var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94), transform var(--transition-slow) cubic-bezier(0.25, 0.46, 0.45, 0.94); }
    .variant-selector { transition: opacity var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94), transform var(--transition-normal) cubic-bezier(0.25, 0.46, 0.45, 0.94); }

    /* ===== SCRUBBER DRAG SMOOTHNESS ===== */
    .scrubber-timeline.dragging .scrubber-fill,
    .scrubber-timeline.dragging .scrubber-handle { transition: none !important; }
    .scrubber-timeline:not(.dragging) .scrubber-fill,
    .scrubber-timeline:not(.dragging) .scrubber-handle { transition: width 60ms cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 60ms cubic-bezier(0.25, 0.46, 0.45, 0.94); }
  </style>
</head>
<body>
  <a href="#main" class="skip-link">Skip to main content</a>

  <header class="site-header" role="banner">
    <div class="container header-inner">
      <a href="/" class="logo" aria-label="${escapeHtml(t.hero.title)} — Home">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect width="32" height="32" rx="8" fill="currentColor"/><path d="M8 12h16M8 16h12M8 20h8" stroke="white" stroke-width="2.5" stroke-linecap="round"/></svg>
        <span>${escapeHtml(t.hero.title)}</span>
      </a>
      <nav class="main-nav" role="navigation" aria-label="${escapeHtml(t.nav.home)}">
        <ul class="nav-list">
          <li><a href="#storefront" class="nav-link">${escapeHtml(t.nav.storefront)}</a></li>
          <li><a href="#infrastructure" class="nav-link">${escapeHtml(t.nav.infrastructure)}</a></li>
          <li><a href="#templates" class="nav-link">${escapeHtml(t.nav.templates)}</a></li>
          <li><a href="/health" class="nav-link">${escapeHtml(t.nav.api)}</a></li>
        </ul>
      </nav>
      <div class="header-controls">
        <div class="locale-selector" role="group" aria-label="Language">
          ${SUPPORTED_LOCALES.map(l => `<button class="locale-btn ${l === t.code ? 'active' : ''}" data-lang="${l}" aria-pressed="${l === t.code}">${l.toUpperCase()}</button>`).join('')}
        </div>
        <div class="theme-selector" role="group" aria-label="${escapeHtml(t.templates.theme)}">
          ${Object.keys(t.themes.preset || {}).map(key => `<button class="theme-btn ${key === theme ? 'active' : ''}" data-theme="${key}" aria-pressed="${key === theme}">${escapeHtml(t.themes[key]?.name || key)}</button>`).join('')}
        </div>
      </div>
    </div>
  </header>

  <main id="main" role="main">
    <section class="hero" aria-labelledby="hero-title">
      <div class="container">
        <div class="hero-content">
          <h1 id="hero-title" class="hero-title">${escapeHtml(t.hero.title)}</h1>
          <p class="hero-subtitle">${escapeHtml(t.hero.subtitle)}</p>
          <p class="hero-description">${escapeHtml(t.hero.description)}</p>
          <div class="hero-ctas">
            <a href="#storefront" class="btn btn-primary">${escapeHtml(t.hero.ctaPrimary)}</a>
            <a href="/health" class="btn btn-secondary">${escapeHtml(t.hero.ctaSecondary)}</a>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="hero-graphic"></div>
        </div>
      </div>
    </section>

    <section id="storefront" class="storefront" aria-labelledby="storefront-title">
      <div class="container">
        <header class="section-header">
          <h2 id="storefront-title" class="section-title">${escapeHtml(t.storefront.title)}</h2>
          <p class="section-subtitle">${escapeHtml(t.storefront.subtitle)}</p>
        </header>
        <div class="product-tabs" role="tablist" aria-label="Product categories">
          <button role="tab" class="tab-btn active" aria-selected="true" data-tab="featured">${escapeHtml(t.storefront.featured)}</button>
          <button role="tab" class="tab-btn" aria-selected="false" data-tab="new">${escapeHtml(t.storefront.newArrivals)}</button>
          <button role="tab" class="tab-btn" aria-selected="false" data-tab="bestsellers">${escapeHtml(t.storefront.bestsellers)}</button>
        </div>
        <div class="catalog-section" role="tabpanel" aria-label="${escapeHtml(t.storefront.featured)}">
          <div class="scroll-progress" aria-hidden="true"></div>
          <div class="product-grid" role="list">
            ${products.map((p, i) => `
              <article class="product-card" data-product-index="${i}" data-spotlight="inactive" role="listitem">
                <div class="spotlight-ring" aria-hidden="true"></div>
                <div class="product-image-wrap">
                  <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800';">
                  ${p.price && t.storefront.sale ? `<span class="product-badge">${escapeHtml(t.storefront.sale)}</span>` : ''}
                  <button class="product-image-overlay" data-action="load-preview" data-product-index="${i}" aria-label="${escapeHtml(t.templates.controls.render)}: ${escapeHtml(p.name)}" hidden>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                      <span class="overlay-text">${escapeHtml(t.templates.controls.render)}</span>
                    </svg>
                  </button>
                </div>
                <div class="product-info">
                  <h3 class="product-name">${escapeHtml(p.name)}</h3>
                  <p class="product-headline">${escapeHtml(p.headline)}</p>
                  <p class="product-subtitle">${escapeHtml(p.subtitle)}</p>
                  <div class="product-meta">
                    <span class="product-price">${escapeHtml(p.price)}</span>
                  </div>
                  <div class="product-actions">
                    <button class="btn btn-primary btn-sm" data-action="quick-view">${escapeHtml(t.storefront.quickView)}</button>
                    <button class="btn btn-secondary btn-sm" data-action="add-cart">${escapeHtml(t.storefront.addToCart)}</button>
                    <button class="btn btn-outline btn-sm" data-action="load-preview" data-product-index="${i}">${escapeHtml(t.templates.controls.render)}</button>
                  </div>
                  <div class="variant-selector" data-product-index="${i}" hidden>
                    <div class="variant-group">
                      <span class="variant-label">Color</span>
                      <div class="variant-options">
                        <button class="variant-option active" data-value="default" data-product-index="${i}">Default</button>
                        <button class="variant-option" data-value="black" data-product-index="${i}">Black</button>
                        <button class="variant-option" data-value="white" data-product-index="${i}">White</button>
                        <button class="variant-option" data-value="neutral" data-product-index="${i}">Neutral</button>
                      </div>
                    </div>
                    <div class="variant-group">
                      <span class="variant-label">Size</span>
                      <div class="variant-options">
                        <button class="variant-option" data-value="sm" data-product-index="${i}">S</button>
                        <button class="variant-option active" data-value="md" data-product-index="${i}">M</button>
                        <button class="variant-option" data-value="lg" data-product-index="${i}">L</button>
                        <button class="variant-option" data-value="xl" data-product-index="${i}">XL</button>
                      </div>
                    </div>
                    <div class="variant-group">
                      <span class="variant-label">Finish</span>
                      <div class="variant-options">
                        <button class="swatch-option active" data-value="matte" data-product-index="${i}" style="background: #6b6b6b;" title="Matte" aria-label="Matte finish"></button>
                        <button class="swatch-option" data-value="glossy" data-product-index="${i}" style="background: linear-gradient(135deg, #ccc, #fff);" title="Glossy" aria-label="Glossy finish"></button>
                        <button class="swatch-option" data-value="metallic" data-product-index="${i}" style="background: linear-gradient(135deg, #b8b8b8, #e8e8e8);" title="Metallic" aria-label="Metallic finish"></button>
                        <button class="swatch-option" data-value="brushed" data-product-index="${i}" style="background: linear-gradient(135deg, #999, #ccc);" title="Brushed" aria-label="Brushed finish"></button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
          <div class="preview-sync-bar" role="status" aria-live="polite" hidden>
            <div class="preview-sync-content">
              <img class="preview-sync-image" src="" alt="" aria-hidden="true">
              <div class="preview-sync-info">
                <div class="preview-sync-name"></div>
                <div class="preview-sync-price"></div>
              </div>
              <div class="preview-sync-actions">
                <button class="preview-sync-btn primary" data-action="preview">${t.templates.controls.render}</button>
                <button class="preview-sync-btn secondary" data-action="quick-view">${t.storefront.quickView}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="view-all-wrap">
          <a href="#" class="btn btn-outline">${escapeHtml(t.storefront.viewAll)}</a>
        </div>
      </div>
    </section>

    <section id="infrastructure" class="infrastructure" aria-labelledby="infrastructure-title">
      <div class="container">
        <header class="section-header">
          <h2 id="infrastructure-title" class="section-title">${escapeHtml(t.infrastructure.title)}</h2>
          <p class="section-subtitle">${escapeHtml(t.infrastructure.subtitle)}</p>
        </header>
        <div class="infra-grid">
          ${Object.entries({
            pinterest: t.infrastructure.pinterest,
            video: t.infrastructure.video,
            shopify: t.infrastructure.shopify,
            workflow: t.infrastructure.workflow
          }).map(([key, item]) => `
            <article class="infra-card">
              <div class="infra-icon" aria-hidden="true">
                ${key === 'pinterest' ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.52 17.34c-.24.42-.66.72-1.14.72H7.62c-.48 0-.9-.3-.96-.72-.18-1.2-.18-5.82 0-7.02.06-.42.48-.72.96-.72h8.76c.48 0 .9.3.96.72.18 1.2.18 5.82 0 7.02z"/></svg>' : key === 'video' ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 4l11 7-11 7V4zm-14 12V4L4 11l11 7z"/></svg>' : key === 'shopify' ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg>'}
              </div>
              <h3 class="infra-title">${escapeHtml(item.title)}</h3>
              <p class="infra-description">${escapeHtml(item.description)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    </section>

    <section id="templates" class="templates" aria-labelledby="templates-title">
      <div class="container">
        <header class="section-header">
          <h2 id="templates-title" class="section-title">${escapeHtml(t.templates.title)}</h2>
          <p class="section-subtitle">${escapeHtml(t.templates.subtitle)}</p>
        </header>

        <div class="template-previewer">
          <div class="previewer-controls">
            <div class="control-group">
              <label for="preset-select" class="control-label">${escapeHtml(t.templates.theme)}</label>
              <select id="preset-select" class="control-input">
                ${Object.entries(t.themes.preset || {}).map(([key, name]) => `<option value="${key}">${escapeHtml(name)}</option>`).join('')}
              </select>
            </div>
            <div class="control-group">
              <label for="template-type" class="control-label">${escapeHtml(t.templates.pinterest)} / ${escapeHtml(t.templates.video)}</label>
              <select id="template-type" class="control-input">
                <option value="pinterest">${escapeHtml(t.templates.pinterest)}</option>
                <option value="video">${escapeHtml(t.templates.video)}</option>
              </select>
            </div>
          </div>

          <div class="previewer-form" id="pinterest-form">
            <div class="form-row">
              <div class="control-group">
                <label for="headline" class="control-label">${escapeHtml(t.templates.controls.headline)}</label>
                <input type="text" id="headline" class="control-input" value="Sculptural forms for modern living">
              </div>
              <div class="control-group">
                <label for="subtitle" class="control-label">${escapeHtml(t.templates.controls.subtitle)}</label>
                <input type="text" id="subtitle" class="control-input" value="Hand-thrown stoneware in matte neutrals">
              </div>
            </div>
            <div class="form-row">
              <div class="control-group">
                <label for="brand" class="control-label">${escapeHtml(t.templates.controls.brand)}</label>
                <input type="text" id="brand" class="control-input" value="NexCart Home">
              </div>
              <div class="control-group">
                <label for="price" class="control-label">${escapeHtml(t.templates.controls.price)}</label>
                <input type="text" id="price" class="control-input" value="$89.00">
              </div>
            </div>
            <div class="form-row">
              <div class="control-group">
                <label for="cta" class="control-label">${escapeHtml(t.templates.controls.cta)}</label>
                <input type="text" id="cta" class="control-input" value="Shop Collection">
              </div>
              <div class="control-group">
                <label for="productImage" class="control-label">${escapeHtml(t.templates.controls.productImage)}</label>
                <input type="url" id="productImage" class="control-input" value="https://images.unsplash.com/photo-1583496661160-4b5b5b5b5b5b?w=800">
              </div>
            </div>
            <div class="form-row benefits-row">
              <div class="control-group">
                <label for="benefit1" class="control-label">${escapeHtml(t.templates.controls.benefit1)}</label>
                <input type="text" id="benefit1" class="control-input" value="Food-safe glaze">
              </div>
              <div class="control-group">
                <label for="benefit2" class="control-label">${escapeHtml(t.templates.controls.benefit2)}</label>
                <input type="text" id="benefit2" class="control-input" value="Dishwasher safe">
              </div>
              <div class="control-group">
                <label for="benefit3" class="control-label">${escapeHtml(t.templates.controls.benefit3)}</label>
                <input type="text" id="benefit3" class="control-input" value="Artisan crafted">
              </div>
            </div>
            <div class="form-actions">
              <button type="button" id="render-preview" class="btn btn-primary">${escapeHtml(t.templates.controls.render)}</button>
              <button type="button" id="download-preview" class="btn btn-secondary" disabled>${escapeHtml(t.templates.controls.download)}</button>
            </div>
          </div>

          <div class="previewer-form" id="video-form" hidden>
            <div class="form-row">
              <div class="control-group">
                <label for="video-headline" class="control-label">${escapeHtml(t.templates.controls.headline)}</label>
                <input type="text" id="video-headline" class="control-input" value="Sculptural forms for modern living">
              </div>
              <div class="control-group">
                <label for="video-duration" class="control-label">Duration (seconds)</label>
                <input type="number" id="video-duration" class="control-input" value="15" min="5" max="60">
              </div>
            </div>
            <div class="form-row">
              <div class="control-group">
                <label for="video-width" class="control-label">Width</label>
                <input type="number" id="video-width" class="control-input" value="1080" min="360" max="1920">
              </div>
              <div class="control-group">
                <label for="video-height" class="control-label">Height</label>
                <input type="number" id="video-height" class="control-input" value="1920" min="640" max="1920">
              </div>
            </div>
            <div class="form-row">
              <div class="control-group">
                <label for="video-fps" class="control-label">FPS</label>
                <input type="number" id="video-fps" class="control-input" value="30" min="10" max="60">
              </div>
              <div class="control-group">
                <label for="video-platform" class="control-label">Platform</label>
                <select id="video-platform" class="control-input">
                  <option value="tiktok">TikTok</option>
                  <option value="reels">Instagram Reels</option>
                  <option value="shorts">YouTube Shorts</option>
                </select>
              </div>
            </div>
            <div class="form-actions">
              <button type="button" id="render-video-preview" class="btn btn-primary">Render Video Preview</button>
            </div>
          </div>

          <div class="previewer-output" aria-live="polite">
            <div class="output-tabs" role="tablist">
              <button role="tab" class="output-tab active" aria-selected="true" data-output="preview">Live Preview</button>
              <button role="tab" class="output-tab" aria-selected="false" data-output="frames">Frame Scrubber</button>
            </div>
            <div class="output-panels">
              <div role="tabpanel" class="output-panel active" data-output="preview">
                <div id="pin-preview" class="pin-preview-container"></div>
              </div>
              <div role="tabpanel" class="output-panel" data-output="frames">
                <div class="frame-scrubber">
                  <div class="scrubber-timeline" role="slider" aria-label="Video frame timeline" tabindex="0">
                    <div class="scrubber-track">
                      <div class="scrubber-fill"></div>
                      <div class="scrubber-handle"></div>
                    </div>
                    <div class="scrubber-markers"></div>
                  </div>
                  <div class="scrubber-info">
                    <span class="frame-counter">Frame <span id="current-frame">1</span> / <span id="total-frames">120</span></span>
                    <span class="time-display"><span id="current-time">0.00</span>s / <span id="total-time">4.00</span>s</span>
                  </div>
                  <div class="frame-preview" id="frame-preview"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer" role="contentinfo">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4>${escapeHtml(t.footer.product)}</h4>
          <ul><li><a href="#storefront">${escapeHtml(t.footer.rendering)}</a></li><li><a href="#storefront">${escapeHtml(t.footer.storefront)}</a></li><li><a href="#templates">${escapeHtml(t.footer.templates)}</a></li><li><a href="#infrastructure">${escapeHtml(t.footer.integrations)}</a></li></ul>
        </div>
        <div class="footer-col">
          <h4>${escapeHtml(t.footer.company)}</h4>
          <ul><li><a href="#">${escapeHtml(t.footer.about)}</a></li><li><a href="#">${escapeHtml(t.footer.careers)}</a></li><li><a href="#">${escapeHtml(t.footer.blog)}</a></li></ul>
        </div>
        <div class="footer-col">
          <h4>${escapeHtml(t.footer.resources)}</h4>
          <ul><li><a href="/health">${escapeHtml(t.footer.docs)}</a></li><li><a href="/health">${escapeHtml(t.footer.apiRef)}</a></li><li><a href="#">${escapeHtml(t.footer.status)}</a></li></ul>
        </div>
        <div class="footer-col">
          <h4>${escapeHtml(t.footer.legal)}</h4>
          <ul><li><a href="#">${escapeHtml(t.footer.privacy)}</a></li><li><a href="#">${escapeHtml(t.footer.terms)}</a></li><li><a href="#">${escapeHtml(t.footer.cookies)}</a></li></ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>${escapeHtml(t.footer.copyright)}</p>
      </div>
    </div>
  </footer>

  <script>
    // Escape HTML helper
    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    // Theme & locale switching
    const localeButtons = document.querySelectorAll('.locale-btn');
    const themeButtons = document.querySelectorAll('.theme-btn');
    let currentTheme = '${theme}';
    let currentLocale = '${t.code}';

    function updateUrlParams() {
      const url = new URL(window.location);
      url.searchParams.set('lang', currentLocale);
      url.searchParams.set('theme', currentTheme);
      window.history.replaceState({}, '', url);
    }

    localeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        currentLocale = btn.dataset.lang;
        localeButtons.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
        updateUrlParams();
        window.location.href = '/?lang=' + currentLocale + '&theme=' + currentTheme;
      });
    });

    themeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        currentTheme = btn.dataset.theme;
        themeButtons.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
        updateUrlParams();
        window.location.href = '/?lang=' + currentLocale + '&theme=' + currentTheme;
      });
    });

    // Product tabs
    const tabButtons = document.querySelectorAll('.tab-btn');
    const productGrid = document.querySelector('.product-grid');
    tabButtons.forEach(btn => {
      // Ensure tab buttons have spans for the animation effect
      if (!btn.querySelector('span')) {
        const text = btn.textContent;
        btn.innerHTML = '<span>' + text + '</span>';
      }

      btn.addEventListener('click', () => {
        if (btn.classList.contains('active')) return;

        tabButtons.forEach(b => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', b === btn);
        });

        // Simple stagger reveal for filtered products
        productCards.forEach((card, i) => {
          card.classList.remove('visible');
          setTimeout(() => {
            card.classList.add('visible');
          }, i * 40);
        });
      });
    });

    // Template previewer
    const presetSelect = document.getElementById('preset-select');
    const templateTypeSelect = document.getElementById('template-type');
    const pinterestForm = document.getElementById('pinterest-form');
    const videoForm = document.getElementById('video-form');
    const renderPreviewBtn = document.getElementById('render-preview');
    const downloadPreviewBtn = document.getElementById('download-preview');
    const pinPreviewContainer = document.getElementById('pin-preview');
    const outputTabs = document.querySelectorAll('.output-tab');
    const outputPanels = document.querySelectorAll('.output-panel');

    // Initialize preset from URL
    presetSelect.value = currentTheme;

    presetSelect.addEventListener('change', () => {
      currentTheme = presetSelect.value;
      updateUrlParams();
      window.location.href = '/?lang=' + currentLocale + '&theme=' + currentTheme;
    });

    templateTypeSelect.addEventListener('change', () => {
      const isPinterest = templateTypeSelect.value === 'pinterest';
      pinterestForm.hidden = !isPinterest;
      videoForm.hidden = isPinterest;
    });

    outputTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        outputTabs.forEach(t => { t.classList.toggle('active', t === tab); t.setAttribute('aria-selected', t === tab); });
        outputPanels.forEach(p => p.classList.toggle('active', p.dataset.output === tab.dataset.output));
      });
    });

    // Render Pinterest preview
    renderPreviewBtn.addEventListener('click', async () => {
      renderPreviewBtn.disabled = true;
      renderPreviewBtn.textContent = 'Rendering...';
      pinPreviewContainer.classList.add('updating');

      const data = {
        headline: document.getElementById('headline').value,
        subtitle: document.getElementById('subtitle').value,
        brand: document.getElementById('brand').value,
        price: document.getElementById('price').value,
        cta: document.getElementById('cta').value,
        productImage: document.getElementById('productImage').value,
        benefit1: document.getElementById('benefit1').value,
        benefit2: document.getElementById('benefit2').value,
        benefit3: document.getElementById('benefit3').value,
        theme: currentTheme
      };

      try {
        const response = await fetch('/api/render-preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const result = await response.json();
        if (result.html) {
          pinPreviewContainer.innerHTML = result.html;
          downloadPreviewBtn.disabled = false;
          downloadPreviewBtn.onclick = () => {
            const a = document.createElement('a');
            a.href = 'data:text/html;charset=utf-8,' + encodeURIComponent(result.html);
            a.download = 'pinterest-preview.html';
            a.click();
          };
        } else {
          pinPreviewContainer.innerHTML = '<div class="preview-error">' + escapeHtml(result.error || 'Render failed') + '</div>';
        }
      } catch (err) {
        pinPreviewContainer.innerHTML = '<div class="preview-error">' + escapeHtml(err.message) + '</div>';
      } finally {
        renderPreviewBtn.disabled = false;
        renderPreviewBtn.textContent = '${escapeHtml(t.templates.controls.render)}';
        pinPreviewContainer.classList.remove('updating');
      }
    });

    // Frame scrubber
    const scrubberTimeline = document.querySelector('.scrubber-timeline');
    const scrubberFill = document.querySelector('.scrubber-fill');
    const scrubberHandle = document.querySelector('.scrubber-handle');
    const currentFrameEl = document.getElementById('current-frame');
    const totalFramesEl = document.getElementById('total-frames');
    const currentTimeEl = document.getElementById('current-time');
    const totalTimeEl = document.getElementById('total-time');
    const framePreview = document.getElementById('frame-preview');
    const videoDurationInput = document.getElementById('video-duration');
    const videoFpsInput = document.getElementById('video-fps');

    let totalFrames = 120;
    let fps = 30;
    let isDragging = false;
    let animationFrameId = null;

    function updateScrubber(frame, animate = true) {
      frame = Math.max(1, Math.min(totalFrames, frame));
      const progress = (frame - 1) / (totalFrames - 1);

      if (animate && !prefersReducedMotion && !isDragging) {
        scrubberFill.style.transition = 'width 60ms cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        scrubberHandle.style.transition = 'left 60ms cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      } else {
        scrubberFill.style.transition = 'none';
        scrubberHandle.style.transition = 'none';
      }

      scrubberFill.style.width = (progress * 100) + '%';
      scrubberHandle.style.left = (progress * 100) + '%';
      currentFrameEl.textContent = frame;
      currentTimeEl.textContent = ((frame - 1) / fps).toFixed(2);
      // Show placeholder frame
      framePreview.innerHTML = '<div class="frame-placeholder">Frame ' + frame + ' of ' + totalFrames + '</div>';
    }

    function updateTotalFrames() {
      const duration = parseFloat(videoDurationInput?.value) || 15;
      fps = parseFloat(videoFpsInput?.value) || 30;
      totalFrames = Math.round(duration * fps);
      totalFramesEl.textContent = totalFrames;
      totalTimeEl.textContent = (totalFrames / fps).toFixed(2);
      // Clamp current frame if it exceeds new total
      const currentFrame = parseInt(currentFrameEl.textContent);
      if (currentFrame > totalFrames) {
        updateScrubber(totalFrames);
      }
    }

    if (scrubberTimeline) {
      // Pointer drag with smooth interpolation using requestAnimationFrame
      let dragTargetFrame = 1;

      function renderDragFrame() {
        if (!isDragging) return;
        updateScrubber(dragTargetFrame, false);
        animationFrameId = requestAnimationFrame(renderDragFrame);
      }

      scrubberTimeline.addEventListener('mousedown', (e) => {
        isDragging = true;
        scrubberTimeline.classList.add('dragging');
        scrubberTimeline.style.cursor = 'grabbing';
        const rect = scrubberTimeline.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        dragTargetFrame = Math.round(1 + progress * (totalFrames - 1));
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(renderDragFrame);
      });

      document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const rect = scrubberTimeline.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        dragTargetFrame = Math.round(1 + progress * (totalFrames - 1));
      });

      document.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          scrubberTimeline.classList.remove('dragging');
          scrubberTimeline.style.cursor = '';
          if (animationFrameId) cancelAnimationFrame(animationFrameId);
          updateScrubber(dragTargetFrame, true);
        }
      });

      // Touch support for mobile
      scrubberTimeline.addEventListener('touchstart', (e) => {
        isDragging = true;
        scrubberTimeline.classList.add('dragging');
        const touch = e.touches[0];
        const rect = scrubberTimeline.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
        dragTargetFrame = Math.round(1 + progress * (totalFrames - 1));
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(renderDragFrame);
      }, { passive: true });

      document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const touch = e.touches[0];
        const rect = scrubberTimeline.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
        dragTargetFrame = Math.round(1 + progress * (totalFrames - 1));
      }, { passive: true });

      document.addEventListener('touchend', () => {
        if (isDragging) {
          isDragging = false;
          scrubberTimeline.classList.remove('dragging');
          if (animationFrameId) cancelAnimationFrame(animationFrameId);
          updateScrubber(dragTargetFrame, true);
        }
      });

      // Keyboard stepping
      scrubberTimeline.addEventListener('keydown', (e) => {
        let frame = parseInt(currentFrameEl.textContent);
        const step = e.shiftKey ? 10 : 1; // Shift for larger steps

        if (e.key === 'ArrowRight') frame = Math.min(frame + step, totalFrames);
        else if (e.key === 'ArrowLeft') frame = Math.max(frame - step, 1);
        else if (e.key === 'Home') frame = 1;
        else if (e.key === 'End') frame = totalFrames;
        else if (e.key === 'PageUp') frame = Math.min(frame + 10, totalFrames);
        else if (e.key === 'PageDown') frame = Math.max(frame - 10, 1);
        else return;

        e.preventDefault();
        updateScrubber(frame, true);
      });

      // Click on timeline to jump
      scrubberTimeline.addEventListener('click', (e) => {
        if (e.target === scrubberTimeline || e.target === scrubberFill || e.target === scrubberTrack || e.target === scrubberMarkers) {
          updateScrubberFromEvent(e);
        }
      });
    }

    function updateScrubberFromEvent(e, animate = true) {
      const rect = scrubberTimeline.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const frame = Math.round(1 + progress * (totalFrames - 1));
      updateScrubber(frame, animate);
    }

    // Listen for duration/fps changes
    videoDurationInput?.addEventListener('change', updateTotalFrames);
    videoFpsInput?.addEventListener('change', updateTotalFrames);

    // Initialize
    totalFramesEl.textContent = totalFrames;
    totalTimeEl.textContent = (totalFrames / fps).toFixed(2);
    updateScrubber(1);

    // Load initial preview
    renderPreviewBtn.click();

    // ============================================
    // CATALOG SPOTLIGHT & SCROLL-LINKED MOTION
    // ============================================

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // CSS Custom Properties for scroll-linked spotlight
    if (!prefersReducedMotion) {
      document.documentElement.style.setProperty('--spotlight-index', '0');
      document.documentElement.style.setProperty('--spotlight-progress', '0');
      document.documentElement.style.setProperty('--spotlight-intensity', '0');
      document.documentElement.style.setProperty('--card-elevation', '0');
      document.documentElement.style.setProperty('--card-glow-opacity', '0');
      document.documentElement.style.setProperty('--preview-sync-opacity', '0');
    }

    // Product cards and catalog elements
    const productCards = document.querySelectorAll('.product-card');
    const catalogSection = document.querySelector('.catalog-section');
    const scrollProgress = document.querySelector('.scroll-progress');
    const previewSyncBar = document.querySelector('.preview-sync-bar');
    const previewSyncImage = document.querySelector('.preview-sync-image');
    const previewSyncName = document.querySelector('.preview-sync-name');
    const previewSyncPrice = document.querySelector('.preview-sync-price');
    const previewSyncBtn = document.querySelector('.preview-sync-btn.primary');
    const variantSelectors = document.querySelectorAll('.variant-selector');
    const variantOptions = document.querySelectorAll('.variant-option');
    const swatchOptions = document.querySelectorAll('.swatch-option');

    // Current active product state
    let activeProductIndex = -1;
    let selectedVariant = { color: 'default', size: 'md', finish: 'matte' };
    let isScrolling = false;

    // IntersectionObserver for active item detection
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -60% 0px',
      threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0]
    };

    function updateActiveProduct(index) {
      if (index === activeProductIndex) return;

      // Remove active from previous
      if (activeProductIndex >= 0 && activeProductIndex < productCards.length) {
        productCards[activeProductIndex].dataset.spotlight = 'inactive';
        variantSelectors[activeProductIndex]?.setAttribute('hidden', '');
      }

      // Add active to new
      activeProductIndex = index;
      if (activeProductIndex >= 0 && activeProductIndex < productCards.length) {
        productCards[activeProductIndex].dataset.spotlight = 'active';
        variantSelectors[activeProductIndex]?.removeAttribute('hidden');

        // Update preview sync bar
        const product = products[activeProductIndex];
        if (product) {
          previewSyncImage.src = product.image;
          previewSyncImage.alt = product.name;
          previewSyncName.textContent = product.name;
          previewSyncPrice.textContent = product.price;
          previewSyncBar.hidden = false;
          requestAnimationFrame(() => {
            previewSyncBar.classList.add('visible');
          });
        }

        // Update CSS custom properties for scroll-linked motion
        if (!prefersReducedMotion) {
          document.documentElement.style.setProperty('--spotlight-index', activeProductIndex.toString());
          document.documentElement.style.setProperty('--spotlight-intensity', '1');
          document.documentElement.style.setProperty('--card-elevation', '1');
          document.documentElement.style.setProperty('--card-glow-opacity', '1');
          document.documentElement.style.setProperty('--preview-sync-opacity', '1');
        }
      }
    }

    // IntersectionObserver for card reveal entrance & active spotlight detection
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

    productCards.forEach(card => revealObserver.observe(card));

    // IntersectionObserver callback for active spotlight item detection
    const observer = new IntersectionObserver((entries) => {
      if (isScrolling) return;

      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const index = parseInt(entry.target.dataset.productIndex, 10);
          if (!isNaN(index)) {
            updateActiveProduct(index);
          }
        }
      });
    }, observerOptions);

    // Observe all product cards for spotlighting
    productCards.forEach(card => observer.observe(card));

    // Scroll progress indicator
    function updateScrollProgress() {
      if (!catalogSection || !scrollProgress) return;

      const rect = catalogSection.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const sectionTop = rect.top;
      const sectionHeight = rect.height;

      // Calculate progress through the catalog section
      let progress = 0;
      if (sectionTop <= viewportHeight && sectionTop + sectionHeight >= 0) {
        const visibleTop = Math.max(0, -sectionTop);
        const visibleBottom = Math.min(sectionHeight, viewportHeight - sectionTop);
        const visibleHeight = visibleBottom - visibleTop;
        progress = visibleHeight / sectionHeight;

        // Also factor in scroll position within section
        const scrollProgressRatio = Math.max(0, Math.min(1, -sectionTop / (sectionHeight - viewportHeight)));
        progress = Math.max(progress, scrollProgressRatio);
      }

      if (!prefersReducedMotion) {
        scrollProgress.style.transform = 'scaleX(' + progress + ')';
        document.documentElement.style.setProperty('--spotlight-progress', progress.toFixed(3));
      }
    }

    // Throttled scroll handler
    let scrollTimeout;
    window.addEventListener('scroll', () => {
      isScrolling = true;
      updateScrollProgress();

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isScrolling = false;
      }, 100);
    }, { passive: true });

    // Variant/swatch option handlers
    variantOptions.forEach(option => {
      option.addEventListener('click', () => {
        const productIndex = parseInt(option.dataset.productIndex, 10);
        const group = option.closest('.variant-group');
        const label = group.querySelector('.variant-label').textContent.toLowerCase();
        const value = option.dataset.value;

        // Update active state within group
        group.querySelectorAll('.variant-option').forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');

        // Update selected variant state
        if (label.includes('color')) selectedVariant.color = value;
        else if (label.includes('size')) selectedVariant.size = value;

        // If this is the active product, update preview
        if (productIndex === activeProductIndex) {
          updatePreviewFromVariant();
        }
      });
    });

    swatchOptions.forEach(option => {
      option.addEventListener('click', () => {
        const productIndex = parseInt(option.dataset.productIndex, 10);
        const group = option.closest('.variant-group');
        const value = option.dataset.value;

        // Update active state within group
        group.querySelectorAll('.swatch-option').forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');

        // Update selected variant state
        selectedVariant.finish = value;

        // If this is the active product, update preview
        if (productIndex === activeProductIndex) {
          updatePreviewFromVariant();
        }
      });
    });

    // Load into Previewer action - populates form from product catalog data
    function loadProductIntoPreviewer(productIndex) {
      if (productIndex < 0 || productIndex >= products.length) return;

      const product = products[productIndex];
      if (!product) return;

      // Update active product for spotlight
      updateActiveProduct(productIndex);

      // Populate all 7+ form fields
      document.getElementById('headline').value = product.headline || '';
      document.getElementById('subtitle').value = product.subtitle || '';
      document.getElementById('brand').value = product.name.split(' ')[0] || '';
      document.getElementById('price').value = product.price || '';
      document.getElementById('cta').value = product.cta || '';
      document.getElementById('productImage').value = product.image || '';

      // Benefits 1-3 with empty slots hidden
      const benefitInputs = [
        document.getElementById('benefit1'),
        document.getElementById('benefit2'),
        document.getElementById('benefit3')
      ];

      benefitInputs.forEach((input, idx) => {
        const value = product.benefits?.[idx] || '';
        input.value = value;
        const formGroup = input.closest('.control-group');
        if (formGroup) {
          formGroup.style.display = value ? '' : 'none';
          // Force reflow for animation
          formGroup.style.animation = 'none';
          formGroup.offsetHeight;
          formGroup.style.animation = '';
        }
      });

      // Smoothly scroll and focus to Template Previewer
      const templatesSection = document.getElementById('templates');
      if (templatesSection) {
        templatesSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });

        // Focus the render button after scroll
        setTimeout(() => {
          renderPreviewBtn.focus();
          renderPreviewBtn.classList.add('pulse'); // Visual feedback
          renderPreviewBtn.click();
          setTimeout(() => renderPreviewBtn.classList.remove('pulse'), 1000);
        }, 800);
      }
    }

    // Attach load preview handlers to all buttons
    document.querySelectorAll('[data-action="load-preview"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productIndex = parseInt(btn.dataset.productIndex, 10);
        if (!isNaN(productIndex)) {
          loadProductIntoPreviewer(productIndex);
        }
      });
    });

    // Update preview from variant selection
    function updatePreviewFromVariant() {
      if (activeProductIndex < 0) return;

      const product = products[activeProductIndex];
      if (!product) return;

      // Update form inputs to match selection
      document.getElementById('headline').value = product.headline;
      document.getElementById('subtitle').value = product.subtitle;
      document.getElementById('brand').value = product.name.split(' ')[0]; // Use first word as brand
      document.getElementById('price').value = product.price;
      document.getElementById('productImage').value = product.image;
      document.getElementById('benefit1').value = product.benefits?.[0] || '';
      document.getElementById('benefit2').value = product.benefits?.[1] || '';
      document.getElementById('benefit3').value = product.benefits?.[2] || '';

      // Auto-trigger preview render
      renderPreviewBtn.click();
    }

    // Preview sync button handler
    if (previewSyncBtn) {
      previewSyncBtn.addEventListener('click', () => {
        // Scroll to templates section
        document.getElementById('templates')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        // Focus on render button
        setTimeout(() => renderPreviewBtn.focus(), 300);
      });
    }

    // Quick view buttons
    document.querySelectorAll('[data-action="quick-view"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card');
        if (card) {
          const index = parseInt(card.dataset.productIndex, 10);
          updateActiveProduct(index);
        }
      });
    });

    // Add to cart buttons (placeholder)
    document.querySelectorAll('[data-action="add-cart"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card');
        if (card) {
          const index = parseInt(card.dataset.productIndex, 10);
          const product = products[index];
          if (product) {
            console.log('Add to cart:', product.name, selectedVariant);
            // In a real app, this would add to cart
            e.target.textContent = 'Added!';
            setTimeout(() => {
              e.target.textContent = t.storefront.addToCart;
            }, 1500);
          }
        }
      });
    });

    // Initialize first product as active if in viewport
    setTimeout(() => {
      const firstCard = productCards[0];
      if (firstCard) {
        const rect = firstCard.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          updateActiveProduct(0);
        }
      }
    }, 100);

    // Keyboard navigation for product cards
    document.addEventListener('keydown', (e) => {
      if (e.target.closest('.product-card') || e.target.closest('.variant-selector')) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const direction = e.key === 'ArrowDown' ? 1 : -1;
          const newIndex = Math.max(0, Math.min(products.length - 1, activeProductIndex + direction));
          if (newIndex !== activeProductIndex) {
            productCards[newIndex]?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
            updateActiveProduct(newIndex);
          }
        }
      }
    });
  </script>
</body>
</html>`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

process.on('uncaughtException', (error) => {
  console.error('Unhandled uncaughtException:');
  console.error(error && error.stack ? error.stack : error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:');
  console.error(promise);
  console.error('Reason:');
  console.error(reason && reason.stack ? reason.stack : reason);
});

const app = express();
const port = Number.parseInt(process.env.RENDERER_PORT || process.env.PORT || '3000', 10);
const expectedApiKey = process.env.RENDERER_API_KEY || '';
const rendersDirectory = path.join(__dirname, 'renders');
const videosDirectory = path.join(rendersDirectory, 'videos');
const renderTimeoutMs = Number.parseInt(process.env.RENDERER_TIMEOUT_MS || '120000', 10);

app.use(express.json({ limit: '1mb' }));
app.use('/renders', express.static(path.join(__dirname, 'renders')));
app.use('/storefront/themes', express.static(path.join(__dirname, 'storefront', 'themes')));
app.use('/storefront/locales', express.static(path.join(__dirname, 'storefront', 'locales')));

function safeFilenamePart(value) {
  const sanitized = String(value || 'pin')
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 70);
  return sanitized || 'pin';
}

function uniqueRenderFilename(headline) {
  const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
  const suffix = crypto.randomBytes(4).toString('hex');
  return `${timestamp}-${safeFilenamePart(headline)}-${suffix}.png`;
}

function isValidImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function hasValidApiKey(request) {
  return Boolean(expectedApiKey) && request.get('x-api-key') === expectedApiKey;
}

function buildPublicBaseUrl(request) {
  if (process.env.RENDERER_PUBLIC_BASE_URL) {
    return process.env.RENDERER_PUBLIC_BASE_URL.replace(/\/$/, '');
  }

  const forwardedProto = request.get('x-forwarded-proto');
  const forwardedHost = request.get('x-forwarded-host');
  const host = forwardedHost || request.get('host') || `localhost:${port}`;
  const protocol = forwardedProto ? forwardedProto.split(',')[0].trim() : request.protocol || 'http';
  return `${protocol}://${host}`.replace(/\/$/, '');
}

app.get('/health', (_request, response) => {
  response.json({ status: 'ok', service: 'renderer' });
});

app.get('/', async (request, response) => {
  const localeCode = detectLocale(request);
  const theme = request.query?.theme || 'editorial';
  const locale = await loadLocale(localeCode);
  const html = renderStorefrontHtml(locale, theme);
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.send(html);
});

// API endpoint for template preview rendering
app.post('/api/render-preview', async (request, response) => {
  const data = request.body && typeof request.body === 'object' ? request.body : {};
  const theme = data.theme || 'editorial';

  // Use the Pinterest template with theme-aware styling
  const html = renderPinterestTemplate(data);
  response.json({ html });
});

app.get('/health', (_request, response) => {
  response.json({ status: 'ok', service: 'renderer' });
});

app.post('/render', async (request, response, next) => {
  if (!hasValidApiKey(request)) {
    console.warn('Rejected render request with invalid or missing API key');
    return response.status(401).json({ error: 'Unauthorized: provide a valid x-api-key header.' });
  }

  const data = request.body && typeof request.body === 'object' ? request.body : {};
  if (!String(data.productImage || '').trim() || !String(data.headline || '').trim()) {
    return response.status(400).json({ error: 'Both productImage and headline are required.' });
  }
  if (!isValidImageUrl(String(data.productImage).trim())) {
    return response.status(400).json({ error: 'productImage must be a valid http or https URL.' });
  }

  let browser;
  let page;
  try {
    await fs.mkdir(rendersDirectory, { recursive: true });
    const filename = uniqueRenderFilename(data.headline);
    const outputPath = path.join(rendersDirectory, filename);
    const html = renderPinterestTemplate(data);

    console.log(`Rendering pin for headline: "${safeFilenamePart(data.headline)}"`);
    browser = await launchBrowser();
    page = await browser.newPage();
    await page.setViewport({ width: 1000, height: 1500, deviceScaleFactor: 1 });
    await page.setDefaultNavigationTimeout(renderTimeoutMs);
    await page.setDefaultTimeout(renderTimeoutMs);
    await page.setContent(html, { waitUntil: 'load', timeout: renderTimeoutMs });

    const imageLoaded = await page.evaluate(async (timeout) => {
      const image = document.querySelector('.product');
      if (!image) return false;
      if (image.complete) return image.naturalWidth > 0;
      return new Promise((resolve) => {
        const timer = setTimeout(() => resolve(false), timeout);
        image.addEventListener('load', () => { clearTimeout(timer); resolve(image.naturalWidth > 0); }, { once: true });
        image.addEventListener('error', () => { clearTimeout(timer); resolve(false); }, { once: true });
      });
    }, renderTimeoutMs);

    if (!imageLoaded) {
      return response.status(422).json({ error: 'The product image could not be loaded.' });
    }

    const png = await page.screenshot({ type: 'png', fullPage: false });
    await fs.writeFile(outputPath, png);
    console.log(`Saved render: ${path.relative(__dirname, outputPath)}`);
    response.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    response.type('png').send(png);
  } catch (error) {
    console.error(`Render failed: ${error.message}`);
    next(error);
  } finally {
    if (page) await page.close().catch((error) => console.warn(`Page cleanup failed: ${error.message}`));
    if (browser) await browser.close().catch((error) => console.warn(`Browser cleanup failed: ${error.message}`));
  }
});

app.post('/render-video', async (request, response) => {
  const receivedBody = request.body && typeof request.body === 'object' ? request.body : {};
  const testMode = request.body && (request.body.test_mode === true || request.body.test_mode === 'true');
  const width = testMode ? 360 : Number(receivedBody.width ?? 1080);
  const height = testMode ? 640 : Number(receivedBody.height ?? 1920);
  const duration = testMode ? 5 : Number(receivedBody.duration ?? 40);
  const fps = testMode ? 10 : Number(receivedBody.fps ?? 30);
  const totalFrames = Math.round(duration * fps);

  console.log(`[render-video] ${new Date().toISOString()} request received`, {
    received_test_mode: request.body ? request.body.test_mode : undefined,
    effective_width: width,
    effective_height: height,
    effective_duration: duration,
    effective_fps: fps,
    total_frames: totalFrames
  });

  if (!hasValidApiKey(request)) {
    console.warn(`[render-video] ${new Date().toISOString()} rejected video render request with invalid or missing API key`);
    return response.status(401).json({ error: 'Unauthorized: provide a valid x-api-key header.' });
  }

  const data = {
    ...receivedBody,
    width,
    height,
    duration,
    fps,
    test_mode: testMode
  };
  const filename = `${new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14)}-${crypto.randomBytes(4).toString('hex')}.mp4`;
  const outputPath = path.join(videosDirectory, filename);

  try {
    await fs.mkdir(videosDirectory, { recursive: true });
    console.log(`[render-video] ${new Date().toISOString()} payload received`, data);

    await renderVideoToMp4(data, outputPath, { timeoutMs: renderTimeoutMs });

    const mp4Url = new URL(`/renders/videos/${filename}`, buildPublicBaseUrl(request)).toString();
    console.log(`[render-video] ${new Date().toISOString()} output completed`, { filename, outputPath, mp4Url });
    console.log(`[render-video] ${new Date().toISOString()} final response sent`, { filename, mp4Url });
    response.json({ success: true, mp4_url: mp4Url, filename });
  } catch (error) {
    const stack = error && error.stack ? error.stack : String(error);
    const message = error instanceof VideoRenderValidationError ? error.message : (error && error.message) || 'Video rendering failed.';

    console.error(`[render-video] ${new Date().toISOString()} caught error`);
    console.error(stack);

    return response.status(error instanceof VideoRenderValidationError ? 400 : 500).json({
      success: false,
      error: message,
      stack
    });
  }
});

app.use((error, _request, response, _next) => {
  if (response.headersSent) return;
  const status = error.type === 'entity.too.large' ? 413 : 500;
  response.status(status).json({ 
    error: error.message || 'Unable to render the Pinterest image.',
    stack: error.stack 
  });
});

app.listen(port, () => {
  console.log(`Pinterest renderer listening on port ${port}`);
  if (!expectedApiKey) console.warn('RENDERER_API_KEY is not configured; /render requests will be rejected.');
});