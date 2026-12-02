# Backend - COMP3123 Assignment 2

This Express/Mongoose API extends the submitted Assignment 1 backend. The full setup, endpoint reference and security explanation are in the project root README.

Use both submission ZIPs or clone the complete repository for Docker: `backend/` and `frontend/` must sit beside the root `docker-compose.yml`. From that root, run `npm run setup`, then `docker compose up --build`.

To run only this backend locally, install Node 22.12+, start MongoDB/obtain an Atlas connection, copy `.env.example` to `.env`, generate a private JWT secret of at least 32 characters, and set `MONGODB_URI` and `CORS_ORIGIN`. In this folder:

```bash
npm ci
npm start
```

Database: `comp3123_assignment2`. Default API: `http://localhost:5000`. Health: `/health`. User API base: `/api/v1/user`; employee API base: `/api/v1/emp`. Pictures require authenticated owner access.

```bash
npm test
npm run test:integration
```

Integration tests use a temporary MongoDB, not the real configured database. Uploads and logs are generated locally and are excluded from source ZIPs/Git. All API success paths/statuses, upload rules, search rules and error shapes are documented in the root README. Import the root `postman/COMP3123_Assignment2.postman_collection.json` for API testing.
