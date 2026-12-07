# TeamDesk – COMP3123 Assignment 2

**Student:** Jamshaid Mirpour  
**Student ID:** 101578885  
**Repository:** 101578885_comp3123_assignment2_reactjs

TeamDesk is a MERN application for managing employees. Users can register, log in, manage their own employees, search by department or position, and upload profile pictures.

The backend extends my [Assignment 1 project](https://github.com/spongebobbryant24/101578885_COMP3123_Assignment1).

## Technologies and Structure

- **Frontend:** React, Vite, React Router, Axios, Context API and TanStack Query.
- **Backend:** Node.js, Express, Mongoose, JWT, bcrypt, Helmet, Multer, Sharp and Winston.
- **Database:** MongoDB, using `comp3123_assignment2`.
- **Deployment:** Docker Compose.

React communicates with Express through Axios. Only the backend connects to MongoDB. Mongo Express provides a separate database administration interface.

| Location | Contents |
|---|---|
| `backend/` | API, models, validation, authentication, uploads and logs |
| `frontend/` | React pages, components, authentication and API calls |
| `postman/` | API collections and upload test files |
| `scripts/` | Setup, testing and packaging scripts |
| `docs/` | Testing, submission and AI usage notes |
| `docker-compose.yml` | MongoDB, Mongo Express, backend and frontend services |

## Running with Docker

Install Docker Desktop and Node.js 22.12 or later. Start Docker Desktop, then run:

```bash
git clone https://github.com/spongebobbryant24/101578885_comp3123_assignment2_reactjs.git
cd 101578885_comp3123_assignment2_reactjs
npm run setup
docker compose up --build
```

The setup command creates private environment files and generates test images. Existing environment files are preserved.

Open:

- **React application:** http://localhost:3000
- **API health check:** http://localhost:5000/health
- **Mongo Express:** http://localhost:8091

Mongo Express credentials are generated in the root `.env` file under `MONGO_EXPRESS_USERNAME` and `MONGO_EXPRESS_PASSWORD`.

On a fresh database, create an account through the signup page before logging in.

Check containers or stop the application:

```bash
docker compose ps
docker compose down
```

Named volumes preserve database records, uploaded pictures and logs. MongoDB is not exposed directly to the host.

## Environment Variables

Root `.env` configures Docker Compose. `backend/.env` and `frontend/.env` support running the applications directly with Node.js.

Real environment files are ignored by Git. Templates are provided as `.env.example`.

| Variable | Purpose |
|---|---|
| `PORT` | Backend port; default `5000` |
| `FRONTEND_PORT` | Frontend host port; default `3000` |
| `CORS_ORIGIN` | Allowed frontend origin; `http://localhost:3000` |
| `VITE_API_BASE_URL` | Browser-facing API URL; `http://localhost:5000` |
| `MONGODB_URI` | Backend database connection; uses host `mongo` inside Docker |
| `JWT_SECRET` | Generated JWT signing secret |
| `JWT_EXPIRES_IN` | Token lifetime; default `1h` |
| `AUTH_RATE_LIMIT_MAX` | Login/signup requests per IP per 15 minutes; default `30` |
| `API_RATE_LIMIT_MAX` | API/image requests per IP per 15 minutes; default `200` |
| `TRUST_PROXY_HOPS` | Trusted proxy count; default `0` |
| `NODE_ENV` | Runtime mode: development or production |
| `MONGO_INITDB_ROOT_USERNAME` | MongoDB administrator username |
| `MONGO_INITDB_ROOT_PASSWORD` | Generated administrator password |
| `MONGO_APP_USERNAME` | Application database username |
| `MONGO_APP_PASSWORD` | Generated application database password |
| `MONGO_EXPRESS_USERNAME` | Mongo Express login username |
| `MONGO_EXPRESS_PASSWORD` | Generated Mongo Express login password |

Frontend environment variables are public. Database credentials and JWT signing secrets belong only in backend configuration.

## API Endpoints

API base URL: `http://localhost:5000`

Employee and picture requests require:

```text
Authorization: Bearer <jwt>
```

| Method | Endpoint | Success |
|---|---|---|
| POST | `/api/v1/user/signup` | 201 |
| POST | `/api/v1/user/login` | 200 |
| GET | `/api/v1/user/me` | 200 |
| GET | `/api/v1/emp/employees` | 200 |
| POST | `/api/v1/emp/employees` | 201 |
| GET | `/api/v1/emp/employees/search` | 200 |
| GET | `/api/v1/emp/employees/:eid` | 200 |
| PUT | `/api/v1/emp/employees/:eid` | 200 |
| DELETE | `/api/v1/emp/employees?eid=...` | 204 |
| GET | `/uploads/:filename` | 200 |
| GET | `/health` | 200 |

Signup requires `username`, `email` and `password`. Login accepts either username or email, plus password. Successful login returns the JWT in `data.token`.

Passwords require 8–72 characters, uppercase, lowercase and a number, with a maximum of 72 UTF-8 bytes.

Employee creation requires:

- `first_name`
- `last_name`
- `email`
- `position`
- `department`
- `salary`
- `date_of_joining`

Updates accept changed fields, a replacement picture, or both. The server assigns ownership from the authenticated user.

### Search

Example:

```text
/api/v1/emp/employees/search?department=Engineering&position=Developer
```

Search supports department, position, or both. Matching is case-insensitive and allows partial text. When both fields are supplied, both must match.

The backend validates search parameters, escapes regex characters and returns only the current user's employees. No matches returns an empty array with status `200`.

### Profile Pictures

Create and update requests accept `multipart/form-data` using the file field `profile_picture`.

- JPEG, PNG and WebP are allowed.
- Maximum file size is 2 MB.
- The frontend displays a preview before submission.
- The backend checks image contents and converts accepted images to WebP.
- Unique filenames are generated by the server.
- MongoDB stores the picture path.
- Picture access requires authentication and ownership.
- Old pictures are removed when replaced or when an employee is deleted.

## Frontend Routes and Sessions

Public routes:

- `/login`
- `/signup`

Protected routes:

- `/employees`
- `/employees/add`
- `/employees/:id`
- `/employees/:id/edit`

Unknown URLs display a Not Found page.

Forms use controlled inputs and client-side validation. Screens provide loading, empty, success and error states. Deleting an employee requires confirmation.

The JWT is stored in localStorage and Context so the session survives a refresh. A shared Axios instance adds the Bearer token to requests. The backend verifies saved sessions through `/api/v1/user/me`.

An invalid or expired session clears authentication and redirects to login. Logout clears the session and cached employee data. TanStack Query manages loading, caching and refreshes after changes.

The UI displays messages for validation failures, invalid credentials, duplicate accounts, forbidden access, missing employees, rejected uploads, rate limits and network problems.

## Security

- Passwords are hashed with bcrypt.
- JWT signatures and expiry are verified by the backend.
- Employee ownership is enforced on every employee operation.
- Client-supplied ownership values are rejected.
- Helmet provides security headers.
- CORS allows only the configured frontend origin.
- Rate limiting protects authentication and API routes.
- Inputs and uploaded files are validated.
- Centralized JSON error handling avoids exposing stack traces.

LocalStorage is readable by JavaScript, so an XSS vulnerability could expose a token. A copied JWT remains valid until expiry even after the user logs out.

## Logging and Health

Application logs are stored in `backend/logs/app.log`; server errors are stored in `backend/logs/error.log`. Docker persists these in a volume.

Logs include timestamps, request methods, paths, status codes, duration and application events. Passwords, full tokens, authorization headers and database credentials are excluded.

View logs from Git Bash:

```bash
MSYS2_ARG_CONV_EXCL="*" docker compose exec backend tail -n 15 /app/logs/app.log
```

`GET /health` reports the API status and database connection. Docker health checks verify that the backend is running and connected to MongoDB.

## Testing

Install dependencies for running automated tests locally:

```bash
npm --prefix backend ci
npm --prefix frontend ci
```

Run tests and the frontend build:

```bash
npm test
npm run test:integration
npm run test:fullstack
npm run build
```

Integration tests use an isolated test database. The first run may download a MongoDB test binary.

For Postman:

1. Import `postman/COMP3123_Assignment2.postman_collection.json`.
2. Set `baseUrl` to `http://localhost:5000`.
3. Set `testPassword` locally to a disposable password meeting the rules.
4. Set the working directory to the project root.
5. Run all requests in order.

The collection covers authentication, CRUD, search, uploads and two-user ownership checks. Its cleanup requests delete the employees created during the run.

**Latest Postman result: 44 requests and 61 passing assertions.**

Manual React tests covered CRUD, search, uploads, two-user access restrictions, logout, expired sessions and rate-limit messages.

## Limitations

- Rate-limit counters are stored in memory and reset when the backend restarts.
- Employee lists are not paginated.
- Docker volumes do not have automated backups.
- The localhost HTTP setup is intended for development and evaluation.

## Submission

After committing the final changes, generate the source ZIPs:

```bash
npm run package
```

The backend and frontend ZIPs are created in `release/`. Each contains its application folder and shared setup files. Extracting both into the same destination reconstructs the complete project.

Submit the ZIPs, public GitHub link, Postman collection, screenshots, sample test credentials and the official D2L AI Usage Declaration. Include the README, environment examples, Dockerfiles and Compose configuration.

## References and AI Assistance

- [React documentation](https://react.dev/learn)
- [Axios documentation](https://axios-http.com/docs/intro)
- [TanStack Query documentation](https://tanstack.com/query/latest/docs/framework/react/overview)
- [Docker Compose documentation](https://docs.docker.com/compose/)

ChatGPT/Codex assisted with code generation, review, editing, troubleshooting, tests and documentation. I configured and tested the application locally. Further details are recorded in `docs/AI_USAGE_NOTES.md`. The official D2L AI Usage Declaration is also required.