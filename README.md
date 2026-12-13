# Nexcartia Theme

> **Nexcartia Theme** — A high-performance, motion-first e-commerce storefront system designed for seamless Shopify integration. It combines cinematic marketing storytelling with a responsive, data-driven application layer, ensuring a premium "Calm Precision" experience across pet, smart home, and travel gear collections.

## Core Architecture

Nexcartia is engineered to bridge the gap between editorial-grade visual design and high-conversion e-commerce performance.

- **Motion-First Infrastructure**: Built on a centralized `lib/motion-tokens.ts` design system that provides unified timing, easing, and spring choreography across the storefront.
- **Cast & Render Hero**: Scroll-linked video architecture that uses `requestAnimationFrame` and binary blob preloading for zero-latency, buttery-smooth frame scrubbing.
- **Card Flow System**: Modular `ProductCard`, `CategoryFilter`, and `QuickViewModal` components featuring velocity-aware stagger animations (`useScrollVelocity`) and a unified state machine for REST, HOVER, ACTIVE, and QUICK-VIEW states.
- **Shopify Integration-Ready**: Built with a normalized, framework-agnostic schema (`types/nexcartia.ts`) and adapter layer (`lib/shopify-adapter.ts`), ensuring easy porting to Shopify Liquid themes or Hydrogen/Remix.

## Features

- **Multi-Theme Engine**: Editorial, Campaign, and Blueprint themes with calibrated Paper/Ink color palettes and CSS custom property motion overrides.
- **Performance Optimized**: No layout thrashing, strict adherence to `prefers-reduced-motion`, and lazy-loaded assets ensure high Lighthouse performance scores.
- **Interactive Catalog**: Velocity-driven stagger entrances and deep-linked quick-view state management designed for high-engagement product discovery.

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm start
   ```

3. **Shopify Integration**:
   Refer to `SHOPIFY_THEME_MERGE.md` for the technical mapping guide to integrate Nexcartia components directly into your existing Shopify environment.


The platform includes a **public interactive storefront** served on `GET /`, featuring a multi-language switcher (English, Spanish, French, Japanese with RTL support), multiple design themes (Editorial Storefront, High-Contrast Campaign Grid, Infrastructure Blueprint), a sample catalog of realistic products, and an interactive live template previewer with frame scrubber.

**New: Scroll-Linked Catalog Spotlighting** — The storefront now features active item spotlighting powered by `IntersectionObserver` and CSS custom properties (`--scroll-progress`, `--active-index`, `--spotlight-intensity`, `--card-elevation`, `--card-glow-opacity`). As users scroll through the catalog, the product card in focus smoothly elevates with a glow effect, while a synchronized preview bar updates with live product data. Variant/swatch selectors (color, size, finish) on each card keep pricing, selection state, and creative template preview in perfect sync. All motion strictly respects `@media (prefers-reduced-motion: reduce)` — no layout thrashing, no scroll hijacking, native scrolling preserved.

Browser rendering is centralized in `core/puppeteer.js`, video encoding relies on `fluent-ffmpeg`, and Shopify catalog synchronization operates through a typed Python client.

## Key Capabilities

- **Interactive Public Storefront (`GET /`)**: Showcase products with instant design preset switching (Editorial, Campaign, Blueprint) and multi-language i18n (`en`, `es`, `fr`, `ja` with RTL dir support).
- **Scroll-Linked Catalog Spotlighting**: Active item detection via `IntersectionObserver` with smooth CSS custom property animations (`--scroll-progress`, `--active-index`, `--spotlight-intensity`, `--card-elevation`, `--card-glow-opacity`, `--preview-sync-opacity`). Elevation shifts, glow rings, and synchronized preview bar update as users scroll — strictly respecting `prefers-reduced-motion`.
- **Synchronized Catalog & Creative Preview State**: Variant/swatch selectors (color, size, finish) on each product card bind to live preview form inputs. Selecting a variant or scrolling to a product auto-updates pricing, selection state, and triggers `/api/render-preview` for instant creative feedback.
- **Live Template Previewer**: Interactive form to customize and render real-time Pinterest pin previews and inspect video frame scrubber timelines directly in the browser.
- **Pinterest Image Rendering (`POST /render`)**: Generate high-resolution 1000×1500px pins with brand badges, headlines, benefit callouts, prices, and high-contrast product images.
- **Short-Form Video Rendering (`POST /render-video`)**: Produce MP4 videos (TikTok, Reels, Shorts) featuring 4-scene narrative arcs, emotion-driven styling, audio track mixing, and platform-specific encoding.
- **Shopify & Workflow Integration**: Synchronize catalog data via Python client (`integrations/shopify/`) and execute event-driven creative automation with n8n workflow orchestrations (`n8n-docker/`).

## Architecture Overview

For in-depth architectural diagrams, component breakdown, and data flow specifications, see [docs/architecture.md](docs/architecture.md).

```
 ┌─────────────────────────────────────────────────────────────┐
 │                NexCart Storefront (GET /)                  │
 │  • i18n (EN, ES, FR, JA/RTL)  • Themes (Editorial, Campaign, Blueprint) │
 │  • IntersectionObserver Spotlight  • Variant/Swatch Sync   │
 └──────────────────────────────┬──────────────────────────────┘
                                │
                                ▼
 ┌─────────────────────────────────────────────────────────────┐
 │                     Express HTTP Server                     │
 │  /render (Pinterest PNG)     /render-video (Short MP4)      │
 │  /api/render-preview (Live template preview)                │
 └──────────────┬──────────────────────────────┬───────────────┘
                │                              │
                ▼                              ▼
 ┌──────────────────────────────┐ ┌────────────────────────────┐
 │    Centralized Puppeteer     │ │  FFmpeg Video Pipeline     │
 │    (`core/puppeteer.js`)     │ │  (1080x1920 @ 30fps MP4)   │
 └──────────────────────────────┘ └────────────────────────────┘
```

## Strategic Technology Partners

| Partner | Role | Value to NexCart Render |
| --- | --- | --- |
| [Shopify](https://www.shopify.com/) | Commerce platform | Product, catalog, and storefront data integration |
| [Puppeteer](https://pptr.dev/) | Browser automation | Reliable HTML/CSS rendering and screenshot capture |
| [Render](https://render.com/) | Cloud deployment | Managed server and containerized Chromium hosting |
| [n8n](https://n8n.io/) | Workflow orchestration | Automated webhook-driven creative generation |

## Repository Layout

```text
core/
    puppeteer.js             Shared browser launch configuration
docs/
    architecture.md          System architecture & component specs
integrations/shopify/
    client.py                Shopify API integration (Python client)
renderer/
    video-renderer.js        Video validation, composition, and export
    test/                    Renderer test suite
server.js                    HTTP API, storefront rendering, and routes
storefront/
    locales/                 i18n files (en.json, es.json, fr.json, ja.json)
    themes/                  CSS design systems (editorial.css, campaign.css, blueprint.css)
        ├── editorial.css    Magazine theme + spotlight/motion CSS
        ├── campaign.css     High-contrast theme + spotlight/motion CSS
        └── blueprint.css    Technical theme + spotlight/motion CSS
templates/
    pinterest-template.js    Pinterest image composition template
n8n-docker/                  n8n workflow automation environment
```

## Getting Started

### Prerequisites

- Node.js 22 or newer
- npm 10 or newer
- FFmpeg (for video rendering support)
- A local or deployed Shopify integration when commerce data is required

### Install

```bash
npm install
npx puppeteer browsers install chrome
```

### Configure

Create a `.env` file from the available environment examples:

```dotenv
RENDERER_PORT=3000
RENDERER_API_KEY=replace-with-a-secret
RENDERER_TIMEOUT_MS=120000
PUPPETEER_EXECUTABLE_PATH=
```

### Run

```bash
npm start
```

Visit `http://localhost:3000/` to access the interactive storefront showcase and template previewer.

### Test

```bash
npm test
```

Runs the test suite across rendering engines and template builders.

## API Surface

### `GET /`
Public Storefront Showcase with theme switcher, locale selector, product catalog grid, infrastructure cards, and interactive template previewer.

### `POST /render`
Renders a Pinterest pin image (PNG). Requires `x-api-key` header.
- **Body**: `{ productImage, headline, subtitle, brand, price, cta, benefit1, benefit2, benefit3 }`

### `POST /render-video`
Renders a short-form MP4 video. Requires `x-api-key` header.
- **Body**: `{ headline, duration, width, height, fps, test_mode, platform, audio_url }`

### `GET /health`
Returns a health check JSON object: `{ status: "ok", service: "renderer" }`.

## Repository Information

- **GitHub Repository**: `Fastlpd/ecom-nexcart`
- **Branch Strategy**: `main` for release stability, feature branches for development.

## License

This project is distributed under the terms in [LICENSE](LICENSE).
