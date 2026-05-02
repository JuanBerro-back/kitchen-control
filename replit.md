# Kitchen Control — Pizzería/Hamburguesería

## Overview
A web-based inventory control and recipe costing (escandallo) system for a pizzeria/burger shop. Tracks daily sales across 6 product types, calculates ingredient usage from recipes, stores report history in PostgreSQL, and provides Excel/PDF/XML export plus a stock comparison page.

## Architecture
- **Monorepo** managed with pnpm workspaces
- **Frontend**: `artifacts/inventory-control` — React + Vite, Tailwind CSS, shadcn/ui, wouter routing, TanStack Query
- **Backend**: `artifacts/api-server` — Express 5, Drizzle ORM, PostgreSQL
- **Shared libs**: `lib/db`, `lib/api-spec`, `lib/api-zod`, `lib/api-client-react`

## Key Features
1. **Ventas (Sales)** — 6-tab UI: Pizza X6, Pizza X4, Pizza Oso, Hamburguesa Normal, Mini Hamburguesa, Adiciones (Papas)
2. **Finalizar Día** — Saves the day's report to the DB via POST /api/reports, clears the sales list
3. **Historial** — Lists all saved reports; expand to see full ingredient breakdown; export per-report to Excel (.xlsx), PDF, XML; delete reports
4. **Control de Stock** — Enter initial stock per ingredient; compare with day's consumption; red/amber highlights for overruns/low stock; "Usar Stock Teórico Final" rolls over to post-day amounts
5. **Export** — `src/lib/exports.ts` uses `xlsx` + `jspdf` + `jspdf-autotable` for Excel/PDF/XML downloads

## Product Recipes

### Pizza Sizes (base per unit)
| Size | Masa | Salsa | Queso |
|------|------|-------|-------|
| X6   | 240g | 122g  | 148g  |
| X4   | 140g | 80g   | 100g  |
| Oso  | 80g  | 35g   | 40g   |

Pizza X6 supports half units (0.5, 1.5, 2.5…).

### Pizza Flavors (toppings per size)
- **Mario Bros**: Pollo + Champiñones
- **Bob Esponja**: Piña + Jamón
- **Tom y Jerry**: Tocineta + Jamón + Cabano + Chorizo
- **Mickey Mouse**: Queso Parmesano + Queso Holandés
- **Los Simpson**: Maíz + Maduro + Chorizo
- **Scooby Doo**: Carne Molida + Chorizo + Jalapeño + Nachos

### Burgers
| | Normal | Mini |
|---|---|---|
| Pan Brioche | 80g | 50g |
| Carne | 135g | 50g |
| Mozzarella | 1 loncha | 8.5g |
| Cheddar | 1 loncha | 8.5g |
| Cebolla | caramelizada 25g | 8g |
| Tocineta | 50g | 16g |
| Salsa BBQ | 15g | 5g |
| Salsa Tocineta | 20g | 8g |

### Papas
- 135g per portion

## API Endpoints
- `GET /api/healthz` — health check
- `GET /api/reports` — list report summaries
- `POST /api/reports` — save a day report (`{ items, totals }`)
- `GET /api/reports/:id` — get full report with ingredient totals
- `DELETE /api/reports/:id` — delete a report
- `GET /api/stock` — get current ingredient stock entries
- `PUT /api/stock` — replace all stock entries

## Database (Drizzle + PostgreSQL)
- `reports` table: id, items (jsonb), totals (jsonb), totalUnits (numeric), createdAt
- `stock` table: id, ingredient (text), amountG (numeric), unit (text), updatedAt

## Important Files
- `artifacts/inventory-control/src/lib/data.ts` — data model, recipes, `calculateTotals`, `STOCK_INGREDIENT_DEFS`
- `artifacts/inventory-control/src/lib/exports.ts` — Excel/PDF/XML export utilities
- `artifacts/inventory-control/src/pages/main.tsx` — sales page with Finalizar Día
- `artifacts/inventory-control/src/pages/history.tsx` — report history + exports
- `artifacts/inventory-control/src/pages/stock.tsx` — stock entry and comparison
- `artifacts/api-server/src/routes/reports.ts` — reports CRUD
- `artifacts/api-server/src/routes/stock.ts` — stock CRUD
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Drizzle table definitions

## Dev Notes
- Run codegen after changing OpenAPI: `pnpm --filter @workspace/api-spec run codegen`
- Push DB schema: `pnpm --filter @workspace/db run push`
- `lib/api-zod/src/index.ts` exports ONLY from `./generated/api` (not `./generated/types`) to avoid duplicate export conflicts
- API server uses `zod` (not `zod/v4`) for esbuild compatibility
