# Frontend - COMP3123 Assignment 2

React/Vite employee workspace using React Router, Axios, Context, TanStack Query and custom CSS. The full architecture/security explanation is in the root README.

For Docker, use the complete repository or extract both submission ZIPs into the same destination. From the shared root, run `npm run setup`, then `docker compose up --build`.

For this frontend's local development, install Node 22.12+, copy `.env.example` to `.env`, and set the public `VITE_API_BASE_URL` to the running API origin. No database credentials or JWT signing secret belong in this file. In this folder:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`, matching backend `CORS_ORIGIN`. The backend must also be running. Vite embeds frontend environment variables at build time.

```bash
npm test
npm run build
```

The protected screens are `/employees`, `/employees/add`, `/employees/:id` and `/employees/:id/edit`. Login/signup are public. JWT sessions persist using Context/localStorage; Axios attaches Bearer headers and handles protected-request 401s. The root README documents the XSS trade-off and the brief's alternative cookie wording.

Run the real HTTP/React DOM integration workflow using `npm run test:fullstack` **from the complete project root**, where its isolated backend/database runner is available. Component tests and the production build can run from this frontend folder alone.
