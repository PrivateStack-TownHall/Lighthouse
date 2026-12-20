---
id: nextjs
name: Next.js (App Router)
category: frontend
status: partial
verified_on: 2026-12-19
versions:
  npm_latest: "16.4.6"
  recommended: "current major"
  kit_tested: "frontend reference files typecheck; no Next.js app was built"
node: ">=20.9.0"
requires: []
conflicts_with: []
---
# Next.js (App Router)

## 1. What it is, in one line
React framework with server rendering and App Router, acting strictly as a frontend that consumes the dedicated backend API through `src/services/`. Port `5CNN`. Folder layout: `docs/ARCHITECTURE.md`.

## 2. Choose it when / do not choose it when
Choose for public, indexed pages or when you need server rendering. Choose Vite for pure dashboards. Do not put backend business logic or a `server/` folder inside Next.js.

## 3. Versions and requirements
| Item | Value | Source |
|---|---|---|
| next / create-next-app | 16.4.6 | `npm view` 2026-11-23 |
| Node | >=20.9.0 | [V] npm engines |

## 4. Scaffold (official CLI first)
```bash
npx create-next-app@latest <name>
```
The command is the official one but its prompts and generated files were not checked against the current docs [?]. Keep whatever the scaffold generates (with `src/` directory enabled).

## 5. Install
`axios` and the packages of the chosen CSS document; `@tanstack/react-query` only if TanStack Query is selected. Implement shared API handling in `src/services/api`, error messages, query states and design tokens in the project as specified in the project guide.

## 6. Folder structure
`docs/ARCHITECTURE.md`: `tests/`, `src/app/` (routing layer only, no `src/server/` folder), `src/features/`, `src/components/`, `src/services/` (`api` + `<feature>.service`), `src/hooks/`, `src/constants/`, `src/lib/`, `src/helpers/`, `src/styles/`, and `src/types/` (TypeScript only).

## 7. package.json scripts
Configure `dev` as `next dev -p 5CNN`, preserve the scaffold build/start scripts and add real typecheck, lint and test commands.

## 8. Config files
`.env.example` with `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_ENV=development`, `NEXT_PUBLIC_API_URL=http://localhost:3CNN/api`, and `NEXT_PUBLIC_AI_ENABLED=false`. Support `.env.development`, `.env.local`, `.env.test`, `.env.staging`, and `.env.production` (all gitignored; commit only `.env.example`). `src/app/globals.css` imports `../styles/tokens.css`.

## 9. Rules (MUST / MUST NOT)
- MUST scaffold with `create-next-app` using the `src/` directory and App Router.
- MUST NOT create a `src/server/` folder, ORM clients, or backend API handlers inside Next.js; all server logic is owned by the dedicated backend API and called via `src/services/`.
- MUST call the API only through `src/services/api.ts` and `src/services/<feature>.service.ts`; MUST NOT place axios inside `lib/` or components.
- MUST keep global reusable hooks in `src/hooks/`, static constants in `src/constants/`, design tokens in `src/styles/tokens.css`, and tests in `tests/`.
- MUST read the API URL from `NEXT_PUBLIC_API_URL` and MUST NOT expose AI API keys or database secrets in `NEXT_PUBLIC_*` variables.
- MUST render a component with callbacks (e.g. `QueryState` with `onRetry`) from a Client Component.
- Pages and routes compose; `features/` owns domain UI and `services/` owns HTTP data access.

## 10. Known pitfalls
- Only `NEXT_PUBLIC_` variables reach the browser; keep secrets and AI provider keys strictly on the backend.
- Server and client code run in different places: keep tokens out of server logs.

## 11. Prompt fragment
> Scaffold with `npx create-next-app@latest <name>`. Use the App Router under `src/app` with no `src/server/` folder (all server work is handled by the backend API). Put HTTP calls in `src/services/api` and `src/services/<feature>.service`, domain UI in `src/features/<feature>`, shared hooks in `src/hooks/`, constants in `src/constants/`, tokens in `src/styles/`, and tests in `tests/`. Components that take callbacks must be Client Components. Port is 5CNN.

## 12. Verification
| Claim | Mark | Evidence |
|---|---|---|
| Version and Node | [V] | `npm view` 2026-11-23 |
| Scaffold prompts and defaults | [?] | not fetched |
| Shared infrastructure inside a Next.js app | [?] | not built |

## 13. Sources
- `npm view next create-next-app`
