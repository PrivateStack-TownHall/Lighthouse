---
id: nestjs-sequelize-postgresql
name: NestJS + Sequelize + PostgreSQL
category: combo
status: partial
verified_on: 2026-12-19
members: [nestjs, sequelize, postgresql, typescript]
---

# NestJS + Sequelize + PostgreSQL

Only what is true of the **combination**. Everything else is in the member files.

## Wiring
- Scaffold with `npx sequelize-cli init` directly at the backend root (`config/config.cjs`, `models/index.cjs`, `migrations/*.cjs`, `seeders/*.cjs`, `.sequelizerc`) and wrap the Sequelize instance inside `src/database/database.module.ts`.
- `config/config.cjs` reads `DIRECT_URL || DATABASE_URL` and enables Neon SSL (`dialectOptions.ssl: { require: true, rejectUnauthorized: false }`) for non-local hosts.
- `scripts/db-create.mjs` runs `sequelize-cli db:create` locally and auto-skips on `*.neon.tech` or `SKIP_DB_CREATE=true`.
- Observability probe calls `sequelize.authenticate()`.
- Map `SequelizeUniqueConstraintError` (409 `CONFLICT`) and `SequelizeValidationError` (400 `VALIDATION_ERROR`) in `HttpExceptionFilter`.

## Open points (verify on the first app)
| Point | Mark |
|---|---|
| NestJS DI wrapper (`src/database/database.module.ts`) with root `sequelize-cli init` | [?] |
| `db:create` auto-skip on Neon PG 17 before `db:migrate` | [?] not run |

## Prompt fragment
> NestJS (TypeScript) with Sequelize 6 (`npx sequelize-cli init` at backend root: `.sequelizerc`, `config/config.cjs`, `models/index.cjs`, `migrations/*.cjs`, `seeders/*.cjs`), `src/database/database.module.ts`, and PostgreSQL 17 / Neon (`DATABASE_URL` pooled + `DIRECT_URL` direct). Probe with `sequelize.authenticate()`. Include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset`.
