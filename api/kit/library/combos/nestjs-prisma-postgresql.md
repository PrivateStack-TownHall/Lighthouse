---
id: nestjs-prisma-postgresql
name: NestJS + Prisma + PostgreSQL
category: combo
status: partial
verified_on: 2026-12-19
members: [nestjs, prisma, postgresql, typescript]
---

# NestJS + Prisma + PostgreSQL

## Wiring
- `PrismaService` in `src/prisma/` extends or wraps a `PrismaClient` built with the `@prisma/adapter-pg` adapter (Prisma 7) [recorded in the Prisma guidance].
- Use `DATABASE_URL` (pooled `-pooler` on Neon PG 17) for runtime queries and `DIRECT_URL` (unpooled direct host on Neon PG 17) for `prisma migrate deploy` / `prisma migrate dev`.
- `scripts/db-create.mjs` creates the local PostgreSQL 17 database if missing and auto-skips cleanly on `*.neon.tech` or `SKIP_DB_CREATE=true`.
- Observability probe: `useFactory: (prisma) => ({ ping: async () => { await prisma.$queryRaw\`SELECT 1\`; } })` [probe shape T; the Prisma call was not run].
- Map Prisma errors (`P2002` -> 409 `CONFLICT`, `P2025` -> 404 `NOT_FOUND`, `P2003` -> 409 `CONFLICT`) in `HttpExceptionFilter`.

## Open points (verify on the first app)
| Point | Mark |
|---|---|
| Lifecycle scripts (`prisma generate` in `dev`/`build`/`typecheck`/`postinstall`) on Prisma 7 | [?] |
| Seed entry point with Prisma 7 | [?] |
| Prisma 7 ESM-first alignment with Nest scaffold | [?] |
| Generated client output (`generated/prisma`) and `.gitignore` | [?] |

## Prompt fragment
> NestJS with Prisma 7 (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-pg`, `pg`) and PostgreSQL 17 / Neon (`DATABASE_URL` pooled + `DIRECT_URL` direct). Keep `prisma/` at root and `src/prisma/`. Build `PrismaClient` with the adapter, probe with `SELECT 1`, and include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset`.
