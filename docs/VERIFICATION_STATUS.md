# Verification record

Prepared December 2, 2026. Tests were run against the generated Assignment 2 implementation using real temporary MongoDB 7.0.28 instances and randomly generated test signing keys. No production database credentials were needed.

| Check | Observed result |
| --- | --- |
| Backend smoke and authentication rate-limit tests | 10 passed |
| Database-backed API integration tests | 18 passed |
| Frontend validation, session, routing and component tests | 10 passed |
| React DOM + real HTTP API/database workflow | 1 workflow passed, with multiple user-action assertions |
| Updated Postman collection through Newman | 44 requests, 61 assertions, zero failures |
| Vite production build | Passed |
| Backend production-dependency audit | Zero known vulnerabilities reported |
| Frontend production-dependency audit | Zero known vulnerabilities reported |
| Compose YAML/structure checks | Four services, private MongoDB, three persistent volumes and health checks verified statically |
| Setup helper | Private files created without printing secrets; ignored by Git; repeat run preserves existing contents |

Total native/component/integration tests: **39 passed**. The Postman assertions are additional. This is a record of checks performed during preparation, not a claim that the student has personally repeated them.

## Covered behavior

- Signup, duplicate accounts, username/email login, password hashing and exclusion from responses.
- Owner-scoped list/search, case-insensitive partial matching, literal regex characters and rejected malformed/control-character queries.
- Both directions of cross-user GET/PUT/DELETE denial.
- Valid profile uploads, actual-content/type/size validation, private picture access, picture-only replacement and file cleanup.
- Validation, CORS preflight/exact origin, Helmet headers, 401s, 403s, 404s, 409s, 413s and rate-limit 429s.
- Actual React form interactions for signup/login, creating both users' employees, picture preview/rejection, editing, searching, forbidden detail/edit pages, delete confirmation/cancel/delete, logout, invalid-session redirect and the 429 message.

The React integration test uses jsdom/Testing Library and real HTTP requests. Its dialog/image URL primitives are adapted for jsdom. It does **not** verify a browser's visual rendering, native file chooser/dialog behavior, mobile layout, browser history cache or Docker networking.

## Remaining checks on the student's computer

- Run Docker Desktop and `docker compose up --build`; verify every required service starts and health checks pass. A Docker engine was not available in the preparation environment, so images and Compose startup were **not executed here**.
- Verify rendered desktop/mobile pages in a real browser. The available cloud browser could not access this workspace's loopback server, and a local browser runtime download was unavailable. No browser screenshots were fabricated.
- Repeat the required tests through your own browser and Postman, collect MongoDB/log/health screenshots, and leave marking accounts available.
- Create/push the new public repository and verify its URL.
- Complete the instructor's actual D2L AI Usage Declaration.

The separate four-request rate-limit collection is supplied for a fresh backend with `AUTH_RATE_LIMIT_MAX=3`; it was not included in the main 44-request Newman run. Rate limiting itself was verified in the automated backend and real HTTP/React workflow tests.
