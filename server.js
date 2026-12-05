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
  <link rel="stylesheet" href="${themeCss}">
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
                  <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">
                  ${p.price && t.storefront.sale ? `<span class="product-badge">${escapeHtml(t.storefront.sale)}</span>` : ''}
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
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', b === btn); });
        // In a real app, this would filter products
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

    let totalFrames = 120;
    let fps = 30;
    let isDragging = false;

    function updateScrubber(frame) {
      const progress = (frame - 1) / (totalFrames - 1);
      scrubberFill.style.width = (progress * 100) + '%';
      scrubberHandle.style.left = (progress * 100) + '%';
      currentFrameEl.textContent = frame;
      currentTimeEl.textContent = ((frame - 1) / fps).toFixed(2);
      // Show placeholder frame
      framePreview.innerHTML = '<div class="frame-placeholder">Frame ' + frame + ' of ' + totalFrames + '</div>';
    }

    if (scrubberTimeline) {
      scrubberTimeline.addEventListener('mousedown', (e) => {
        isDragging = true;
        updateScrubberFromEvent(e);
      });
      document.addEventListener('mousemove', (e) => {
        if (isDragging) updateScrubberFromEvent(e);
      });
      document.addEventListener('mouseup', () => { isDragging = false; });
      scrubberTimeline.addEventListener('keydown', (e) => {
        let frame = parseInt(currentFrameEl.textContent);
        if (e.key === 'ArrowRight') frame = Math.min(frame + 1, totalFrames);
        else if (e.key === 'ArrowLeft') frame = Math.max(frame - 1, 1);
        else if (e.key === 'Home') frame = 1;
        else if (e.key === 'End') frame = totalFrames;
        else return;
        e.preventDefault();
        updateScrubber(frame);
      });
    }

    function updateScrubberFromEvent(e) {
      const rect = scrubberTimeline.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const frame = Math.round(1 + progress * (totalFrames - 1));
      updateScrubber(frame);
    }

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

    // IntersectionObserver callback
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

    // Observe all product cards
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