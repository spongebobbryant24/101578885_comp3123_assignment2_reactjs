# TeamDesk - COMP3123 Assignment 2

**Student:** Jamshaid Mirpour (101578885)

**Repository:** `101578885_comp3123_assignment2_reactjs`

TeamDesk is a MERN employee directory. Users register, sign in, search and manage their own employees, and upload profile pictures. It extends the [submitted Assignment 1 backend](https://github.com/spongebobbryant24/101578885_COMP3123_Assignment1), retaining its original Git history.

## Architecture and technologies

React sends HTTP requests through a shared Axios instance to Express. **Only Express connects to MongoDB.** React contains no database URI or JWT signing secret. Mongo Express is a separate local database administration tool for inspecting collections, not part of the React app.

- Frontend: React, Vite, React Router, Axios, Context API, TanStack Query and responsive custom CSS.
- Backend: Express 4, Mongoose 8, bcryptjs, jsonwebtoken, express-validator, Helmet, express-rate-limit, Winston, Multer and Sharp.
- Deployment: four Compose services - `frontend`, `backend`, `mongo`, `mongo-express`.
- Database: **`comp3123_assignment2`**, explicitly selected by the backend.

The backend connects to **`mongo:27017` inside Docker**. The browser calls **`http://localhost:5000`**, not `http://backend:5000`: Compose service names are not browser-resolvable hostnames. Dependency versions are recorded in each package lockfile.

| Location                                 | Purpose                                                                 |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| `frontend/src/api/`                      | Axios instance, interceptors and employee API calls                     |
| `frontend/src/auth/`                     | Session persistence, validation and Context                             |
| `frontend/src/pages/`                    | Login, signup, list, details and employee form                          |
| `frontend/src/components/`               | Layout, fields, notices, avatars and confirmation dialog                |
| `backend/src/routes/`, `controllers/`    | API routing, authentication, CRUD and search                            |
| `backend/src/models/`                    | User/employee schemas and ownership relationship                        |
| `backend/src/middleware/`, `validators/` | Authentication, upload limits, validation, errors, logs and rate limits |
| `backend/src/utils/pictures.js`          | Decode, re-encode, save and remove images                               |
| `backend/uploads/`, `backend/logs/`      | Local files, persisted in Docker volumes                                |
| `docker/`                                | MongoDB application-user initialization                                 |
| `postman/`                               | Collections and upload test fixtures                                    |
| `scripts/`                               | Configuration, fixtures and isolated full stack test runner             |
| `docs/`                                  | Evidence checklist, verification record and AI assistance notes         |

## Run with Docker Compose

Prerequisites: Docker Desktop with Compose v2, plus Node.js 22.12+ (Node 22 LTS is suitable). Start Docker Desktop. With Docker, Node is used for the configuration helper; container builds install the app dependencies.

1. Clone the submitted repository, or extract the project ZIP. Enter the folder containing `docker-compose.yml`, `backend/` and `frontend/`:

   ```bash
   git clone https://github.com/spongebobbryant24/101578885_comp3123_assignment2_reactjs.git
   cd 101578885_comp3123_assignment2_reactjs
   ```

2. Generate private configuration:

   ```bash
   npm run setup
   ```

   This creates root `.env`, `backend/.env` and `frontend/.env` only if missing. It generates random secrets without printing them and creates upload fixtures. Existing files are preserved. No root `npm install` is needed.

3. Start all four services:

   ```bash
   docker compose up --build
   ```

4. Open React at **http://localhost:3000**, health at **http://localhost:5000/health**, and Mongo Express at **http://localhost:8081**. Mongo Express uses `MONGO_EXPRESS_USERNAME` and `MONGO_EXPRESS_PASSWORD` from the private root `.env`; do not screenshot that file. MongoDB has no published host port.
5. Create an account in React, sign in and add an employee. Create a second disposable account for ownership tests. Give both accounts an Engineering employee so matching search data exists for each user.
6. Check health using `docker compose ps` in another terminal. Stop with `docker compose down`; named volumes preserve data, pictures and logs.

Changing database passwords in `.env` does not change accounts already stored in an initialized MongoDB volume. Do not remove volumes containing work you need to retain.

### Local development

Run `npm run setup`. Edit **`backend/.env`** so `MONGODB_URI` points to a local MongoDB server or Atlas. The backend always selects `comp3123_assignment2`.

```bash
npm --prefix backend ci
npm --prefix frontend ci
```

In one terminal, enter `backend` and run `npm run dev`. In another, enter `frontend` and run `npm run dev`. Open **http://localhost:3000** to match CORS. Local Node development does not replace the assignment's Docker-or-cloud requirement.

## Configuration

Root `.env` controls Compose. `backend/.env` controls a backend started directly with Node. `frontend/.env` controls a local Vite build. Templates are committed; real files are ignored.

| Variable                     | Default/example                           | Purpose                                                           |
| ---------------------------- | ----------------------------------------- | ----------------------------------------------------------------- |
| `PORT`                       | `5000`                                    | Backend listen/published port                                     |
| `FRONTEND_PORT`              | `3000`                                    | Compose frontend host port                                        |
| `CORS_ORIGIN`                | `http://localhost:3000`                   | One exact origin, without trailing slash                          |
| `VITE_API_BASE_URL`          | `http://localhost:5000`                   | Public browser-facing API origin                                  |
| `MONGODB_URI`                | Local URL or Compose `mongo` URL          | Backend-only database connection                                  |
| `JWT_SECRET`                 | Generated                                 | Random signing key, at least 32 characters                        |
| `JWT_EXPIRES_IN`             | `1h`                                      | Token lifetime                                                    |
| `AUTH_RATE_LIMIT_MAX`        | `30`                                      | Combined login/signup requests/IP/15 minutes                      |
| `API_RATE_LIMIT_MAX`         | `200`                                     | API and image requests/IP/15 minutes                              |
| `TRUST_PROXY_HOPS`           | `0`                                       | Backend-only trusted proxy count; none for direct Docker exposure |
| `NODE_ENV`                   | development locally, production in Docker | Runtime environment                                               |
| `MONGO_INITDB_ROOT_USERNAME` | `course_admin`                            | Database administrator                                            |
| `MONGO_INITDB_ROOT_PASSWORD` | Generated                                 | Database administrator password                                   |
| `MONGO_APP_USERNAME`         | `employee_app`                            | Application database username                                     |
| `MONGO_APP_PASSWORD`         | Generated                                 | App password; must match `MONGODB_URI`                            |
| `MONGO_EXPRESS_USERNAME`     | `database_viewer`                         | Viewer HTTP Basic username                                        |
| `MONGO_EXPRESS_PASSWORD`     | Generated                                 | Viewer HTTP Basic password                                        |

The app database account has `readWrite` only on `comp3123_assignment2`. Mongo Express uses the administrator account. Published ports bind to localhost. Vite embeds `VITE_*` values at **build time**; never put secrets in them. Rebuild after changing the API URL. When changing ports, update the public API URL and CORS origin consistently.

## API

Base: `http://localhost:5000`. Employee endpoints and image requests require `Authorization: Bearer <jwt>`. Login retains Assignment 1's response shape: the token is at **`data.token`**.

| Method | Endpoint                        | Success | Purpose                                      |
| ------ | ------------------------------- | ------- | -------------------------------------------- |
| POST   | `/api/v1/user/signup`           | 201     | Register username, email and password        |
| POST   | `/api/v1/user/login`            | 200     | Login with username OR email and password    |
| GET    | `/api/v1/user/me`               | 200     | Validate a saved session and return its user |
| GET    | `/api/v1/emp/employees`         | 200     | List current user's employees                |
| POST   | `/api/v1/emp/employees`         | 201     | Create employee with optional image          |
| GET    | `/api/v1/emp/employees/search`  | 200     | Search current user's employees              |
| GET    | `/api/v1/emp/employees/:eid`    | 200     | Get an owned employee                        |
| PUT    | `/api/v1/emp/employees/:eid`    | 200     | Update fields and/or replace a picture       |
| DELETE | `/api/v1/emp/employees?eid=...` | 204     | Delete owned employee; empty body            |
| GET    | `/uploads/:filename`            | 200     | Retrieve an owned employee's picture         |
| GET    | `/health`                       | 200     | API liveness and database state              |

Signup accepts `{ username, email, password }`. Login accepts `{ username, password }` or `{ email, password }`, not both identities. Usernames use 3-30 letters/numbers/underscores. Passwords require 8-72 characters, uppercase, lowercase and a number, with a maximum of 72 UTF-8 bytes for bcrypt.

Employee creation requires `first_name`, `last_name`, `email`, `position`, `department`, positive `salary` (at most 1,000,000,000) and ISO `date_of_joining`. Names are 2-60 characters; position/department are 2-100. Updates accept a subset or just a picture. Client-provided ownership, timestamps and stored picture paths are rejected.

List/search return `{ success: true, count, data: [...] }`. Single/create/update return `{ success: true, data: employee }`. Errors use `{ success: false, error: { code, message, details? } }`; validation details contain field, message and location. The UI handles 400/413, 401, 403, 404, 409, 429, 500 and network failures without showing stack traces.

### Search

Example: `/api/v1/emp/employees/search?department=Engineering&position=Developer`. Department, position or both are supported; both mean **AND**. Searches are case-insensitive and partial, with validated text and escaped regex characters. No matches returns 200 with `data: []`; invalid/unknown parameters return 400. The literal search route precedes `/:eid`.

The Search button calls this API, rather than filtering the downloaded list. Clear restores the full owner-scoped list. Inputs are submitted explicitly instead of sending requests on every keystroke.

### Profile pictures

POST/PUT accept JSON without pictures, or `multipart/form-data` with the normal text fields and file field **`profile_picture`**. React builds `FormData`; the browser supplies the boundary.

Client and Multer restrict JPEG/PNG/WebP to **2 MB**. Sharp checks actual file contents, rejects animated images and images above 40 million pixels, strips metadata, resizes within 1200 by 1200 and re-encodes WebP. Filenames are server-generated UUIDs; submitted filenames/paths are never used. MongoDB stores the relative `/uploads/...webp` path, not raw bytes.

Ownership is checked before parsing an update upload and in the update database filter. Rejected DB writes clean up new files. Replacement/deletion removes previous files where practical. Docker persists images in `employee-pictures`.

Picture retrieval is also owner-protected. `EmployeeAvatar` uses authenticated Axios Blob requests and temporary object URLs, revoked on cleanup. Opening the raw URL in an address bar without a Bearer header returns 401 intentionally. Missing/unavailable pictures use initials. Helmet's cross-origin resource policy supports the separate frontend origin.

## Frontend routes and state

`/login` and `/signup` are public controlled forms. `/employees`, `/employees/add`, `/employees/:id` and `/employees/:id/edit` are protected. Unknown routes have a Not Found page. Authenticated users visiting login/signup return to their directory.

Client validation matches backend field/password rules. The server remains authoritative. Submit controls disable while requests run. CRUD screens include loading, empty, error and success states, dates formatted in UTC, CAD salaries, upload previews and a delete confirmation dialog. Custom CSS includes desktop/mobile layouts, keyboard focus indicators, labels and error associations.

Context stores the active session, with a namespaced localStorage entry for refresh persistence. `/user/me` verifies a saved session before protected screens appear. The Axios request interceptor attaches Bearer headers; a protected-request 401 clears storage, Context and cached queries and redirects to login. Wrong login credentials remain a form error. Successful login opens the employee list.

TanStack Query manages API loading/errors, caching and invalidation after changes. Query keys include the signed-in user ID; logout/account switching clears cached data. Logout also clears the token and returns to login, so Back cannot restore access to protected screens.

## Authentication and security

Bcrypt hashes passwords with cost 12 before saving. Hashes never appear in responses. HS256 JWTs contain the authenticated user ID as `sub` and an expiry. The backend verifies signatures/expiry and checks that the user exists.

`Employee.user` is an immutable user reference. Ownership comes from the verified JWT, never client input. Lists/searches filter by that owner; get/update/delete also filter by employee ID. Another user's existing record returns 403; a missing record returns 404. Editing a URL or frontend code cannot bypass these checks.

Helmet sets security headers. CORS allows only the configured frontend origin, required methods and Authorization header, and exposes Retry-After. Requests without Origin (such as Postman) still require JWT authentication. CORS is not authorization. Unknown fields, invalid IDs, malformed JSON and database errors use centralized JSON handling; internal errors are sanitized.

Rate limiting protects signup/login together and general API/image traffic. Exceeding limits returns JSON 429 and Retry-After. The UI shows an actionable wait message and does not automatically retry. Counts are local to one backend instance.

### Token-storage trade-off

This implementation follows the brief's explicit **Bearer interceptor and localStorage/Context session flow**, including the corresponding rubric. The brief separately mentions an HTTP-only-cookie alternative; this implementation does not claim to use cookies.

LocalStorage survives refreshes but is readable by JavaScript, so XSS could steal a token. React escaping, avoiding `dangerouslySetInnerHTML`, upload re-encoding, audited dependencies and token expiry reduce risk but do not make localStorage immune to XSS. A cookie design would instead need httpOnly/Secure/SameSite, credentialed CORS and CSRF protection, with a different client flow. Confirm this alternative if the instructor requires cookies specifically.

## Local logging and health

`backend/logs/app.log` records timestamps, startup, HTTP method/path/status/duration, authentication outcomes, validation/ownership failures and successful CRUD. `error.log` records server errors. Request bodies, query strings, passwords, JWT secrets, database credentials, Authorization headers and full tokens are excluded. Docker persists logs in `application-logs`.

```bash
docker compose exec backend tail -n 20 /app/logs/app.log
```

`GET /health` returns success, status, service name, database state and timestamp. Its 200 response is liveness; the Docker health check also requires `database: "connected"`. MongoDB and frontend have their own health checks.

## Testing

Install host test dependencies with `npm --prefix backend ci` and `npm --prefix frontend ci`, then from the root:

```bash
npm test
npm run test:integration
npm run test:fullstack
npm run build
```

Smoke/rate-limit and frontend component tests run with `npm test`. Integration tests use real, isolated MongoDB 7.0.28. The full stack runner starts a temporary API/database and exercises the actual React DOM/forms with Testing Library and real HTTP requests. It is **not** a rendered-browser or Docker test. Test binaries download from MongoDB on first use; tests do not use the user's real `.env` or application database.

Import `postman/COMP3123_Assignment2.postman_collection.json`. Set **testPassword locally** to a disposable password meeting the rules. Set Postman's working directory to the project root, or select fixture files manually in Body -> form-data. Run the 44 requests in order in a fresh rate-limit window. The collection captures IDs/tokens and verifies search/upload plus both directions of forbidden GET/PUT/DELETE. Pause before final delete requests 42-44 for database screenshots. Clear password/token variable values before exporting.

The separate rate-limit collection requires the low-limit configuration in `docs/EVIDENCE_CHECKLIST.md`. See `docs/VERIFICATION_STATUS.md` for observed results and remaining Docker/browser checks.

## Submission and limitations

Submit the public repository link, separate backend/frontend source ZIPs without `node_modules`, README, `.env.example` files, Compose/Dockerfiles, Postman collection, labeled screenshots, disposable marking credentials and the actual D2L AI Usage Declaration. See `docs/SUBMISSION_CHECKLIST.md`.

The D2L summary requests separate ZIPs while the detailed Docker specification requests one repository. Both submission ZIPs therefore use the same outer project folder: one contains `backend/`, the other `frontend/`, and both include identical shared Compose/setup/documentation files. Extracting both into the same destination reconstructs the complete project. The Git-ready working-copy ZIP already contains the complete project and its development history.

After your final review commits, run `npm run package` to recreate the two source ZIPs in the ignored `release/` folder. Only committed files are archived, so private configuration, dependencies and uploaded user images are excluded.

Preserve meaningful commits and make further commits as you review/test/fix the app. The original backend history is retained and new implementation assistance is documented. The detailed instructions allow a single frontend/backend repository. Link its two subfolders too if the submission form requests separate links. The Docker option needs no cloud hosting. Four services satisfy the detailed Docker instructions despite the rubric's abbreviated reference to three. Node 22 replaces the illustrative Node 14 image in the provided example.

Known limitations: Docker execution and rendered desktop/mobile appearance still need verification on the user's machine; localStorage has the XSS trade-off above; logout does not revoke a copied JWT before expiry; rate-limit storage is per-instance; lists are not paginated; named volumes have no automated backup; concurrent edits use last-write-wins. The localhost HTTP configuration is for development/evaluation, not public production hosting.

## References and AI assistance

- [Assignment 1 specification](https://priteshs-organization.gitbook.io/assignment-1/)
- [React](https://react.dev/learn) and [React Router](https://reactrouter.com/start/declarative/routing)
- [Vite environment variables](https://vite.dev/guide/env-and-mode)
- [Axios interceptors](https://axios-http.com/docs/interceptors)
- [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)
- [Multer](https://expressjs.com/en/resources/middleware/multer/) and [Sharp](https://sharp.pixelplumbing.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [OWASP storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)

ChatGPT/Codex assisted with backend review/extensions, frontend implementation, configuration, tests and documentation. See `docs/AI_USAGE_NOTES.md`. Complete the instructor's actual D2L AI Usage Declaration; these notes do not replace it.
