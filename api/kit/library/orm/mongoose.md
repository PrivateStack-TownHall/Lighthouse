---
id: mongoose
name: Mongoose
category: orm
status: draft
verified_on: 2026-12-19
versions:
  npm_latest: "9.12.3 (depends on mongodb ~7.8)"
  recommended: "9.x"
  kit_tested: "none"
node: ">=20.19.0"
requires: ["mongodb"]
conflicts_with: []
---
# Mongoose

## 1. What it is, in one line
Object data modelling for MongoDB with dedicated `src/schemas/` definitions, models, validation, and queries.

## 2. Choose it when / do not choose it when
Choose with MongoDB (the only MongoDB option in this library). Do not choose it for SQL databases.

## 3. Versions and requirements
| Item | Value | Source |
|---|---|---|
| mongoose | 9.12.3 | [V] `npm view mongoose` 2026-11-23 |
| Node | >= 20.19.0 | [V] npm engines |
| Docs version | 9.12.3 | [V] mongoosejs.com/docs |

## 4. Scaffold (official CLI first)
No scaffold: `npm install mongoose` [V] (add `@nestjs/mongoose` when paired with NestJS [?]).

## 5. Install
`npm install mongoose` [V].

## 6. Folder structure
`docs/ARCHITECTURE.md`: dedicated `src/schemas/<feature>.schema.(js|ts)` folder for Mongoose schema definitions, `src/models/<feature>.model.(js|ts)` for compiled models (Express), `src/database/` for the boot connection wrapper, and `src/seeders/` for idempotent seed scripts.

## 7. package.json scripts
Include the same uniform database script contract in `package.json`: `db:create` (`node scripts/db-create.mjs`, verifies connection and calls `syncIndexes()`), `db:migrate` (`node scripts/db-migrate.mjs`, idempotent index/data migrations), `db:seed` (`node scripts/db-seed.mjs`), `db:setup` (`npm run db:create && npm run db:migrate && npm run db:seed`), and `db:reset` (`node scripts/db-reset.mjs`) [?].

## 8. Config files
Connect once at boot: `await mongoose.connect(process.env.DATABASE_URL)` (MongoDB URI, e.g. `mongodb://127.0.0.1:27017/app_db`) [V].

## 9. Rules (MUST / MUST NOT)
- MUST keep Mongoose schema definitions in `src/schemas/<feature>.schema.(js|ts)`.
- MUST connect once at boot in `src/database/` and reuse the connection.
- MUST include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset` scripts in `package.json`.
- MUST keep request validation in Zod (FR-014); Mongoose schemas guard persistence.
- MUST use UUID strings as `_id` (FR-009) and `timestamps` mapped to `created_at` / `updated_at` [?].
- MUST probe the database for observability with a lightweight ping (`mongoose.connection.db.admin().ping()`) [?].

## 10. Known pitfalls
- Two validation layers (Mongoose schema and Zod) can drift: requests are validated by Zod; `src/schemas/` guards the database.

## 11. Prompt fragment
> Use Mongoose 9 with MongoDB. Keep schema definitions in `src/schemas/<feature>.schema`, connection in `src/database/`, and seeds in `src/seeders/`. Connect once at boot with `mongoose.connect(DATABASE_URL)`. Use UUID strings as `_id` and `created_at` / `updated_at` in UTC. Validate requests with Zod. Include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset` scripts.

## 12. Verification
| Claim | Mark | Evidence |
|---|---|---|
| Install and connect | [V] | mongoosejs.com/docs |
| Version and Node | [V] | `npm view mongoose` |
| `src/schemas/` layout, timestamps mapping, ping probe, Nest package, `db:*` scripts | [?] | not checked |

## 13. Sources
- https://mongoosejs.com/docs/index.html
- `npm view mongoose`
