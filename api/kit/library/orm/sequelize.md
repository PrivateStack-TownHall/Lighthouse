---
id: sequelize
name: Sequelize
category: orm
status: partial
verified_on: 2026-12-19
versions:
  npm_latest: "sequelize 6.37.8, sequelize-cli 6.6.5"
  recommended: "6.x"
  kit_tested: "none (no Sequelize runtime code in the generator)"
node: ">=10"
requires: []
conflicts_with: []
---
# Sequelize

## 1. What it is, in one line
Promise-based SQL ORM with `sequelize-cli init` root layout (`config/`, `models/`, `migrations/`, `seeders/`).

## 2. Choose it when / do not choose it when
Choose when your existing apps already use Sequelize or when you want classic CLI migrations. Choose Prisma for schema-first TypeScript apps.

## 3. Versions and requirements
| Item | Value | Source |
|---|---|---|
| sequelize | 6.37.8 | `npm view` 2026-11-23 |
| sequelize-cli | 6.6.5 | `npm view` 2026-11-23 |
| pg | 8.23.1 | `npm view` 2026-11-23 |
| pg-hstore | 2.3.4 | `npm view` 2026-11-23 |

## 4. Scaffold (official CLI first)
```bash
npx sequelize-cli init
```
Run inside the backend root folder to create `config/`, `models/`, `migrations/`, and `seeders/` at the root. Replace the generated static `config/config.json` with `config/config.cjs` so it reads `DIRECT_URL` / `DATABASE_URL` and SSL options for Neon PostgreSQL 17 [?].

## 5. Install
`npm i sequelize` and `npm i -D sequelize-cli`, plus the driver of the database:
- PostgreSQL: `npm i pg pg-hstore` [V]
- MySQL: `npm i mysql2` (Sequelize 6 needs mysql2 >= 2.3.3; MySQL ^5.7 or ^8.0) [V]
- MongoDB: not supported by Sequelize (SQL dialects only); choose Mongoose [V]

## 6. Folder structure
Follow `sequelize-cli init` directly at the backend root (`docs/ARCHITECTURE.md`): `.sequelizerc`, `config/config.cjs`, `models/index.cjs`, `migrations/*.cjs`, `seeders/*.cjs`, plus `src/database/` for the application connection wrapper. Keep `src/` in ESM and Sequelize CLI files as `.cjs`.

## 7. package.json scripts
Configure mandatory scripts in the backend package: `db:create` (`node scripts/db-create.mjs`, wraps `sequelize-cli db:create` and auto-skips on `*.neon.tech`), `db:migrate` (`sequelize-cli db:migrate`), `db:migrate:undo` (`sequelize-cli db:migrate:undo`), `db:seed` (`sequelize-cli db:seed:all`), `db:seed:undo` (`sequelize-cli db:seed:undo:all`), `db:setup` (`npm run db:create && npm run db:migrate && npm run db:seed`), and `db:reset` (`sequelize-cli db:migrate:undo:all && npm run db:migrate && npm run db:seed`).

## 8. Config files
`.sequelizerc` points `config` to `config/config.cjs`, `models-path` to `models`, `migrations-path` to `migrations`, and `seeders-path` to `seeders` [V]. `config/config.cjs` reads `DIRECT_URL || DATABASE_URL` and enables `dialectOptions.ssl` (`require: true, rejectUnauthorized: false`) automatically for Neon or non-local hosts. Migrations are tracked in `SequelizeMeta`; seeds are not tracked (`seederStorage: none`) [V].

## 9. Rules (MUST / MUST NOT)
- MUST scaffold with `npx sequelize-cli init` at the backend root (`config/`, `models/`, `migrations/`, `seeders/`).
- MUST keep `src/` in ESM and use `.cjs` for `config/config.cjs`, `models/index.cjs`, migrations, and seeders so `sequelize-cli` runs cleanly under `"type": "module"`.
- MUST create schema changes only through migrations (`up` and `down`) and use `DIRECT_URL` for CLI migrations against Neon.
- MUST keep column names snake_case and map to camelCase in the model.
- MUST include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset` scripts in `package.json`.
- MUST put every `where` for shared-database scoping in `common/scope`.
- MUST NOT use `sync({ force: true })` outside tests.

## 10. Known pitfalls
- ESM project (`"type": "module"`): `sequelize-cli` uses CommonJS `require()`, so `config/config.cjs`, migrations, and seeders use `.cjs` [?].
- Seeds are not tracked by default: running `db:seed` twice inserts twice unless the seed is idempotent [V: default is `none`].
- On Neon cloud databases, `db:drop` can fail or drop pooler connections: use `migrate:undo:all && migrate && seed` for `db:reset`.

## 11. Prompt fragment
> Use Sequelize 6 with `npx sequelize-cli init` at the backend root (`config/config.cjs`, `models/index.cjs`, `migrations/*.cjs`, `seeders/*.cjs`, `.sequelizerc`). Keep `src/` in ESM and CLI files as `.cjs`. Configure `config/config.cjs` with `DIRECT_URL || DATABASE_URL` and Neon SSL support. Every schema change is a migration with `up` and `down`. Column names are snake_case. Include `db:create` (auto-skip Neon), `db:migrate`, `db:seed`, `db:setup`, and `db:reset` scripts.

## 12. Verification
| Claim | Mark | Evidence |
|---|---|---|
| `.sequelizerc`, config lookup, storage options | [V] | sequelize/cli docs README |
| `init`, `db:create`, `db:migrate`, `db:seed:all`, `model:generate` | [?] | not on the fetched page |
| `.cjs` for ESM with root `sequelize-cli init` | [?] | verify on first ESM run |
| Versions | [V] | `npm view` 2026-11-23 |
| MySQL needs mysql2 >= 2.3.3, MySQL ^5.7 / ^8.0; dialect list without MongoDB | [V] | sequelize.org/releases, sequelize.org/docs/v6/getting-started |

## 13. Sources
- https://raw.githubusercontent.com/sequelize/cli/HEAD/docs/README.md
- `npm view sequelize sequelize-cli pg`
- https://sequelize.org/releases/
- https://sequelize.org/docs/v6/getting-started/
