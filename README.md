# Morrow Objects — Architectural Hardware & Studio Catalog

A production-ready Vite + React + TypeScript e-commerce product catalog engineered for 15,000-record scale, mode-aware compilation (`development`, `staging`, `production`), strict input and environment security guards, and single-command container or local verification.

---

## One-Command Execution & Packaging

### Local Verification (Typecheck + Tests + Production Build)
```bash
npm ci && npm test -- --run && npm run build
```
Or using the bundled script:
```bash
npm run verify
```

### One-Command Container Deployment
Runs a multi-stage build (`node:22-alpine` -> `nginxinc/nginx-unprivileged:1.27-alpine`) on port `3000` with a read-only root filesystem and dropped Linux capabilities:
```bash
docker compose up --build
```

### Development & Mode-Specific Builds
```bash
npm run dev               # Development server (port from APP_DEV_PORT, default 3000, full sourcemaps)
npm run build:staging     # Staging build (hidden sourcemaps + oxc minification)
npm run build:production  # Production build (no sourcemaps + oxc minification + cache-busted assets)
npm run test:run          # Run Vitest unit & UI integration suite once
```

---

## Vite Architecture, Path Aliases & Asset Processing

### 1. Mode-Aware Compile Environments (`vite.config.ts`)
| Setting | `development` | `staging` | `production` |
| --- | --- | --- | --- |
| Sourcemaps | `true` (inline/linked) | `'hidden'` (for error trackers, unlinked) | `false` (stripped) |
| Minifier | Disabled (`false`) | `'oxc'` | `'oxc'` |
| Chunk Splitting | Unbundled ESM | Manual vendor/data chunks | Manual vendor/data chunks |
| Hash Filenames | Unhashed | `assets/[ext]/[name]-[hash].[ext]` | `assets/[ext]/[name]-[hash].[ext]` |

### 2. Aligned TypeScript & Vite Path Aliases
Both `tsconfig.json` and `vite.config.ts` / `vitest.config.ts` resolve identical semantic prefixes:
- `@/*` -> `./src/*`
- `@config/*` -> `./src/config/*`
- `@data/*` -> `./src/data/*`
- `@utils/*` -> `./src/utils/*`
- `@assets/*` -> `./src/assets/*`
- `@styles/*` -> `./src/styles/*`

### 3. Chunk Splitting & Asset Bundling (`assetsInlineLimit: 4096`)
- **Manual Chunks**: `vendor-react` (`react`, `react-dom`), `vendor-icons` (`lucide-react`), and `catalog-engine` (`src/data/*`) are isolated from application UI code so catalog updates do not invalidate cached React vendor bundles.
- **Asset Thresholding (`4 KB`)**:
  - Small SVG discipline icons (`src/assets/icons/mark_*.svg`, `< 500 B`) fall below `4096` bytes and are automatically inlined as `data:image/svg+xml` URIs, eliminating extra HTTP round-trips.
  - Larger vector illustrations (`product_oak_chair.svg` at `5.64 kB`, `product_brass_caliper.svg` at `6.64 kB`) and studio photography (`src/assets/images/*.jpg`) exceed `4096` bytes and are emitted into `dist/assets/svg/` and `dist/assets/jpg/` with content-hashed filenames for immutable `1y` Nginx caching (`Cache-Control: public, immutable`).

---

## Externalized Settings

Non-secret runtime and build configuration lives in `.env.example` (never hardcoded inside components):
- `APP_ENV`: Target mode (`development`, `staging`, `production`).
- `APP_DEV_PORT`: Bounded dev server port (`1024–65535`, default `3000`).
- `VITE_APP_NAME`: Storefront wordmark (`1–60` chars, no control chars or `<`/`>`).
- `VITE_RECORD_COUNT`: Deterministic catalog size (`1–50,000`, default `15000`).
- `VITE_PAGE_SIZE`: Initial items per page (`1–100`, default `24`).
- `VITE_CATALOG_CURRENCY`: `USD`, `EUR`, or `GBP`.

---

## Security & Least-Privilege Controls

1. **Zero Hardcoded Secrets & Build-Time `VITE_*` Guard (`src/config/envGuard.ts`)**:
   - No API keys, tokens, passwords, or credentials exist in source or config files.
   - `assertSafeViteEnv` runs inside `vite.config.ts` during dev/build and inside `loadAppConfig()` at runtime. It blocks any `VITE_*` variable whose key matches secret-like patterns (`SECRET`, `PASSWORD`, `TOKEN`, `API_KEY`, `PRIVATE_KEY`, `CREDENTIAL`, etc.) or whose value matches known credential prefixes (`sk-`, `AIza`, `ghp_`, `AKIA`, `-----BEGIN ...`) without echoing the secret value.
2. **Strict Input Validation & Sanitization (`src/utils/validation.ts`)**:
   - Search queries, price inputs, and external config strings reject CR (`\r`), LF (`\n`), null bytes, and all C0/DEL control characters (`\u0000-\u001F`, `\u007F`).
   - HTML angle brackets (`<`, `>`) and unsafe URL schemes (`javascript:`, `vbscript:`, `data:text/html`) are explicitly rejected.
   - Numeric filters enforce finite bounds (`price` `0–100,000`, `minPrice <= maxPrice`, `pageSize` `1–100`, `recordCount` `1–50,000`).
3. **Error Handling (`src/components/ErrorBoundary.tsx`)**:
   - Unexpected render or configuration exceptions are caught by `ErrorBoundary` and surfaced as clean, actionable messages without exposing stack traces or filesystem paths in production.
4. **Least-Privilege Runtime & CI**:
   - **Container (`Dockerfile` + `docker-compose.yml`)**: Runs as non-root `101:101` (`nginxinc/nginx-unprivileged`), `read_only: true` root filesystem, explicit `noexec,nosuid` `tmpfs` mounts (`/tmp`, `/var/cache/nginx`, `/var/run`), `no-new-privileges:true`, and `cap_drop: [ALL]`.
   - **CI (`.github/workflows/ci.yml`)**: Triggers on every `push` and `pull_request` with `permissions: { contents: read }`, running typechecking, secret-pattern scanning, Vitest tests, and both `staging` and `production` Vite builds.

---

## Measured Benchmark & Build Metrics

Measured in this container environment (`Node.js v22.24.0`, `Vite v8.4.4`, `Vitest v5.1.2`):

| Operation / Build Artifact | Measured Result | Notes |
| --- | --- | --- |
| 15,000-Record Deterministic Generation | `122.40 ms` | Mulberry32 PRNG + precomputed `searchIndex` via `performance.now()` |
| Unfiltered Page 1 Slice (15,000 items, 24/page) | `2.28 ms` | Single linear pass + array slice |
| Multi-Criteria Filter + Sort (`walnut`, `Audio Hardware`, in-stock, `$400–$1,800`, 543 matches) | `2.69 ms` | `filterMs: 2.03 ms`, `sortMs: 0.50 ms` |
| Full 15,000-Item Price Sort + Page 312 Slice | `51.93 ms` | Worst-case full-dataset numeric sort |
| Vitest Suite (4 files, 15 tests) | `8.85 s` total | Scale: `359 ms`, UI: `674 ms`, Security: `36 ms`, Config: `28 ms` |
| Staging Build (`npm run build:staging`) | `604 ms` | Hidden sourcemaps + `oxc` minification |
| Production Build (`npm run build:production`) | `620 ms` | `vendor-react` `122.75 kB` gzip, `index` `12.19 kB` gzip, `catalog-engine` `3.84 kB` gzip |

---

## Engineering Report: Trade-Offs, Limits & Next Improvements

### Trade-Offs
- **Deterministic In-Memory Generation vs. Networked JSON Payload**: Generating 15,000 records deterministically on the client avoids shipping a ~4–6 MB static JSON payload over the wire (`catalog-engine` chunk is only `3.84 kB` gzipped) and enables sub-5ms multi-token filtering. The trade-off is ~122 ms of main-thread startup CPU and ~10–15 MB of heap memory for the pre-indexed array.
- **Native Pagination vs. Infinite Virtual Scroll**: Strict page-size pagination (`12`–`96` items) keeps DOM node count tiny (~24 cards max), preserves predictable keyboard navigation/URL bookmarking readiness, and pairs naturally with bounded input validation.
- **Strict Validation Rejection vs. Silent Sanitization**: Rejecting `<`, `>`, and CR/LF with an inline `role="alert"` banner makes malformed input explicit to the user and prevents hidden query drift, at the slight cost of rejecting literal `<` comparisons in search strings.

### Current Limits
- **Dataset Ceiling**: Configuration intentionally caps `VITE_RECORD_COUNT` at `50,000` records. Above ~50,000–100,000 items, synchronous main-thread sorting (`~50 ms` at `15,000`) would cross the `100 ms` responsiveness budget.
- **Client-Side State Only**: Cart items and generated SKUs live in React memory rather than a persistent backend database or URL query string.
- **Single-Language Token Search**: Filtering uses ASCII/UTF-16 substring matching (`searchIndex.includes(token)`) without stemming or typo tolerance.

### Next Improvements
1. **Web Worker Offloading**: Move `generateCatalogRecords` and `queryCatalog` into a dedicated Comlink/Web Worker thread so sorting 50,000+ records never blocks UI frame commits.
2. **URL Query Synchronization & Cart Persistence**: Sync validated filter criteria (`q`, `category`, `sort`, `page`) to `URLSearchParams` for shareable links while preserving strict CR/LF and angle-bracket validation on parsed parameters.
3. **Indexed Facet Counts & Fuzzy Search**: Precompute category/availability counts during dataset initialization and optionally add a lightweight prefix trie or trigram index for sub-millisecond fuzzy SKU/material matching.
