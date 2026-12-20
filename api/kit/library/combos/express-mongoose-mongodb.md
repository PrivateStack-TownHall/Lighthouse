---
id: express-mongoose-mongodb
name: Express + Mongoose + MongoDB
category: combo
status: draft
verified_on: 2026-12-19
members: [express, mongoose, mongodb]
---

# Express + Mongoose + MongoDB

Only what is true of the **combination**. Everything else is in the member files.

## Wiring
- Connect once at boot in `src/database/mongo.(js|ts)` using `mongoose.connect(env.DATABASE_URL)`.
- Define Mongoose schemas inside `src/schemas/<feature>.schema.(js|ts)`, compiled models in `src/models/<feature>.model.(js|ts)`, and idempotent seeds in `src/seeders/`.
- Observability probe: `checkDatabase: async () => { await mongoose.connection.db.admin().ping(); }`.
- Map Mongo duplicate key error (`code === 11000` -> 409 `CONFLICT`) and `CastError` (400 `BAD_REQUEST`) in `src/common/middlewares/error-handler`.
- Provide uniform `db:create` (connection + `syncIndexes()`), `db:migrate`, `db:seed`, `db:setup`, and `db:reset` scripts under `scripts/`.

## Open points (verify on the first app)
| Point | Mark |
|---|---|
| `src/schemas/` + `src/models/` + `scripts/db-*.mjs` workflow on Mongoose 9 | [?] |
| Observability ping probe against MongoDB container | [?] |

## Prompt fragment
> Express (ESM) with Mongoose 9 and MongoDB. Keep schemas in `src/schemas/<feature>.schema`, models in `src/models/<feature>.model`, seeds in `src/seeders/`, and boot connection in `src/database/mongo`. Validate requests with Zod, map Mongo duplicate/cast errors centrally, and include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset`.
