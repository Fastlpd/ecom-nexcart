# NexCart Render Architecture Documentation

## Overview

NexCart Render is an enterprise-ready rendering service that transforms product data, brand direction, and commerce assets into production-ready Pinterest imagery and short-form MP4 video through a consistent, automatable workflow. This document illustrates how the storefront merchandising, Shopify integration, script/video rendering, and workflow orchestration fit together.

## System Architecture

```mermaid
graph TB
    subgraph "External Systems"
        SF[Shopify Store]
        WF[n8n Workflow Orchestrator]
        CDN[Asset CDN]
    end
    
    subgraph "API Layer"
        GW[API Gateway / Express Server]
        AUTH[API Key Authentication]
        HLTH[Health Endpoint]
    end
    
    subgraph "Rendering Engine"
        PB[Puppeteer Browser Pool]
        PT[Pinterest Template Engine]
        VR[Video Renderer]
        FF[FFmpeg Encoder]
    end
    
    subgraph "Data & Integration Layer"
        SC[Shopify Client]
        CFG[Configuration]
        FS[File Storage]
    end
    
    subgraph "Storefront Showcase"
        SFE[Storefront Engine]
        I18N[Multi-language Support]
        THEMES[Design Presets]
        PREVIEW[Template Previewer]
    end
    
    SF --> SC
    SC --> GW
    WF --> GW
    CDN --> PT
    CDN --> VR
    
    GW --> AUTH
    GW --> HLTH
    GW --> PT
    GW --> VR
    
    PT --> PB
    VR --> PB
    VR --> FF
    
    PB --> FS
    PT --> FS
    VR --> FS
    
    GW --> SFE
    SFE --> I18N
    SFE --> THEMES
    SFE --> PREVIEW
```

## Component Responsibilities

### 1. API Layer (`server.js`)

The central HTTP server exposing:
- **GET /** — Public storefront & infrastructure showcase (NEW)
- **GET /health** — Health check for deployment probes
- **POST /render** — Pinterest image rendering (API key protected)
- **POST /render-video** — MP4 video rendering (API key protected)
- **GET /renders/** — Static file serving for generated assets

### 2. Shopify Integration (`integrations/shopify/client.py`)

Python-based async client providing:
- Shop info retrieval
- Product catalog synchronization
- Order and inventory webhooks (extensible)
- Configuration-driven via Pydantic settings

### 3. Rendering Engine

#### Core Puppeteer Configuration (`core/puppeteer.js`)
Centralized browser launch configuration shared by image and video rendering:
- Headless Chrome with sandboxing disabled for container environments
- Consistent viewport and timeout settings
- Override support for specialized rendering needs

#### Pinterest Template (`templates/pinterest-template.js`)
Composable HTML/CSS template generating 1000×1500px pins with:
- Brand, headline, subtitle, product image
- Three benefit bullets with checkmarks
- Price display and CTA button
- High-contrast color scheme with accent gradients

#### Video Renderer (`renderer/video-renderer.js`)
Full video composition pipeline:
- **Payload validation & normalization** — Strict schema with platform-specific defaults
- **Creative prompt parsing** — Emotion/soundtrack profiles, artifact avoidance
- **Frame generation** — Puppeteer-rendered HTML frames with CSS animations
- **Audio mixing** — Voiceover + background music via FFmpeg
- **Video encoding** — libx264, yuv420p, CRF 20, faststart MP4

### 4. Storefront Showcase (NEW - `GET /`)

A public-facing demonstration of the rendering infrastructure featuring:

#### Multi-Language Support
- **English (en)** — Primary
- **Spanish (es)** — Latin American markets
- **French (fr)** — European markets  
- **Japanese (ja)** — East Asian (RTL-aware layout)
- Dynamic locale switching with persisted preference

#### Design Presets / Visual Themes
1. **Editorial Storefront** — Magazine-inspired, whitespace-rich, typography-forward
2. **High-Contrast Campaign Grid** — Bold colors, strong CTAs, conversion-optimized
3. **Infrastructure Blueprint** — Technical diagram view showing pipeline architecture

#### Sample Product Catalog
Realistic product data with:
- Product images (placeholder CDN URLs)
- Headlines, benefits, pricing
- Platform-specific CTA variations

#### Live Template Previewer
- Interactive Pinterest pin preview with live data binding
- Video frame scrubber showing scene progression
- Real-time theme switching

## Data Flow

### Pinterest Image Rendering
```
POST /render (with x-api-key)
    ↓
Validate payload (productImage, headline required)
    ↓
Generate unique filename (timestamp + headline hash)
    ↓
Launch Puppeteer browser (shared config)
    ↓
Render HTML template → wait for image load
    ↓
Screenshot → Save PNG → Return binary + CDN URL
```

### Video Rendering
```
POST /render-video (with x-api-key)
    ↓
Validate & normalize payload (product_title required)
    ↓
Extract creative prompt → emotion/soundtrack profiles
    ↓
Generate scene configuration (4 scenes × frames)
    ↓
Launch Puppeteer → render each frame (HTML + CSS animations)
    ↓
FFmpeg: frames → video stream (libx264)
    ↓
FFmpeg: mix audio (voiceover + music) if provided
    ↓
Save MP4 → Return CDN URL
```

### Storefront Showcase
```
GET / (no auth required)
    ↓
Detect Accept-Language / query param ?lang=
    ↓
Load locale strings (i18n JSON)
    ↓
Render theme selector + product grid
    ↓
Mount template previewer (iframe-based)
    ↓
Serve interactive HTML
```

## Configuration

### Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` / `RENDERER_PORT` | Server port | 3000 |
| `RENDERER_API_KEY` | API key for render endpoints | (required) |
| `RENDERER_TIMEOUT_MS` | Render timeout | 120000 |
| `RENDERER_PUBLIC_BASE_URL` | Public CDN base for generated assets | auto-detect |
| `PUPPETEER_EXECUTABLE_PATH` | Chrome binary override | Puppeteer managed |
| `SHOPIFY_STORE_DOMAIN` | Shopify store domain | — |
| `SHOPIFY_ADMIN_API_TOKEN` | Shopify Admin API token | — |

### Python Settings (`core/config.py`)
Pydantic-based configuration for Shopify integration and FastAPI services.

## Deployment

### Render.com (Production)
- `render.yaml` defines web service with Puppeteer browser install
- Free tier with 512MB RAM, auto-scaling
- Environment variables configured in Render dashboard

### Local Development
```bash
npm install
npx puppeteer browsers install chrome
npm start  # Node server on :3000
# Python service (optional):
pip install -e .
uvicorn app.main:app --reload  # FastAPI on :8000
```

## Testing

```bash
# Node renderer tests
npm test

# Python tests (when added)
pytest
```

## Security Considerations

- API key required for all render endpoints (header: `x-api-key`)
- Input validation on all payloads (URL format, dimension bounds, duration limits)
- Sandboxed browser execution (`--no-sandbox` only for container compatibility)
- No user-provided HTML/CSS execution — templates are server-controlled
- Generated assets served statically with no execution context
- Rate limiting recommended at reverse proxy layer

## Extensibility Points

1. **New Templates** — Add to `templates/` and register in `server.js`
2. **New Platforms** — Extend `validateVideoRenderPayload` supported platforms
3. **New Languages** — Add locale JSON to `storefront/locales/`
4. **New Themes** — Add theme CSS to `storefront/themes/`
5. **Shopify Webhooks** — Extend `ShopifyClient` for order/inventory sync
6. **Workflow Orchestration** — n8n workflows in `n8n-docker/` call render endpoints