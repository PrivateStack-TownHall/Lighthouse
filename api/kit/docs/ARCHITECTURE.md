# Folder architecture

Four core stacks and three ORM adapters, one mental model. The same words mean the same thing in every stack:

| Name | Meaning |
|---|---|
| `common/` | Shared plumbing of an API (contract, filters, interceptors, middleware, pagination, config). Never contains business logic. |
| `constants/` | Shared static constants on both backend and frontend (error codes, HTTP status, roles, route paths, status labels). |
| `modules/<feature>/` | One folder per business feature in an API. |
| `observability/` | The standard module (`/api/health`, `/monitoring`, `/activities`, `/version`, `/public`). See `docs/OBSERVABILITY.md`. |
| `services/` | Frontend HTTP layer (`services/api` axios client + `<feature>.service` endpoint modules). Never put axios inside `lib/` or components. |
| `routes/` | React + Vite routing layer using `createBrowserRouter` and route guards (`ProtectedRoute`). |
| `features/<feature>/` | One folder per business feature in a frontend (domain components, hooks, schemas). |
| `hooks/` | Shared reusable React hooks across features. |
| `lib/` | Non-HTTP frontend library helpers (`query-client`, `error-messages`). |
| `helpers/` | Small **pure** functions (format, slug, mask). No I/O, no framework imports, no business rules. In the API and in the frontend. |
| `styles/` | Frontend design tokens (`tokens.css`) and global CSS. |
| `types/` | TypeScript-only shared types and module augmentations (omitted in JavaScript projects). |

---

## 0. Repo layout of one app

```
<app>/                         # Full-stack (API + UI)          API-only / Frontend-only: single app at root
├─ api/                        # NestJS or Express
├─ ui/                         # Vite React or Next.js
├─ docs/                       # app-level docs (below)
├─ docker-compose.yml          # profiles: db (postgres:17-alpine), api, ui
├─ .env.docker                 # ports from docs/PORTS.md
├─ package.json                # delegating scripts only
├─ CHANGELOG.md
└─ README.md
```

`docs/` in every app: `DEFINITION_OF_DONE.md`, `PROJECT_CONTRACT.md`, `ARCHITECTURE.md`, `STACK.md`, `PORTS.md`, `CONVENTIONS.md`, `OBSERVABILITY.md`, `DESIGN_SYSTEM.md`.

---

## 1. NestJS (TypeScript)

```
api/
├─ scripts/
│  └─ db-create.mjs               # used by db:create (creates local DB; auto-skips on *.neon.tech)
├─ src/
│  ├─ main.ts                     # bootstrap and listen()
│  ├─ setup-app.ts                # global prefix, CORS, interceptor, filter, Swagger (reused by e2e)
│  ├─ app.module.ts
│  ├─ common/
│  │  ├─ auth/                    # types, guards, decorators (@Roles, @CurrentUser)
│  │  ├─ config/env.ts            # Zod-validated env loader (.env, .env.<NODE_ENV>, .env.local)
│  │  ├─ contract/envelope.ts     # ApiSuccess, ApiFailure, Paginated, ApiResult
│  │  ├─ filters/                 # HttpExceptionFilter (HTTP + ORM + Zod errors)
│  │  ├─ interceptors/            # ResponseInterceptor (no object spread)
│  │  ├─ middlewares/             # requestId
│  │  ├─ pagination/
│  │  ├─ pipes/                   # ZodValidationPipe
│  │  ├─ scope/                   # ONLY when several APIs share one database
│  │  └─ swagger/                 # ApiOkEnvelope, ApiListEnvelope, ApiPaginatedEnvelope
│  ├─ constants/index.ts          # error codes, roles, pagination defaults
│  ├─ helpers/index.ts            # maskName, maskEmail, slugify, toIsoUtc
│  ├─ observability/              # standard module (/api/health, /version, /public, /monitoring, /activities)
│  ├─ modules/
│  │  └─ <feature>/               # kebab-case, plural: products, order-items
│  │     ├─ <feature>.module.ts
│  │     ├─ <feature>.controller.ts
│  │     ├─ <feature>.service.ts
│  │     ├─ <feature>.service.spec.ts     # unit tests sit next to the code
│  │     └─ dto/
│  │        └─ create-<feature>.dto.ts    # Zod schema + inferred type
│  └─ types/index.ts              # shared domain types and Express Request augmentation
├─ test/
│  ├─ jest-e2e.json
│  └─ <feature>.e2e-spec.ts       # contract, auth, and feature paths
├─ Dockerfile
├─ .env.example                   # Neon PG 17 (DATABASE_URL + DIRECT_URL) + AI placeholders
└─ package.json                   # includes db:create, db:migrate, db:seed, db:setup, db:reset
```

Rules
- A controller only parses input and calls a service. A service holds the logic and returns **raw values** (never `{ data }`; the interceptor builds the envelope).
- Lists return `new Paginated(items, buildPagination(...))`; not-found throws `NotFoundException` (404), it never returns `{ data: null }`.
- Every feature module lives under `src/modules/<feature>/`, never directly in `src/`.
- `common/scope/` exists only when **one database is shared by several APIs**: it holds the `where` fragments that keep each API to its own rows.

## 2. Express.js (ESM JavaScript or TypeScript)

The Express application uses ESM (`"type": "module"`). It mirrors the NestJS layout: the same `common/`, `constants/`, `observability/`, and `modules/<feature>/` structure.

```
api/
├─ scripts/
│  └─ db-create.mjs               # used by db:create (creates local DB / indexes; auto-skips on *.neon.tech)
├─ src/
│  ├─ server.js                   # listen() only
│  ├─ app.js                      # createApp() (middleware, routes, errorHandler last)
│  ├─ common/
│  │  ├─ config/env.js            # Zod-validated env loader (.env, .env.<NODE_ENV>, .env.local)
│  │  ├─ contract/response.js     # sendSuccess, sendCreated, sendPaginated, sendError, AppError
│  │  ├─ middlewares/             # request-id, error-handler, validate, auth
│  │  └─ pagination/
│  ├─ constants/index.js          # error codes, roles, pagination defaults
│  ├─ helpers/index.js            # pure functions (maskName, maskEmail, slugify, toIsoUtc)
│  ├─ observability/              # observability.router.js
│  ├─ modules/
│  │  └─ <feature>/               # kebab-case, plural: products, order-items
│  │     ├─ <feature>.routes.js
│  │     ├─ <feature>.controller.js
│  │     ├─ <feature>.service.js
│  │     └─ <feature>.schema.js   # Zod validation schema
│  └─ types/index.ts              # [TS only] shared types and Express Request augmentation
├─ tests/
│  └─ <feature>.test.js           # node --test; mirrors modules/
├─ Dockerfile
├─ .env.example                   # Neon PG 17 (DATABASE_URL + DIRECT_URL) or Mongo + AI placeholders
└─ package.json                   # "type": "module"; includes db:create, db:migrate, db:seed, db:setup, db:reset
```

Rules
- Same split as NestJS: routes wire, controller parses and responds with `send*`, service returns raw data and throws `AppError`.
- Wrap async handlers with `asyncHandler`, validate with `validate(schema, 'body' | 'query' | 'params')`, read the parsed value from `req.valid`.
- `tests/` (plural), `middlewares/` (plural), and `constants/` (plural) are fixed spellings across all Express services.
- When paired with Sequelize, `src/` remains ESM while the root `sequelize-cli` files (`config/config.cjs`, `models/index.cjs`, `migrations/*.cjs`, `seeders/*.cjs`) use `.cjs`.

## 3. Vite + React

```
ui/
├─ public/
├─ tests/                         # unit and integration tests (Vitest)
├─ src/
│  ├─ main.tsx
│  ├─ app/
│  │  ├─ App.tsx
│  │  └─ providers.tsx            # QueryClient, theme, toaster
│  ├─ routes/
│  │  ├─ index.tsx                # createBrowserRouter route definitions
│  │  └─ ProtectedRoute.tsx       # session and role route guard
│  ├─ pages/                      # one file per route; composes features, no data logic
│  ├─ features/
│  │  └─ <feature>/
│  │     ├─ components/
│  │     ├─ hooks.ts              # React Query hooks
│  │     ├─ schemas.ts            # Zod form schemas
│  │     ├─ types.ts
│  │     └─ index.ts              # public surface of the feature
│  ├─ components/
│  │  ├─ ui/                      # primitives (Button, Input, Dialog)
│  │  ├─ layout/
│  │  └─ QueryState.tsx           # loading / error / empty
│  ├─ services/
│  │  ├─ api.ts                   # axios instance, interceptors, ApiError, unwrapItem/List/Page
│  │  └─ <feature>.service.ts     # endpoint calls for <feature>
│  ├─ hooks/                      # shared reusable hooks across features
│  ├─ constants/index.ts          # route paths, status labels, error-code map
│  ├─ stores/                     # Zustand, client state only
│  ├─ lib/
│  │  ├─ query-client.ts          # shared TanStack Query client config
│  │  └─ error-messages.ts        # maps error.code to user-facing message
│  ├─ helpers/index.ts            # formatIdr, formatDateTime, slugify
│  ├─ styles/tokens.css           # semantic design tokens, the only place with raw colors
│  └─ types/index.ts              # global types (ApiEnvelope, PageMeta)
├─ index.html                     # font <link> (see tokens.css)
├─ .env.example                   # VITE_APP_NAME, VITE_APP_ENV, VITE_API_URL, VITE_AI_ENABLED
└─ package.json
```

## 4. Next.js (App Router)

```
ui/
├─ public/
├─ tests/                         # unit and integration tests (Vitest)
├─ src/
│  ├─ app/                        # routing layer only (no backend server/ folder)
│  │  ├─ layout.tsx
│  │  ├─ page.tsx
│  │  ├─ loading.tsx
│  │  ├─ error.tsx
│  │  ├─ not-found.tsx
│  │  ├─ (public)/...             # public route group
│  │  ├─ (dashboard)/...          # protected route group
│  │  └─ globals.css              # @import '../styles/tokens.css'
│  ├─ features/
│  │  └─ <feature>/               # identical to Vite
│  │     ├─ components/
│  │     ├─ hooks.ts              # React Query hooks
│  │     ├─ schemas.ts            # Zod form schemas
│  │     ├─ types.ts
│  │     └─ index.ts
│  ├─ components/
│  │  ├─ ui/                      # primitives (Button, Input, Dialog)
│  │  ├─ layout/
│  │  └─ QueryState.tsx           # loading / error / empty
│  ├─ services/
│  │  ├─ api.ts                   # axios instance, interceptors, ApiError, unwrapItem/List/Page
│  │  └─ <feature>.service.ts     # endpoint calls for <feature>
│  ├─ hooks/                      # shared reusable hooks across features
│  ├─ constants/index.ts          # route paths, status labels, error-code map
│  ├─ stores/                     # Zustand, client state only
│  ├─ lib/
│  │  ├─ query-client.ts          # shared TanStack Query client config
│  │  └─ error-messages.ts        # maps error.code to user-facing message
│  ├─ helpers/index.ts            # pure functions
│  ├─ styles/tokens.css           # semantic design tokens
│  └─ types/index.ts              # global types (ApiEnvelope, PageMeta)
├─ .env.example                   # NEXT_PUBLIC_APP_NAME, NEXT_PUBLIC_APP_ENV, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_AI_ENABLED
└─ package.json
```

Rules (both front ends)
- Page and route files compose; **features own domain UI and hooks**, and **`services/` owns all HTTP calls**. Components never call axios directly.
- Only `services/api.ts` touches the response envelope, through `unwrapItem` / `unwrapList` / `unwrapPage`. Do not place the axios client inside `lib/`.
- Components use semantic tokens only (`docs/DESIGN_SYSTEM.md`), never raw hex.
- In React + Vite, define all routes in `src/routes/` using `createBrowserRouter`.
- In Next.js, do **not** create a `src/server/` folder or backend API handlers; all server logic belongs in the dedicated backend API and is consumed through `src/services/`.
- In Next.js, a component that takes callbacks (e.g. `QueryState` with `onRetry`) must be rendered from a Client Component.
- Environment: `VITE_API_URL` / `NEXT_PUBLIC_API_URL` = `http://localhost:3CNN/api`. Never expose AI API keys or database credentials in frontend env variables.

---

## 5. Naming

| Thing | Convention | Example |
|---|---|---|
| Folders, API files | kebab-case | `order-items/`, `order-items.service.ts` |
| React components | PascalCase file | `OrderCard.tsx` |
| Hooks | `use` + camelCase | `useOrders` |
| Test files | UI tests in `tests/` (Vitest); API unit tests next to code (`*.spec.ts`) and e2e/integration in `test/` (Nest) or `tests/` (Express) | |
| Routes | plural kebab-case under `/api` | `/api/order-items` |
| DB tables | snake_case plural | `order_items` |

## 6. Same job, same place

| Job | NestJS | Express |
|---|---|---|
| Entry | `src/main.ts` + `src/setup-app.ts` | `src/server.js` + `src/app.js` |
| Response contract | `common/contract/envelope.ts` + `interceptors/` + `filters/` | `common/contract/response.js` + `middlewares/error-handler.js` |
| Request id | `common/middlewares/` | `common/middlewares/request-id.js` |
| Validation (Zod) | `common/pipes/zod-validation.pipe.ts` | `common/middlewares/validate.js` |
| Pagination | `common/pagination/` | `common/pagination/` |
| Env validation | `common/config/env.ts` | `common/config/env.js` |
| Constants | `constants/index.ts` | `constants/index.js` |
| Observability | `observability/` (`ObservabilityModule.register`) | `observability/` (`createObservabilityRouter`) |
| Feature | `modules/<feature>/` | `modules/<feature>/` |
| Persistence (Prisma) | `prisma/` + `src/prisma/` | `prisma/` + `src/database/prisma.js` |
| Persistence (Sequelize) | root `config/`, `models/`, `migrations/`, `seeders/` + `src/database/` | root `config/`, `models/`, `migrations/`, `seeders/` + `src/database/` |
| Persistence (Mongoose) | `src/schemas/` + `src/database/` + `src/seeders/` | `src/schemas/` + `src/models/` + `src/database/` + `src/seeders/` |
| Unit / integration tests | `*.spec.ts` + `test/` | `tests/` |

## 7. `common/` vs `helpers/` vs `constants/`
| | `common/` | `helpers/` | `constants/` |
|---|---|---|---|
| Holds | API contract plumbing: envelope, filters, interceptors, middleware, pipes, auth, config | Small pure functions: format, slug, mask | Static enumerations, error codes, roles, route paths, defaults |
| May import the framework | yes | no | no |
| May touch I/O or the request | yes | never | never |
| Business rules | no | no (they live in `modules/` or `features/`) | no |

Frontend: `services/` owns HTTP & response unwrapping (`services/api`); `lib/` owns non-HTTP library plumbing (`query-client`, `error-messages`); `helpers/` owns pure functions; `constants/` owns static maps and labels.

## 8. Express uses functions, Nest uses classes
Both keep the controller / service split. Express modules export plain functions (`listProducts`, `createProduct`): classes in Express need `this` binding when passed to a route and add nothing. Nest uses classes because its DI is built on them.

## 9. ORM persistence layouts
Every backend selects exactly one persistence adapter below; the generator merges it directly into the backend tree:

### Prisma (PostgreSQL / Neon)
- Root `api/`: `prisma/{schema.prisma, migrations/, seed.ts}`
- Inside `src/`: `prisma/{prisma.module.ts, prisma.service.ts}` (NestJS) or `database/prisma.js` (Express)

### Sequelize (sequelize-cli init at root)
- Root `api/`: `.sequelizerc`, `config/config.cjs`, `models/index.cjs`, `migrations/`, `seeders/`
- Inside `src/`: `database/database.module.ts` (NestJS) or `database/sequelize.js` (Express)

### Mongoose (MongoDB with schemas/)
- Inside `src/`: `database/database.module.ts` (NestJS) or `database/mongo.js` (Express), `schemas/<feature>.schema.js`, `models/<feature>.model.js` (Express), `seeders/`
