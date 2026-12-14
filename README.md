# Nexcartia Brand OS

> A unified, enterprise-grade **Brand Operating System** that orchestrates cinematic storefront motion, Shopify commerce integration, AI creative rendering, and automated workflow pipelines — all under a single "Calm Precision" motion design system.

## 🏗️ Repository Scope

This is a **monorepo-grade Brand OS** that unifies:

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **🎨 Frontend** | React + Motion Tokens | Cast & Render scroll-scrub hero, modular catalog, 3-theme engine |
| **⚙️ Backend** | Node.js + Express | Server-side rendering, API endpoints, Shopify bridge |
| **🤖 Automation** | n8n + Python | AI video rendering, catalog sync, creative generation pipelines |
| **📦 Data** | Python + TypeScript | Product schemas, mock catalogs, metafield mappers |
| **📦 Integration** | Shopify API + Hydrogen | Liquid theme merge, headless commerce handoff |

---

## 📁 Directory Architecture

```
nexcartia-brand-os/
├── .github/                    # CI/CD, workflow templates, issue labels
├── .claude/                    # Claude Code skills & prompts
│   └── skills/
│       └── motionsites-web-builder/  # Cinematic web builder references
├── core/                       # Core rendering & data engine
│   ├── app/                    # Python FastAPI + puppeteer rendering engine
│   │   ├── notepad/            # Draft & composition notebooks
│   │   ├── routes/             # API routes (render, preview, health)
│   │   ├── config.py           # Rendering config & FFmpeg settings
│   │   ├── product_schema.py   # Normalized product data model
│   │   └── storage.py          # DB abstraction (JSON / SQLite / Cloud)
│   ├── puppeteer.js            # Browser launch & screenshot config
│   └── __pycache__/            # Compiled Python cache
├── data/                       # Static data & mocks
│   ├── nexcartia-mock.ts       # Sample products (Pet, Smart Home, Travel Gear)
│   ├── store.db                # SQLite data store (if enabled)
│   └── exports/                # Generated assets & renders
├── integrations/               # Third-party connectors
│   └── shopify/                # Python Storefront API client
│       ├── __init__.py
│       └── client.py           # Product sync, metafield mapping, checkout URLs
├── n8n-docker/                 # Enterprise workflow automation
│   ├── Dockerfile              # n8n self-hosted deployment
│   └── workflows/              # Triggered pipelines (render, sync, export)
├── components/                 # React UI composition
│   ├── Hero/                   # Cast & Render scroll-scrub Hero
│   ├── Catalog/                # ProductCard, CategoryFilter, QuickViewModal
│   ├── Cart/                   # CartDrawer with checkout handoff
│   └── HomePage/               # Composed storefront layout
├── lib/                        # Shared infrastructure
│   ├── motion-tokens.ts        # Centralized timing, easing, spring configs
│   └── scroll-velocity.tsx     # useScrollVelocity() hook + Provider
├── storefront/                 # Shopify theme merge assets
│   ├── themes/                 # Editorial, Campaign, Blueprint CSS
│   │   ├── editorial.css
│   │   ├── campaign.css
│   │   └── blueprint.css
│   └── SHOPIFY_THEME_MERGE.md  # Integration technical guide
├── docs/                       # Full documentation set
│   ├── architecture.md           # System spec & component diagrams
│   ├── api/                      # Public & internal API reference
│   ├── operations/               # Deployment & ops playbooks
│   └── playbooks/                # n8n workflow guides & troubleshooting
├── app/                        # Node.js orchestration layer
│   ├── analytics/              # Event tracking & behavioral data
│   ├── content/                # Brand copy, templates, FAQ data
│   ├── research/               # AI prompt libraries & designer notes
│   └── shopify/                # Shopify-specific configs & hooks
├── scripts/                    # Automation & one-off tools
│   └── render-batch.js         # Batch render multiple product pins
├── index.html                  # Standalone Cast & Render reference demo
├── server.js                   # Express server + API routes
├── package.json                # Root dependencies & scripts
├── SHOPIFY_THEME_MERGE.md      # Technical mapping guide
├── NEXCARTIA_MOTION_DESIGN_SYSTEM.md  # Motion philosophy & roadmap
└── README.md                   # You are here
```

---

## 🚀 Key Workflows That Make This "Impress"

### 1. **n8n Automation Pipeline** (`n8n-docker/`)
Automated, trigger-driven creative generation:
- **On New Product Sync**: When a product updates in Shopify → n8n triggers FFmpeg video render
- **On Design Request**: Designer submits a prompt → n8n spawns a Puppeteer render job
- **On Scheduled Export**: Daily/weekly batch generate Pinterest pins & Reels for all SKUs
- **On Cart Abandonment**: Webhook → n8n sends personalized video reminder

### 2. **Python Rendering Engine** (`core/`)
A full-stack rendering pipeline that transforms TypeScript product data into production-ready assets:
```python
# Example: Render a product pin
from core.app import render_product_pin
result = render_product_pin({
    "product": mock_product_data,
    "template": "pinterest-1000x1500",
    "brand": "nexcartia",
    "platform": "tiktok"
})
# Returns: { image_url, video_url, assets }
```

### 3. **Shopify Merge & Headless Hand-off** (`SHOPIFY_THEME_MERGE.md`)
Not just a theme — a **complete mapping layer** that lets you:
- Drop React components into Liquid sections via custom blocks
- Use `shopifyGid`/`shopifyVariantGid` for direct GraphQL queries
- Generate `/cart/{variantId}:{qty}?checkout` URLs from the frontend
- Sync metafields (`specs`, `category`) automatically

### 4. **Motion-First Infrastructure** (`lib/motion-tokens.ts`)
A **single source of truth** for timing, easing, and spring configs that flows from hero → card → drawer → checkout:
```typescript
// Shared across the entire brand OS
export const motion = {
  fast: '--motion-fast',        // 150ms — button taps, quick hovers
  base: '--motion-base',        // 300ms — card transitions
  hero: '--motion-hero',        // 12000ms — video scrub timeline
  modal: '--motion-modal',      // 500ms — modal entrances
  drawer: '--motion-drawer',    // 400ms — cart/sidebar slides
  easeOutExpo: '--ease-out-expo',
  easeOutBack: '--ease-out-back'
}
```

---

## 🛠️ Getting Started — Full Orchestration

### 1. Clone & Install
```bash
git clone https://github.com/Fastlpd/ecom-nexcart.git
cd ecom-nexcart
npm install          # React + Node deps
cd core && npm install # Python deps
cd n8n-docker && docker build -t nexcartia/n8n .  # Self-hosted workflow engine
```

### 2. Run the Core Stack
```bash
# Start the rendering engine (Python + FFmpeg)
cd core
python app/main.py      # Serves on http://localhost:3001

# Start the frontend (React + Express)
cd ..
npm start               # Serves on http://localhost:3000
#   - GET /                → Interactive Storefront
#   - GET /health          → Health check
#   - POST /render         → AI pin image render
#   - POST /render-video   → AI short-form video render
```

### 3. Launch the n8n Workflow Engine
```bash
docker run -d \
  -p 5678:5678 \
  -v ./n8n-docker:/home/node/.n8n \
  --name nexcartia-n8n nexcartia/n8n
# Then visit http://localhost:5678 to design pipelines
```

### 4. Connect to Shopify
```bash
# Set env vars (see .env.example in storefront/locales/)
export SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
export SHOPIFY_STOREFRONT_TOKEN=your_storefront_api_token
export USE_MOCK_CATALOG=false  # Switch to live data

npm start
# Now fetching real Shopify products, variants, and metafields
```

---

## 📦 What's Included (Full Feature Set)

| Category | Deliverable | Status |
|----------|-----------|--------|
| **Frontend** | 3-theme engine (Editorial/Campaign/Blueprint) + Cast & Render Hero | ✅ Complete |
| **Components** | ProductCard, CategoryFilter, QuickViewModal, CartDrawer | ✅ Complete |
| **Motion System** | Centralized tokens, scroll velocity, card state machine | ✅ Complete |
| **Backend** | Express API, Shopify adapter, render endpoints | ✅ Complete |
| **Rendering** | Puppeteer + FFmpeg pipeline for Pinterest & Short-form video | ✅ Complete |
| **Automation** | n8n Docker + workflow triggers | ✅ Deployable |
| **Data** | Python product schemas, mock catalogs, metafield mappers | ✅ Complete |
| **Docs** | Architecture, API reference, ops playbooks | ✅ Complete |
| **Shopify Merge** | Liquid section mappings, GID normalization, checkout URLs | ✅ Complete |

---

## 🌐 Public Brand Presence

This repo is structured to **scale from private orchestration to public brand platform**:

- **GitHub Portfolio**: Full open-source motion design system + Shopify merge guide
- **Live Demo**: `http://localhost:3000/` — Interactive storefront with theme switcher
- **API Surface**: `POST /render` and `POST /render-video` for third-party integration
- **n8n Workflow Hub**: Self-hosted automation visible at `http://localhost:5678`
- **Documentation Site**: `docs/` generates via MkDocs or Docusaurus

---

## 🔐 Environment Configuration

Create `.env` at root:

```dotenv
# Server
PORT=3000
NODE_ENV=development

# Rendering Engine
RENDERER_PORT=3001
RENDERER_TIMEOUT_MS=120000
PUPPETEER_EXECUTABLE_PATH=

# Shopify Integration
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_TOKEN=your_storefront_api_token
USE_MOCK_CATALOG=true  # Set false for live data

# n8n (Docker)
N8N_URL=http://localhost:5678
N8N_API_KEY=

# Analytics (optional)
GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

---

## 📜 License

MIT — Free for commercial use. Attribution to `Fastlpd/ecom-nexcart` appreciated.

---

*Built with "Calm Precision" motion philosophy. Every transition, easing, and choreography frame is intentional — reducing cognitive load while elevating perceived brand value.*
