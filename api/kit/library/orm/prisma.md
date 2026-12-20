---
id: prisma
name: Prisma ORM
category: orm
status: partial
verified_on: 2026-12-19
versions:
  npm_latest: "@prisma/client 7.10.1; `prisma` CLI `latest` tag = 8.0.0-rc.34 (release candidate)"
  recommended: "7.x: pin `prisma@7` and `@prisma/client@7`"
  kit_tested: "none against a live database; reference probe uses `prisma.$queryRaw`"
node: "client 7: ^20.19 || ^22.12 || >=24; CLI 8 rc: ^22.18 || ^24.11 || >=26"
requires: []
conflicts_with: []
---
# Prisma ORM

## 1. What it is, in one line
Schema-first ORM with migrations and a generated client, supporting both NestJS and Express backends with Neon PostgreSQL 17.

## 2. Choose it when / do not choose it when
Choose for schema-first TypeScript or ESM apps (NestJS or Express). Choose Sequelize when using `sequelize-cli init` migrations.

## 3. Versions and requirements
| Item | Value | Source |
|---|---|---|
| @prisma/client | 7.10.1 | `npm view` 2026-11-23 |
| `prisma` CLI, tag `latest` | 8.0.0-rc.34, a release candidate: do NOT install `prisma@latest` | `npm view` 2026-11-23 |
| `prisma@prev` / `@7` | 7.10.1 (the line the Prisma 7 quickstart uses) | [V] prisma.io quickstart + `npm view prisma dist-tags` |
| Prisma ORM 8 | Release candidate; scaffolds with `npm create prisma@latest`; Node 22.18+, 24.11+ or 26+ | [V] prisma.io docs |

## 4. Scaffold (official CLI first)
Per database (the generator keeps only the line of the chosen database):
- PostgreSQL: `npm install prisma@7 @types/pg --save-dev`, `npm install @prisma/client@7 @prisma/adapter-pg pg dotenv`, `npx prisma init --datasource-provider postgresql --output ../generated/prisma` [V]
- MySQL: `npm install prisma@7 @types/node --save-dev`, `npm install @prisma/client@7 @prisma/adapter-mariadb dotenv`, `npx prisma init --datasource-provider mysql --output ../generated/prisma` [V]
- MongoDB: not supported by Prisma 7 (prisma.io: use Prisma 6.19); choose Mongoose [V]

Init creates `prisma/schema.prisma`, `.env` and `prisma.config.ts` / `prisma7.config.ts` [V].

## 5. Install
See Scaffold. A driver adapter is required: the client is constructed with it.
- PostgreSQL: `@prisma/adapter-pg` [V]
- MySQL: `@prisma/adapter-mariadb` (MySQL and MariaDB) [V]

## 6. Folder structure
`docs/ARCHITECTURE.md`: root `prisma/{schema.prisma, migrations/, seed.(ts|js)}`, `scripts/db-create.mjs`, and client wrapper in `src/prisma/` (NestJS) or `src/database/prisma.(ts|js)` (Express).

## 7. package.json scripts
Configure mandatory backend scripts: `db:create` (`node scripts/db-create.mjs`, creates local DB and auto-skips on `*.neon.tech`), `db:generate` (`prisma generate`), `db:migrate` (`prisma migrate dev`), `db:migrate:deploy` (`prisma migrate deploy` using `DIRECT_URL`), `db:seed` (`prisma db seed`), `db:setup` (`npm run db:create && npm run db:migrate && npm run db:seed`), `db:reset` (`prisma migrate reset --force`), and `db:studio` (`prisma studio`) [?].

## 8. Config files
Generator: `provider = "prisma-client"`, `output = "../generated/prisma"` (ESM-first) [V]. Configure `DATABASE_URL` (Neon `-pooler` at runtime) and `DIRECT_URL` (Neon direct unpooled host for `prisma migrate`, because Prisma uses advisory locks during migrations) [V].
- PostgreSQL: `const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })` from `@prisma/adapter-pg`, then `new PrismaClient({ adapter })` [V]
- MySQL: `new PrismaMariaDb({ host, user, password, database, ... })` from `@prisma/adapter-mariadb`, then `new PrismaClient({ adapter })` [V]. Keeping only `DATABASE_URL` (FR-016) means parsing it yourself [?]

## 9. Rules (MUST / MUST NOT)
- MUST pin the Prisma major (`prisma@7`, `@prisma/client@7`); MUST NOT install `prisma@latest` while it points to a release candidate.
- MUST construct `PrismaClient` with the driver adapter of the chosen database.
- PostgreSQL: MUST use `@prisma/adapter-pg`, runtime `DATABASE_URL` (pooled on Neon), and migration `DIRECT_URL` (unpooled on Neon).
- MySQL: MUST use `@prisma/adapter-mariadb`.
- MUST include `db:create`, `db:migrate`, `db:migrate:deploy`, `db:seed`, `db:setup`, and `db:reset` scripts in `package.json`.
- MUST change the schema only through `prisma migrate dev`; commit `prisma/migrations/`.
- MUST map snake_case columns with `@map` / `@@map`; JSON stays camelCase.
- MUST probe the database for observability with a `SELECT 1` query through the adapter-backed client.

## 10. Known pitfalls
- The generated client lives outside `node_modules` (`generated/prisma`); add it to `.gitignore` and generate in `postinstall` or CI [?].
- Running `prisma migrate deploy` against a Neon `-pooler` URL can hang on advisory locks: always point Prisma CLI migrations to `DIRECT_URL`.
- Prisma 7 quickstart sets `"type": "module"`; a CommonJS Nest scaffold (`--type cjs`) may need adjustment [?].

## 11. Prompt fragment
> Use Prisma ORM 7 (`prisma@7`, `@prisma/client@7`); do not upgrade to Prisma 8 (release candidate). Keep `prisma/` at the backend root with `scripts/db-create.mjs` (auto-skip Neon). Use `DATABASE_URL` (pooled) for runtime and `DIRECT_URL` (unpooled) for migrations. Construct `PrismaClient` with the driver adapter and include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset` scripts.
> - PostgreSQL: adapter `@prisma/adapter-pg` with `pg`.
> - MySQL: adapter `@prisma/adapter-mariadb`.

## 12. Verification
| Claim | Mark | Evidence |
|---|---|---|
| Packages, init command, config file name, generator block, adapter, migrate/generate/studio | [V] | prisma.io PostgreSQL quickstart |
| `latest` tag of `prisma` is an RC | [V] | `npm view prisma dist-tags` |
| MySQL packages, init, adapter | [V] | prisma.io MySQL quickstart |
| No MongoDB in Prisma 7 | [V] | prisma.io MongoDB page |
| MySQL with only `DATABASE_URL` | [?] | quickstart uses separate variables |
| Seed configuration in Prisma 7 | [?] | not on the fetched page |
| Project lifecycle scripts against Prisma 7 | [?] | not run |
| Prisma 8 scaffold | [V] | prisma.io docs page (RC) |

## 13. Sources
- https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql
- https://www.prisma.io/docs/v7/prisma-orm/quickstart/mysql
- https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/mongodb
- https://www.prisma.io/docs/getting-started/setup-prisma/start-from-scratch-typescript-postgres
- `npm view prisma dist-tags`
