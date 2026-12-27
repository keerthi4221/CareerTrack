<p align="center">
  <img src="docs/assets/careertrack-banner.svg" alt="CareerTrack — Job Application Management Platform" width="100%">
</p>

<h1 align="center">CareerTrack</h1>

<p align="center">
  <img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&amp;logo=react&amp;logoColor=20232A" alt="React">
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express.js-FFFFFF?style=flat-square&amp;logo=express&amp;logoColor=000000" alt="Express.js">
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=flat-square&amp;logo=mongodb&amp;logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=20232A" alt="JavaScript">
  <img src="https://img.shields.io/badge/JWT-000000?style=flat-square&amp;logo=jsonwebtokens&amp;logoColor=white" alt="JWT">
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&amp;logo=vite&amp;logoColor=white" alt="Vite">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Runtime%20Checks-14%20Passed-brightgreen?style=flat-square" alt="14 runtime checks passed">
  <img src="https://img.shields.io/badge/ESLint-Passed-brightgreen?style=flat-square" alt="ESLint passed">
  <img src="https://img.shields.io/badge/Build-Passed-brightgreen?style=flat-square" alt="Build passed">
</p>

CareerTrack is a MERN application for organizing job applications, tracking recruitment progress, and managing interview schedules and deadlines. It provides a per-user workspace with paginated application and schedule views, plus a dashboard summary.

**Project status:** Core Implementation Completed.

<p align="center">
  <img src="screenshots/frontend_dashboard.png" alt="CareerTrack dashboard application preview" width="100%">
</p>

## Contents

- [Problem](#problem)
- [Features](#features)
- [Technology](#technology)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Setup](#setup)
- [API](#api)
- [Screenshots](#screenshots)
- [Security and performance](#security-and-performance)
- [Development and review](#development-and-review)
- [Testing](#testing)
- [Known limitations](#known-limitations)
- [Future enhancements](#future-enhancements)

## Problem

Job seekers often track applications, interview details, and due dates across separate documents and calendars. CareerTrack brings those records together so users can review application status, upcoming interviews, and deadlines in one place.

## Features

- Account registration and login with JWT-protected API routes.
- Create, view, update, and delete job applications.
- Track application status, company, role, location, applied date, job link, and notes.
- Add, edit, complete, reopen, and delete application deadlines.
- Schedule, edit, and delete interviews.
- Search applications by company or role; filter by status.
- Paginated application, interview, and deadline lists with status filters.
- Dashboard application totals and status counts, plus upcoming and overdue schedule summaries.
- Responsive dashboard, forms, and tables.

## Technology

- **Frontend:** React, React Router, Vite, Axios, Recharts, Lucide.
- **Backend:** Node.js, Express, Mongoose, MongoDB Atlas.
- **Validation and security:** Zod, bcryptjs, JSON Web Tokens, Helmet, CORS, express-rate-limit.

## Architecture

```mermaid
flowchart TD
    Browser[User / Browser] --> Frontend[React + Vite frontend]
    Frontend --> Axios[Axios HTTP client]
    Axios --> API[Express.js REST API]

    API --> AuthRoutes[Authentication routes]
    AuthRoutes --> Limiter[Rate limiting<br/>registration and login]
    Limiter --> AuthValidation[Zod input validation]
    AuthValidation --> AuthModule[Registration and login handlers]
    AuthRoutes -->|GET /me| JWTMe[JWT authentication middleware]
    JWTMe --> CurrentUser[Current-user handler]
    API --> ProtectedRoutes[Protected application and dashboard routes]
    ProtectedRoutes --> ProtectedJWT[JWT authentication middleware]
    ProtectedJWT --> RequestValidation[Zod validation<br/>application and schedule inputs]

    RequestValidation --> Applications[Application module]
    RequestValidation --> Interviews[Interview schedule handlers]
    RequestValidation --> Deadlines[Deadline schedule handlers]
    ProtectedJWT --> Dashboard[Dashboard module]

    AuthModule --> Mongoose[Mongoose ODM]
    CurrentUser --> Mongoose
    Applications --> Mongoose
    Interviews --> Mongoose
    Deadlines --> Mongoose
    Dashboard --> Mongoose
    Mongoose --> MongoDB[(MongoDB database)]
    AuthModule -. JWT returned to browser .-> Browser
```

Users own application documents. Deadlines and interviews are embedded in their associated application. Application, schedule, and dashboard queries are scoped to the authenticated user. Dashboard totals are calculated with MongoDB aggregation; schedule previews and paginated lists are bounded.

## Project structure

```text
client/
  src/
    api/                 Axios client and API functions
    components/          Application, interview, and deadline forms
    context/             Authentication state
    layouts/             Authenticated dashboard layout
    pages/               Login, registration, dashboard, and trackers
server/
  src/
    config/              MongoDB connection
    middleware/          JWT authentication and auth rate limiting
    models/              User and application schemas
    modules/
      auth/              Registration, login, and current-user routes
      applications/      Application and schedule routes/controllers
      dashboard/         Dashboard summary endpoint
    app.js               Express middleware and route registration
    server.js            Environment loading and server startup
screenshots/             Additional UI and development screenshots
```

## Setup

Prerequisites: Node.js, npm, and a MongoDB Atlas database (or another MongoDB connection string).

1. Install and start the backend:

   ```bash
   cd server
   npm install
   npm run dev
   ```

   Create `server/.env` with the server settings shown below before starting it.

2. In a second terminal, install and start the frontend:

   ```bash
   cd client
   npm install
   npm run dev
   ```

   The frontend's development API fallback is `http://127.0.0.1:5000/api/v1`. For another API address, set `VITE_API_URL` before starting Vite or building.

3. Ensure the database is reachable from the backend environment. `MONGODB_DNS_SERVERS` is optional and should only be set when an approved DNS resolver override is required.

### Environment variables

Use placeholder values only in documentation. Never commit real credentials.

```dotenv
# server/.env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database>?retryWrites=true&w=majority
JWT_SECRET=<long-random-secret>
CLIENT_URL=http://localhost:5173

# Optional, comma-separated DNS server IP addresses:
MONGODB_DNS_SERVERS=<dns-ip-1>,<dns-ip-2>
```

`CLIENT_URL` accepts a comma-separated list of frontend origins. Outside production, the API also permits `http://localhost:5173`. In production, set `NODE_ENV=production` and provide the intended frontend origin(s).

```dotenv
# Optional client setting; Vite embeds this value at build time.
VITE_API_URL=https://<api-origin>/api/v1
```

Set `VITE_API_URL` for a separately hosted API. If it is unset in a production build, requests use relative URLs and require a same-origin `/api/v1` proxy. Do not put secrets in `VITE_*` variables.

## API

All endpoints use the `/api/v1` prefix. Application, schedule, and dashboard endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/auth/register` | Register a user |
| `POST` | `/auth/login` | Authenticate and return a JWT |
| `GET` | `/auth/me` | Get the authenticated user |
| `GET` | `/applications?page=&limit=&search=&status=` | List, search, filter, and paginate applications |
| `POST` | `/applications` | Create an application |
| `GET` | `/applications/:id` | Get an application |
| `PATCH` | `/applications/:id` | Update an application |
| `DELETE` | `/applications/:id` | Delete an application |
| `GET` | `/applications/interviews?status=&page=&limit=` | List interviews; status is `all`, `upcoming`, or `past` |
| `POST` | `/applications/:id/interviews` | Add an interview |
| `PATCH` / `DELETE` | `/applications/:id/interviews/:interviewId` | Update or delete an interview |
| `GET` | `/applications/deadlines?status=&page=&limit=` | List deadlines; status is `all`, `upcoming`, `overdue`, or `completed` |
| `POST` | `/applications/:id/deadlines` | Add a deadline |
| `PATCH` / `DELETE` | `/applications/:id/deadlines/:deadlineId` | Update or delete a deadline |
| `GET` | `/dashboard/summary` | Get per-user dashboard totals and previews |
| `GET` | `/health` | Check API health |

Schedule lists default to page 1 and 20 items per page, with a maximum page size of 100. Application lists default to 10 items per page. Schedule status filters are applied before pagination and total counts.

## Screenshots

![Application tracker](screenshots/frontend_applications.png)

![Deadline tracker](screenshots/frontend_deadlines.png)

![Interview schedule](screenshots/frontend_interviews.png)

![Mobile responsive layout](screenshots/frontend_mobile_responsive.png)

## Security and performance

- Passwords are hashed with bcrypt; JWTs are verified with a fixed HS256 algorithm.
- Protected application and schedule operations include the authenticated user ID in their database queries.
- Zod validates request inputs; Mongoose schemas also enforce field lengths and enums.
- Job links are restricted to HTTP and HTTPS.
- Helmet sets security headers; CORS uses configured frontend origins rather than a wildcard.
- Login and registration are limited to 20 requests per 15-minute window.
- Application, interview, and deadline lists are paginated. Dashboard summaries use aggregation and bounded previews.
- The root `.gitignore` excludes `.env` files, dependencies, and build output.

## Development and review

Code0 was used during development to inspect project structure and API behavior, support focused implementation work, and conduct read-only code and security reviews. Targeted runtime checks were also run against the local API.

## Testing

- **Runtime API:** 14 checks passed for registration/login, interview creation and validation, schedule filtering and pagination, invalid pagination, and dashboard summary behavior. The temporary test application was deleted; test-account cleanup was not tested.
- **Frontend:** `npm run lint` and `npm run build` passed from `client`.
- **Backend syntax:** `node --check` passed for the changed backend files.
- **Backend automated tests:** Not configured yet; `server/package.json` still has a placeholder `test` script.

## Known limitations

- The browser stores the JWT in `localStorage`. JavaScript running on the frontend origin could access it if an XSS vulnerability were introduced; HttpOnly cookies with CSRF protection would reduce this exposure.
- The authentication rate limiter uses the default in-memory store, so limits are not shared across multiple server instances and reset when the process restarts.
- There is no account-deletion endpoint or backend logout/token-revocation endpoint. Client logout removes the local token, but already issued tokens remain valid until expiration.
- Production deployments must set `CLIENT_URL` and `VITE_API_URL`, or configure a same-origin API proxy. The backend test suite and automated CI checks remain to be added.

## Future enhancements

- Add account deletion, password reset, and token revocation/session management.
- Move rate-limit state to a shared store for multi-instance deployments.
- Add automated backend unit and integration tests and CI checks.
- Add reminders for upcoming deadlines and interviews.
- Improve large-dataset search and schedule reporting as usage grows.
