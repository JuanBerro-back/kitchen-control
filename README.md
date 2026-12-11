# Kitchen Control 🍕🍔

Sistema web de **control de inventario y escandallo** para pizzería/hamburguesería.
Registra las ventas del día, calcula el consumo de ingredientes a partir de las
recetas, guarda el historial de reportes en PostgreSQL y permite exportarlos a
Excel, PDF y XML.

![License](https://img.shields.io/badge/license-MIT-blue)

## Funcionalidades

- **Ventas** — 6 pestañas de productos: Pizza X6, Pizza X4, Pizza Oso,
  Hamburguesa, Mini Hamburguesa y Adiciones (papas). La Pizza X6 admite medias
  unidades.
- **Finalizar día** — guarda el reporte del día en la base de datos y limpia la
  lista de ventas.
- **Historial** — reportes guardados con desglose de ingredientes, exportación
  individual a **Excel (.xlsx)**, **PDF** e **XML**, y borrado.
- **Control de stock** — stock inicial por ingrediente, comparación con el
  consumo teórico del día, alertas visuales de exceso/faltante y arrastre del
  stock final al día siguiente.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS 4, shadcn/ui, wouter, TanStack Query |
| Backend | Node.js, Express 5, Drizzle ORM, pino |
| Base de datos | PostgreSQL 17 |
| Monorepo | pnpm workspaces + TypeScript |
| Contratos | OpenAPI + generación de cliente (orval) y validadores (zod) |

## Estructura

```
.
├── artifacts/
│   ├── api-server/          # API REST (Express 5)
│   └── inventory-control/   # SPA (React + Vite)
├── lib/
│   ├── db/                  # Esquema Drizzle + conexión
│   ├── api-spec/            # openapi.yaml (fuente de verdad) + codegen
│   ├── api-zod/             # Validadores generados
│   └── api-client-react/    # Cliente HTTP generado
├── scripts/local-dev.ps1    # Launcher para Windows
└── docker-compose.yml       # PostgreSQL para desarrollo
```

## Requisitos

- Node.js **20+**
- pnpm **9+** (`corepack enable` o `npm i -g pnpm`)
- PostgreSQL 17 (o Docker)

## Inicio rápido

```bash
git clone https://github.com/USUARIO/kitchen-control.git
cd kitchen-control
pnpm install
cp .env.example .env      # Windows: copy .env.example .env
```

1. Levanta la base de datos:

```bash
pnpm db:docker            # opción A: Docker (PostgreSQL en localhost:5433)
# opción B: usa tu propio PostgreSQL y ajusta DATABASE_URL en .env
```

2. Crea el esquema:

```bash
pnpm db:push
```

3. Arranca todo en modo desarrollo:

```bash
pnpm dev
```

| Servicio | URL |
|---|---|
| App | http://localhost:19920 |
| API | http://localhost:8080/api/healthz |

Vite proxea `/api` hacia el backend (`API_PROXY_TARGET` para cambiarlo).

### Windows sin Docker

`scripts/local-dev.ps1` levanta un clúster de PostgreSQL aislado (no toca el
servicio del sistema), compila el API y arranca el frontend:

```powershell
.\scripts\local-dev.ps1          # arranca todo
.\scripts\local-dev.ps1 -Stop    # detiene todo
```

Parámetros opcionales: `-PgBin`, `-PgData`, `-PgPort`, `-ApiPort`, `-WebPort`.

## Variables de entorno

| Variable | Por defecto | Descripción |
|---|---|---|
| `DATABASE_URL` | — | **Obligatoria.** Cadena de conexión a PostgreSQL |
| `PORT` | `8080` / `19920` | Puerto del API / del frontend |
| `BASE_PATH` | `/` | Ruta base de Vite |
| `API_PROXY_TARGET` | `http://localhost:8080` | Destino del proxy `/api` en desarrollo |

## Scripts

| Comando | Acción |
|---|---|
| `pnpm dev` | Arranca API y frontend en paralelo |
| `pnpm build` | Typecheck + build de todos los paquetes |
| `pnpm typecheck` | Verificación de tipos |
| `pnpm db:push` | Aplica el esquema Drizzle a la base |
| `pnpm db:studio` | Abre Drizzle Studio |
| `pnpm format` | Formatea con Prettier |

## App Android (offline)

`android/` contiene un contenedor nativo (WebView) que empaqueta el frontend y
reemplaza la API por un **backend local sobre `localStorage`**: la app funciona
sin servidor y sin internet, y guarda ventas, historial y stock en el propio
teléfono.

```powershell
# 1. compilar el frontend en modo local
$env:VITE_LOCAL_MODE="true"; pnpm --filter @workspace/inventory-control run build

# 2. compilar y firmar la APK
$env:ANDROID_HOME="C:\ruta\android-sdk"
$env:JAVA_HOME="C:\ruta\jdk-17"
.\android\build-apk.ps1
# -> android\build\ControlInventario.apk
```

Requiere JDK 17+ y, en el SDK de Android, `build-tools;34.0.0` y
`platforms;android-34` (`sdkmanager`). No usa Gradle.

Detalles:

- Las exportaciones Excel/PDF/XML se guardan en `Descargas/ControlInventario/`
  del teléfono mediante un puente JS→Java.
- Los datos son **por dispositivo**: si se borran los datos de la app o se
  desinstala, se pierden. No hay sincronización entre teléfonos.
- Para la versión con datos compartidos entre varios equipos, usa el despliegue
  web de la sección anterior (sin `VITE_LOCAL_MODE`).

## Despliegue online (sin instalar nada)

La app corre en **un solo servicio**: `artifacts/api-server` sirve la API en `/api`
y además el frontend compilado. Solo hace falta una base PostgreSQL gestionada.

### Render + Neon (plan gratuito)

1. **Base de datos** — crea un proyecto en [neon.tech](https://neon.tech) y copia
   la cadena de conexión (`postgresql://usuario:clave@ep-xxx.neon.tech/neondb?sslmode=require`).
2. **Servicio** — en [render.com](https://render.com) elige
   **New → Blueprint**, conecta este repositorio y aplica `render.yaml`.
3. Pega la cadena de Neon como variable `DATABASE_URL` y despliega.

El blueprint ya define el build (`pnpm install && pnpm build && pnpm db:push`) y el
arranque (`node artifacts/api-server/dist/index.mjs`), con health check en
`/api/healthz`.

> En el plan gratuito de Render el servicio se suspende tras 15 min sin tráfico;
> la primera visita posterior tarda ~30-60 s en despertar. Neon suspende la base
> por inactividad y despierta sola.

### Docker

```bash
docker build -t kitchen-control .
docker run -p 8080:8080 -e DATABASE_URL="postgresql://..." kitchen-control
```

## Integración continua


El workflow de GitHub Actions está en `ci/github-workflow.yml` como plantilla,
porque subir archivos a `.github/workflows/` requiere el scope `workflow` del
token. Para activarlo:

```bash
mkdir -p .github/workflows
cp ci/github-workflow.yml .github/workflows/ci.yml
git add .github/workflows/ci.yml && git commit -m "ci: enable workflow" && git push
```

O créalo directamente desde la web de GitHub (*Add file → Create new file* →
`.github/workflows/ci.yml`) pegando el contenido de la plantilla.

## API

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/healthz` | Health check |
| `GET` | `/api/reports` | Lista de reportes (resumen) |
| `POST` | `/api/reports` | Guarda un reporte `{ items, totals }` |
| `GET` | `/api/reports/:id` | Reporte completo con totales de ingredientes |
| `DELETE` | `/api/reports/:id` | Borra un reporte |
| `GET` | `/api/stock` | Stock actual por ingrediente |
| `PUT` | `/api/stock` | Reemplaza el stock completo |

El contrato vive en `lib/api-spec/openapi.yaml`. Tras modificarlo:

```bash
pnpm --filter @workspace/api-spec run codegen
```

## Modelo de datos

- **`reports`** — `id`, `created_at`, `items` (jsonb), `totals` (jsonb),
  `total_units` (numeric).
- **`stock`** — `id`, `ingredient`, `amount_g` (numeric), `unit`, `updated_at`.

Las recetas y el cálculo de consumo (`calculateTotals`) están en
`artifacts/inventory-control/src/lib/data.ts`.

## Estado y limitaciones

- Aplicación **single-tenant**: no tiene autenticación ni multiusuario.
- Sin tests automatizados todavía (el CI solo corre typecheck y build).
- Las exportaciones se generan en el navegador (xlsx, jsPDF).

## Roadmap

- [ ] Autenticación y roles (admin / operador)
- [ ] Edición de recetas desde la UI
- [ ] Tests (Vitest + Playwright)
- [ ] Dockerfile de producción y despliegue

## Licencia

[MIT](./LICENSE)
