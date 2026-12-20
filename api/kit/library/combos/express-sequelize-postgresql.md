---
id: express-sequelize-postgresql
name: Express + Sequelize + PostgreSQL
category: combo
status: partial
verified_on: 2026-12-19
members: [express, sequelize, postgresql]
---

# Express + Sequelize + PostgreSQL

Only what is true of the **combination**. Everything else is in the member files.

## Wiring
- Scaffold with `npx sequelize-cli init` directly at the backend root (`config/`, `models/`, `migrations/`, `seeders/`). Keep `src/` in ESM (`"type": "module"`) and use `.cjs` for `config/config.cjs`, `models/index.cjs`, migrations, and seeders.
- Point `.sequelizerc` at `config/config.cjs`, `models/`, `migrations/`, and `seeders/`.
- `config/config.cjs` reads `DIRECT_URL || DATABASE_URL` and enables `dialectOptions.ssl: { require: true, rejectUnauthorized: false }` for Neon PostgreSQL 17 / non-local hosts.
- `scripts/db-create.mjs` runs `sequelize-cli db:create` locally and auto-skips on `*.neon.tech` or `SKIP_DB_CREATE=true`.
- Observability probe: `checkDatabase: async () => { await sequelize.authenticate(); }` [T for the router; the Sequelize call itself was not run].
- Shared-database scoping goes in `src/common/scope`.

## Open points (verify on the first app)
| Point | Mark |
|---|---|
| ESM `src/` importing root `models/index.cjs` with `.cjs` migrations/seeders | [?] |
| `db:create` auto-skip on Neon PG 17 before `db:migrate` in `db:setup` | [?] not run |
| Project compose configuration starts `postgres:17-alpine` and the API | [?] not run |

## Prompt fragment
> Express (ESM) with Sequelize 6 (`npx sequelize-cli init` at backend root: `.sequelizerc`, `config/config.cjs`, `models/index.cjs`, `migrations/*.cjs`, `seeders/*.cjs`) and PostgreSQL 17 / Neon (`DATABASE_URL` pooled + `DIRECT_URL` direct). Probe the database with `sequelize.authenticate()`. Include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset`.
