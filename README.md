# MediSlot

React + Vite frontend with an Express + MongoDB backend.

## Requirements

- Node.js 18+
- MongoDB running on `mongodb://localhost:27017`

## Setup

```bash
npm install
npm --prefix server install
npm run seed
npm run dev
```

`npm run dev` starts the API on `http://localhost:5000` and the Vite app on
`http://localhost:5173`. Vite proxies `/api` requests to the API.

Use `npm run dev:server` and `npm run dev:client` to run them separately.
Backend configuration lives in `server/.env`.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Patient | `patient@medislot.com` | `patient123` |
| Doctor | `doctor@medislot.com` | `doctor123` |

## Database

The API uses the `MediSlot-db` database by default.

| Collection | Purpose |
| --- | --- |
| `users` | Patient and doctor login accounts |
| `doctors` | Doctor profiles and consultation fees |
| `appointments` | Bookings, statuses, and visit details |
| `counters` | Appointment number sequence |

Configuration is read from `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/MediSlot-db
JWT_SECRET=replace_with_a_long_random_secret
```

Copy `server/.env.example` to `server/.env` and change `JWT_SECRET` for any
shared or production deployment.

## API

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Public |
| `GET` | `/api/v1/auth/me` | Logged in |
| `GET` | `/api/v1/doctors` | Logged in |
| `GET` | `/api/v1/appointments` | Logged in (patients see their own) |
| `POST` | `/api/v1/appointments` | Logged in |
| `PATCH` | `/api/v1/appointments/:id/status` | Patients cancel; doctors advance status |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run API and Vite together |
| `npm run dev:server` | Run only the API with file watching |
| `npm run dev:client` | Run only the Vite app |
| `npm run seed` | Insert demo users, doctors, and indexes |
| `npm start` | Run the API without watching |
| `npm run build` | Build the frontend |
