---
id: core-rules
name: Core Rules (Fixed Rules)
category: core
status: verified
verified_on: 2026-12-19
---

# Core Rules (Fixed Rules)

These are the **Fixed Rules (System)** of Lighthouse: they apply where relevant to the selected project scope and a project rule may not silently override them. Each rule has an ID so a Custom Rule that conflicts can name it. The exported project documents contain the implementation requirements.

| ID | Rule | Source |
|---|---|---|
| FR-001 | Every response uses `{ success, message, data, meta, error:{code,details}, requestId }`; lists put `{ page, limit, total, totalPages, hasNextPage, hasPrevPage }` in `meta.pagination`; DELETE returns HTTP 200 with `data: null` | `docs/CONVENTIONS.md` 1 |
| FR-002 | `message` and `error.code` are always English; `error.code` is UPPER_SNAKE_CASE | 1 |
| FR-003 | `requestId` comes from middleware (or `X-Request-Id`) and is returned in the `X-Request-Id` header | 1 |
| FR-004 | Routes live under `/api` with no version segment; plural kebab-case | 2 |
| FR-005 | Every API ships `/api/health`, `/monitoring`, `/activities`, `/version`, `/public` | 2, `docs/OBSERVABILITY.md` |
| FR-006 | `/monitoring` and `/activities` require `ADMIN`; `/health`, `/version`, `/public` are open (`401` without token, `403` for `MEMBER`) | `docs/OBSERVABILITY.md` |
| FR-007 | Open endpoints return no personal data (no email or phone; names masked) | 2 |
| FR-008 | Query: `?page=&limit=&sort=-createdAt&q=`; `limit` 1-100 | 3 |
| FR-009 | IDs are UUID; `createdAt` / `updatedAt`; times in UTC ISO 8601 | 4 |
| FR-010 | Money is a whole-rupiah integer plus `currency` | 4 |
| FR-011 | JSON is camelCase; DB columns are snake_case | 4 |
| FR-012 | Auth: `/auth/login`, `/auth/refresh`, `/auth/me`; payload `{ sub, role, iat, exp }`; roles `ADMIN`, `MEMBER`; 401 vs 403 | 5 |
| FR-013 | Passwords are hashed with `bcryptjs` | 5 |
| FR-014 | npm only; Zod everywhere; ESLint; scripts `dev`, `build`, `start`, `typecheck`, `lint`, `test`, plus `db:*` scripts on every backend | 6 |
| FR-015 | Ports: set custom ports in Project Information (`project.ports`); when left blank, fall back to API `3CNN`, UI `5CNN`, DB `2CNN` (`docs/PORTS.md`) | `docs/PORTS.md` |
| FR-016 | Env is validated by Zod at boot; commit only `.env.example` (`.env`, `.env.local`, `.env.development`, `.env.test`, `.env.staging`, `.env.production` gitignored); backend includes `DATABASE_URL`, `DIRECT_URL` (PostgreSQL/Neon), `PORT`, `JWT_SECRET`, `CORS_ORIGIN`, `NODE_ENV`, and AI provider placeholders | `templates/env.example` |
| FR-017 | Folder names follow `docs/ARCHITECTURE.md`: backend `common/`, `constants/`, `modules/`, `observability/`, `helpers/`, `types/` (TS), plus ORM layout (`prisma/`, root `sequelize-cli init`, or `src/schemas/` for MongoDB); frontend `services/`, `routes/` (Vite), `hooks/`, `constants/`, `features/`, `components/`, `lib/`, `helpers/`, `styles/`, `tests/`, `types/` (TS) | `docs/ARCHITECTURE.md` |
| FR-018 | Controllers parse and respond; services hold logic and return raw values; not found is a 404, never `{ data: null }` | `docs/ARCHITECTURE.md` 1 |
| FR-019 | Frontend: components use semantic tokens only; HTTP goes through `services/api` (never `lib/` or components); loading, empty and error states use `QueryState`; Next.js has no `server/` folder | `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md` |
| FR-020 | Swagger at `/api/docs`; every endpoint is documented; every feature has tests | `docs/CONVENTIONS.md` 2 |
| FR-021 | Keep `docs/DEFINITION_OF_DONE.md` concise; each application defines its own project-specific acceptance criteria alongside the basic engineering checks (feature lists are optional) | `docs/DEFINITION_OF_DONE.md` |
| FR-022 | Use the official CLI to scaffold (`create vite`, `nest new`, `create-next-app`, `prisma init`, `sequelize-cli init`); never recreate an official structure by hand | product spec |

Not rules (repo choices, deliberately not standardized): Conventional Commits, `.nvmrc`, Prettier, `tsconfig` strictness, CI.
