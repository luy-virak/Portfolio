# System Architecture

**Virak's World** is structured as a three-tier TypeScript full-stack application: a spatial 3D React frontend (`src/`), a Cloudflare Workers Edge API (`server/`), and an isomorphic shared contract layer (`shared/`).

```mermaid
flowchart LR
  subgraph Client["Frontend SPA (src/)"]
    App["App Shell & Canvas"]
    Scene["3D Island & Rapier Physics"]
    Features["Feature Modals & HUD"]
    Services["API Service Layer"]
  end

  subgraph Shared["Shared Contracts (shared/)"]
    PortfolioTypes["Domain Models"]
    ApiDtos["API DTOs & Validators"]
  end

  subgraph Edge["Cloudflare Worker (server/)"]
    Router["Worker Entry Router"]
    Middleware["CORS & Security Headers"]
    Health["GET /api/health"]
    Contact["POST /api/contact"]
    Assets["Static SPA Assets (dist/)"]
  end

  App --> Scene
  App --> Features
  Features --> Services
  Services -->|"HTTP JSON"| Router
  Router --> Middleware
  Router --> Health
  Router --> Contact
  Router --> Assets
  Client -.->|"@shared/*"| Shared
  Edge -.->|"@shared/*"| Shared
```

---

## 1. Directory Responsibilities

### `src/` — Spatial 3D Frontend (React 19 + Three.js + Rapier)
- **`app/`**: Root `App.tsx` orchestrating the WebGL `<Canvas>`, React `<Suspense>`, HUD state (`isExploring`, `activeOverlay`), and modal routing.
- **`scene/`**:
  - `DioramaWorld.tsx`: Lighting, sky backdrop, Rapier `<Physics>` world, terrain trimesh/cylinder colliders, and responsive camera rig (circular Home showcase orbit + Explore character-follow mode).
  - `player/ExplorerCharacter.tsx`: 60fps `useFrame` capsule physics character controller supporting `WASD + Space`, touch D-pad input, and click-to-run pathing with solid obstacle collision.
  - `entities/`: Modular 3D props (`LandmarkBuildings.tsx`, `ConiferTree.tsx` with solid trunk colliders, `DriftingClouds.tsx`).
  - `markers/LandmarkMarkers.tsx`: Projected 3D-to-2D HTML distance badges anchored above island landmarks.
- **`features/`**: Self-contained domain feature slices (`about/`, `experience/`, `work/`, `contact/`) rendered inside the vintage taped parchment modal shell.
- **`components/`**:
  - `hud/WorldHud.tsx`: Outer soft-parchment **Virak's World** navigation bar, `Explore World` / `Back Home` mode toggle, and responsive `WASD + SPACE` control pad.
  - `ui/`: Reusable primitives (`VintagePaperModal.tsx`, `TechStackIcons.tsx`).
- **`services/`**: Typed HTTP clients (`contact.service.ts`) with graceful fallback when running standalone Vite dev previews without the Worker runtime.
- **`hooks/`**: Zero-re-render ref-based keyboard controls (`useMovementKeysRef`) for the 60fps physics loop alongside reactive HUD keycap state (`useHudKeycapState`).
- **`config/` & `data/`**: Separation of spatial engine parameters (`world.config.ts` including aspect-ratio camera profiles for mobile portrait, landscape, tablet, and desktop) from portfolio content (`about.data.ts`, `experience.data.ts`, `projects.data.ts`).

### `server/` — Edge Backend API (Cloudflare Workers)
- **`index.ts`**: Zero-dependency Edge Worker entry point routing `/api/*` requests and delegating static asset and SPA history fallback requests to `env.ASSETS`.
- **`middleware/cors.ts`**: Standardized JSON serialization, CORS preflight handling, and security headers (`X-Content-Type-Options: nosniff`).
- **`routes/health.ts`**: Service health telemetry endpoint (`GET /api/health`).
- **`routes/contact.ts`**: Validated contact dispatch endpoint (`POST /api/contact`) using shared runtime validation and generating deterministic dispatch receipts (`TX-*`).

### `shared/` — End-to-End Type Contracts
- **`types/portfolio.ts`**: Domain unions and interfaces (`LandmarkId`, `ActiveOverlay`, `TechIconKey`, `PortfolioProject`, `ExperienceItem`).
- **`types/api.ts`**: Request/response DTOs (`ContactDispatchRequest`, `ContactDispatchResponse`, `HealthCheckResponse`) and pure validation logic (`validateContactPayload`) shared identically between client and server.

---

## 2. Build & Type-Checking Pipeline

TypeScript composite project references (`tsc -b`) enforce strict boundaries across three isolated environments:
1. `tsconfig.app.json` — Browser DOM + WebGL + `src/` + `shared/`
2. `tsconfig.server.json` — Edge Worker Web Fetch API + `server/` + `shared/`
3. `tsconfig.node.json` — Vite 6 build tooling (`vite.config.ts`)

Vite 6 bundles the frontend into `dist/` with manual vendor chunking (`three`, `@react-three/fiber` + `@react-three/drei`, and `@react-three/rapier`) for optimal caching, while Wrangler (`wrangler.jsonc`) packages `server/index.ts` alongside `./dist` static assets into a single Cloudflare Worker deployment.
