# MediSlot

React + Vite frontend with an Express + MongoDB backend for clinic appointment booking.

## Requirements

- Node.js 18+
- MongoDB running on `mongodb://localhost:27017`

## Setup and Run Steps

1. Configure environment variables in `server/.env` (copy from `server/.env.example`):

   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/MediSlot-db
   JWT_SECRET=replace_with_a_long_random_secret
   JWT_EXPIRES_IN=1h
   CACHE_TTL_SECONDS=60
   ```

2. Install dependencies (root client and `server/`):

   ```bash
   npm install
   npm --prefix server install
   ```

3. Seed the database (3 doctors with 1 unavailable, 1 patient login, 1 doctor login with bcrypt-hashed passwords):

   ```bash
   npm run seed
   ```

   To wipe collections and reseed from scratch:

   ```bash
   node server/seed.js --reset
   ```

4. Run the application:

   - Full stack (API on `http://localhost:5000` + Vite on `http://localhost:5173`):
     ```bash
     npm run dev
     ```
   - API only (watch mode):
     ```bash
     npm run dev:server
     ```
   - API only (production):
     ```bash
     npm start
     ```
   - Frontend only:
     ```bash
     npm run dev:client
     ```

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Patient | `patient@medislot.com` | `patient123` |
| Doctor | `doctor@medislot.com` | `doctor123` |

## Database

The API uses `MediSlot-db` by default and syncs Mongoose indexes on startup (`server/server.js`) and seed.

| Collection | Purpose |
| --- | --- |
| `users` | Patient and doctor login accounts (`bcryptjs` hashed passwords) |
| `doctors` | Doctor profiles, consultation fees, and `isAvailable` flag |
| `appointments` | Bookings, statuses, visit types, and unique active-slot index |
| `counters` | Appointment number sequence |

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/` | Public (API metadata) |
| `GET` | `/api/v1/health` | Public (health check) |
| `POST` | `/api/v1/auth/register` | Public (creates patient) |
| `POST` | `/api/v1/auth/login` | Public |
| `GET` | `/api/v1/auth/me` | Authenticated |
| `GET` | `/api/v1/doctors` | Public (cached, `X-Cache`) |
| `GET` | `/api/v1/doctors/:id` | Authenticated |
| `PATCH` | `/api/v1/doctors/:id` | Doctor only (toggles availability) |
| `GET` | `/api/v1/appointments` | Authenticated (cached, `X-Cache`) |
| `POST` | `/api/v1/appointments` | Patient only |
| `GET` | `/api/v1/appointments/my` | Patient only |
| `GET` | `/api/v1/appointments/:id` | Authenticated (owner / doctor / admin) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Patient only (owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor only |

## Lazy-loading Build Evidence

Production builds were run with Vite. The eager baseline uses the same source with only the `React.lazy` boundary removed; the current build uses `React.lazy` + `Suspense` for `DoctorPanel`.

| Build | Main JS bundle | DoctorPanel bundle |
| --- | --- | --- |
| Eager baseline | `267.45 kB` (`84.85 kB` gzip) | Included in main bundle |
| Current lazy-loaded route | `274.32 kB` (`86.76 kB` gzip) | `1.54 kB` (`0.73 kB` gzip), separate chunk |

The DoctorPanel chunk is requested only when the `/doctor` route is opened. Since the panel is very small, the dynamic-import runtime overhead slightly increases the main bundle; route-level loading is still verified by the separate emitted chunk.

## Cache Timing Observation

Measured against `GET /api/v1/doctors` on a local API instance. Each MISS was measured after a fresh server start; HIT measurements were successive requests against the same cache instance.

| Run | Cache Status (`X-Cache`) | Response Time (ms) | Notes |
| --- | --- | --- | --- |
| Run 1 | `MISS` | 191.02 | Fresh cache |
| Run 2 | `MISS` | 120.58 | Fresh cache |
| Run 3 | `MISS` | 122.71 | Fresh cache |
| **Average (MISS)** | `MISS` | **144.77** | |
| Run 1 | `HIT` | 10.54 | Reused cache |
| Run 2 | `HIT` | 2.92 | Reused cache |
| Run 3 | `HIT` | 2.18 | Reused cache |
| **Average (HIT)** | `HIT` | **5.21** | |

The cached responses averaged about 96% faster in this local run because they avoid the MongoDB query.

## Validation Error Example

`POST /api/v1/appointments` with an invalid `doctorId` is rejected before any database query:

```json
{
  "success": false,
  "message": "doctorId must be a valid MongoDB ObjectId"
}
```

## Richardson Maturity Model — Level 2

MediSlot uses noun-based resource URIs (`/api/v1/doctors`, `/api/v1/appointments/:id/status`) with proper HTTP methods (`GET`, `POST`, `PATCH`) for distinct operations.
It returns standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without HATEOAS hypermedia links (so it is Level 2, not Level 3).

## Running 3 Server Instances

- **Stateless design:** JWT authentication stores no server-side session, so any of the 3 instances can verify tokens and handle any request behind a load balancer.
- **`node-cache`:** Each instance holds a separate in-memory cache, so an update or invalidation on one instance leaves stale `HIT`s on the other two; replace with shared Redis for multi-instance consistency.
- **`EventEmitter`:** Events only fire within the local Node process, so listeners and cache clears do not propagate across instances; move async/fan-out events to a shared broker (e.g., Redis Pub/Sub or BullMQ).
- **Slot clash:** MongoDB enforces the unique partial index on `(doctorId, date, timeSlot)` atomically in the database, so concurrent bookings across different instances still raise `E11000` (`409 Conflict`) without double-booking.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run API and Vite client together |
| `npm run dev:server` | Run API only with `node --watch` |
| `npm run dev:client` | Run Vite client only |
| `npm run seed` | Seed doctors, demo users, and indexes |
| `npm start` | Run API without watch |
| `npm run build` | Build frontend for production |
