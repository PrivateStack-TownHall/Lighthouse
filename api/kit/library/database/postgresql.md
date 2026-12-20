---
id: postgresql
name: PostgreSQL
category: database
status: partial
verified_on: 2026-12-19
versions:
  npm_latest: "n/a (server, not an npm package)"
  recommended: "PostgreSQL 17 (postgres:17-alpine locally; Neon PostgreSQL 17 in cloud)"
  kit_tested: "none"
node: "n/a"
requires: []
conflicts_with: []
---
# PostgreSQL

## 1. What it is, in one line
Relational database standardized on PostgreSQL 17 locally (`postgres:17-alpine`) and Neon PostgreSQL 17 in cloud deployments. Host port `2CNN` maps to container port 5432.

## 2. Choose it when / do not choose it when
Default database for every relational app. For cloud hosting, provision a Neon PostgreSQL 17 project and supply both pooled (`DATABASE_URL`) and direct (`DIRECT_URL`) connection strings.

## 3. Versions and requirements
| Item | Value | Source |
|---|---|---|
| Server version | PostgreSQL 17 (`postgres:17-alpine` in `docker-compose.yml`; Neon PG 17 in cloud) | [?] verify compose on first run |
| Host port | `2CNN` (`docs/PORTS.md`) | port convention |
| URL form | `postgresql://user:password@host:port/db` (`?sslmode=require` on Neon) | [V] Prisma 7 quickstart |

## 4. Scaffold (official CLI first)
Create a `db` service in `docker-compose.yml` using `postgres:17-alpine`, a persistent volume, environment-supplied credentials and a `pg_isready` healthcheck. Map host port `2CNN` to container port 5432 for local development only.

## 5. Install
`pg` driver for Sequelize (`pg` + `pg-hstore`) and for the Prisma PostgreSQL adapter (`@prisma/adapter-pg` + `pg`).

## 6. Folder structure
No application folders. Set the database name explicitly in `.env` and use `scripts/db-create.mjs` for `db:create`.

## 7. package.json scripts
`db:create`, `db:migrate`, `db:seed`, `db:reset`, `db:setup` must invoke real commands for the selected ORM. `db:create` auto-skips when `DATABASE_URL` points to `*.neon.tech` or `SKIP_DB_CREATE=true`.

## 8. Config files
Local: `DATABASE_URL=postgresql://postgres:postgres@localhost:2CNN/app_db` and `DIRECT_URL=postgresql://postgres:postgres@localhost:2CNN/app_db`.
Neon PG 17: `DATABASE_URL` uses the `-pooler` host with `?sslmode=require` for runtime queries; `DIRECT_URL` uses the direct (non-pooler) host with `?sslmode=require` for CLI migrations (`prisma migrate` / `sequelize-cli`). Compose healthcheck uses `pg_isready`.

## 9. Rules (MUST / MUST NOT)
- MUST pin `postgres:17-alpine` in local `docker-compose.yml` and target PostgreSQL 17 on Neon.
- MUST configure both `DATABASE_URL` (pooled runtime) and `DIRECT_URL` (unpooled migrations) with `sslmode=require` on Neon.
- MUST make `db:create` auto-skip cleanly when connecting to `*.neon.tech` or when `SKIP_DB_CREATE=true`.
- MUST use UUID primary keys, `created_at` / `updated_at`, UTC timestamps (`docs/CONVENTIONS.md`).
- MUST store money as integer rupiah.
- MUST NOT publish the local database port outside local development.

## 10. Known pitfalls
- PostgreSQL 16 Docker volumes are not binary-compatible with PostgreSQL 17: create a fresh volume (or `pg_dump` and restore) when upgrading from 16 to 17.
- Neon serverless compute suspends after idle periods: set generous client connect timeouts for cold starts.
- Two apps on one host must use different `2CNN` ports.
- `DATABASE_URL` in `.env` uses the host port; inside compose the API reaches the database by service name on 5432 [?].

## 11. Prompt fragment
> Database is PostgreSQL 17 (`postgres:17-alpine` locally, Neon PostgreSQL 17 in cloud). Host port 2CNN maps to 5432 in local compose. Configure both `DATABASE_URL` (pooled `-pooler`, `?sslmode=require` on Neon) and `DIRECT_URL` (unpooled for migrations), with `db:create` auto-skipping Neon. UUID primary keys, snake_case columns, `created_at` / `updated_at` in UTC, money as integer rupiah.

## 12. Verification
| Claim | Mark | Evidence |
|---|---|---|
| URL form | [V] | Prisma 7 quickstart |
| `postgres:17-alpine` compose template runs | [?] | not run |

## 13. Sources
- https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql
- Neon PostgreSQL documentation
