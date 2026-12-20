---
id: express-prisma-postgresql
name: Express + Prisma + PostgreSQL
category: combo
status: partial
verified_on: 2026-12-19
members: [express, prisma, postgresql]
---

# Express + Prisma + PostgreSQL

Only what is true of the **combination**. Everything else is in the member files.

## Wiring
- Keep `prisma/{schema.prisma, migrations/, seed.(js|ts)}` at the backend root and export a singleton `PrismaClient` built with `@prisma/adapter-pg` from `src/database/prisma.(js|ts)`.
- Use `DATABASE_URL` (pooled `-pooler` on Neon PG 17) at runtime and `DIRECT_URL` (unpooled direct host on Neon PG 17) for `prisma migrate deploy` / `prisma migrate dev`.
- `scripts/db-create.mjs` creates the local PostgreSQL 17 database if missing and auto-skips cleanly on `*.neon.tech` or `SKIP_DB_CREATE=true`.
- Observability probe: `checkDatabase: async () => { await prisma.$queryRaw\`SELECT 1\`; }` [probe shape T; live Prisma call not run].
- Map Prisma errors (`P2002` -> 409 `CONFLICT`, `P2025` -> 404 `NOT_FOUND`, `P2003` -> 409 `CONFLICT`) inside `src/common/middlewares/error-handler`.

## Open points (verify on the first app)
| Point | Mark |
|---|---|
| `prisma generate` + `db:seed` in ESM Express (`js` vs `ts`) | [?] |
| `db:create` auto-skip on Neon PG 17 before `db:migrate` in `db:setup` | [?] not run |

## Prompt fragment
> Express (ESM) with Prisma 7 (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-pg`, `pg`) and PostgreSQL 17 / Neon (`DATABASE_URL` pooled + `DIRECT_URL` direct). Keep `prisma/` at the backend root and export the client from `src/database/prisma`. Map Prisma errors centrally and probe with `SELECT 1`. Include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset`.
