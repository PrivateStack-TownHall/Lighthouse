---
id: axios
name: Axios
category: integration
status: partial
verified_on: 2026-12-19
versions:
  npm_latest: "1.21.1"
  recommended: "1.x"
  kit_tested: "`services/api.ts` client contract typechecks"
node: "n/a"
requires: []
conflicts_with: []
---
# Axios

## 1. What it is, in one line
HTTP client used by `src/services/api.ts` (or `src/services/api.js` in JavaScript projects).

## 2. Choose it when / do not choose it when
Default for every frontend that consumes a backend API.

## 3. Versions and requirements
| Item | Value | Source |
|---|---|---|
| axios | 1.21.1 | `npm view` 2026-11-23 |

## 4. Scaffold (official CLI first)
No scaffold.

## 5. Install
`npm i axios`

## 6. Folder structure
Only `src/services/api.ts` imports axios; domain endpoint modules live beside it in `src/services/<feature>.service.ts`. Never place axios inside `src/lib/`.

## 7. package.json scripts
None.

## 8. Config files
Base URL from `VITE_API_URL` / `NEXT_PUBLIC_API_URL`. Token from your auth store; sends `Authorization: Bearer <accessToken>`.

## 9. Rules (MUST / MUST NOT)
- MUST import axios only in `src/services/api.ts` (never in `src/lib/` or components).
- MUST unwrap the envelope through `unwrapItem` / `unwrapList` / `unwrapPage`.
- MUST turn a failure into `ApiError` (code, message, requestId, details).
- MUST map `error.code` to a user-facing message with `src/lib/error-messages.ts` and `src/constants/`.

## 10. Known pitfalls
- Implement refresh-token retry logic in `src/services/api.ts` once, not per feature; limit retries to prevent loops.

## 11. Prompt fragment
> All HTTP goes through `src/services/api.ts` (axios) and `src/services/<feature>.service.ts`. Never import axios in `src/lib/`, components, or pages. Use `unwrapItem`, `unwrapList` or `unwrapPage` and map `error.code` through `src/lib/error-messages.ts`.

## 12. Verification
| Claim | Mark | Evidence |
|---|---|---|
| api client typechecks | [T] | tsc strict |
| Runs against a real API | [?] | not run |
| Version | [V] | `npm view` 2026-11-23 |

## 13. Sources
- `npm view axios`
