---
id: nestjs-mongoose-mongodb
name: NestJS + Mongoose + MongoDB
category: combo
status: draft
verified_on: 2026-12-19
members: [nestjs, mongoose, mongodb, typescript]
---

# NestJS + Mongoose + MongoDB

Only what is true of the **combination**. Everything else is in the member files.

## Wiring
- Register `MongooseModule.forRootAsync` (using `env.DATABASE_URL`) inside `src/database/database.module.ts`.
- Define Mongoose schemas inside `src/schemas/<feature>.schema.ts` and register them per feature module via `MongooseModule.forFeature(...)`; keep idempotent seeds in `src/seeders/`.
- Observability probe runs `connection.db.admin().ping()`.
- Map Mongo duplicate key error (`code === 11000` -> 409 `CONFLICT`) and `CastError` (400 `BAD_REQUEST`) inside `HttpExceptionFilter`.
- Provide uniform `db:create` (connection + `syncIndexes()`), `db:migrate`, `db:seed`, `db:setup`, and `db:reset` scripts under `scripts/`.

## Open points (verify on the first app)
| Point | Mark |
|---|---|
| `@nestjs/mongoose` integration with `src/schemas/` and Mongoose 9 | [?] |
| Observability ping probe against MongoDB container | [?] |

## Prompt fragment
> NestJS (TypeScript) with Mongoose 9 (`@nestjs/mongoose`) and MongoDB. Keep schemas in `src/schemas/<feature>.schema.ts`, database module in `src/database/database.module.ts`, and seeds in `src/seeders/`. Validate requests with ZodValidationPipe, map Mongo errors in `HttpExceptionFilter`, and include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset`.
