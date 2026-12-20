---
id: express
name: Express
category: backend
status: partial
verified_on: 2026-12-19
versions:
  npm_latest: "5.3.0 (4.x line: 4.22.3)"
  recommended: "5.x"
  kit_tested: "5.3.0 (20 tests); earlier reference ran on 4.21"
node: ">=18"
requires: []
conflicts_with: []
---
# Express

## 1. What it is, in one line
Minimal Node HTTP framework (ESM) implementing the same response contract, folder architecture, constants, and observability as NestJS.

## 2. Choose it when / do not choose it when
Choose for small and medium APIs. Choose NestJS for large APIs with many modules and several contributors.

## 3. Versions and requirements
| Item | Value | Source |
|---|---|---|
| express | 5.3.0 (`latest`), 4.22.3 (`latest-4`) | `npm view` 2026-11-23 |
| Node | >=18 | [V] npm engines |
| Express 5.3.0 + Zod 4.6.7 contract suite | 20 / 20 tests pass | [T] 2026-11-23 |

## 4. Scaffold (official CLI first)
There is no official Express scaffold that matches this layout. Run `npm init -y` in the backend folder, set `"type": "module"`, install the selected packages, and implement the documented structure and shared middleware. (`express-generator` exists but creates a legacy layout [?].)

## 5. Install
`npm i express cors zod` and `npm i -D eslint`. Auth: `jsonwebtoken`, `bcryptjs`. Database: follow the selected ORM section in `docs/STACK.md`.

## 6. Folder structure
`docs/ARCHITECTURE.md`: `scripts/db-create.mjs`, `src/common/*`, `src/constants/`, `src/database/`, `src/observability/`, `src/helpers/`, `src/modules/<feature>/{routes,controller,service,schema}`, `src/types/` (TypeScript only), `tests/`, plus the selected ORM persistence layout.

## 7. package.json scripts
Define `dev`, `start`, `build`, `typecheck`, `lint`, `test` (`node --test`), plus mandatory database scripts `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset` for the selected ORM.

## 8. Config files
Commit `.env.example` (with Neon PG 17 `DATABASE_URL` + `DIRECT_URL` or Mongo `DATABASE_URL`, plus AI provider placeholders). Support `.env`, `.env.development`, `.env.local`, `.env.test`, `.env.staging`, and `.env.production` (all gitignored). Validate at boot with Zod in `src/common/config/env.js`.

## 9. Rules (MUST / MUST NOT)
- MUST be ES modules (`"type": "module"` in `package.json`); when using Sequelize, keep CLI files (`config/config.cjs`, `models/index.cjs`, `migrations/*.cjs`, `seeders/*.cjs`) as `.cjs`.
- MUST register `requestId` first and `errorHandler` last.
- MUST answer with `sendSuccess` / `sendCreated` / `sendPaginated` / `sendError`; MUST NOT call `res.json` directly or monkey-patch `res.json`.
- MUST validate every body, query and params with `validate(schema, where)`; read `req.valid`.
- MUST keep shared static constants in `src/constants/`.
- MUST use functions (not classes) for controller and service; the split stays.
- MUST pass `access` to `createObservabilityRouter`.

## 10. Known pitfalls
- Controllers return nothing but `send*` calls; services return raw data and throw `AppError`.
- Do not export `{ data }` from a service: the contract wraps it once.

## 11. Prompt fragment
> Use Express (ESM). Follow `docs/ARCHITECTURE.md`: `src/common`, `src/constants`, `src/database`, `src/observability`, `src/helpers`, `src/modules/<feature>` (routes, controller, service, Zod schema), `tests/`, and the selected ORM persistence layout. Respond only through `common/contract/response`. Validate with `validate(schema, "body"|"query"|"params")`. Include `db:create`, `db:migrate`, `db:seed`, `db:setup`, and `db:reset` scripts. Node >= 18.

## 12. Verification
| Claim | Mark | Evidence |
|---|---|---|
| Contract, validation, pagination, errors, observability, access rules | [T] | `express/tests`, 20 pass on 5.3.0 / Zod 4.6.7 |
| Versions and Node | [V] | `npm view` 2026-11-23 |
| express-generator layout | [?] | from experience |

## 13. Sources
- `npm view express`
- Express contract test suite
