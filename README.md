# AquaGrid

AquaGrid is split into two independent projects: a React/Vite frontend in `frontend/` and a Node.js API backed by MongoDB in `backend/`.

## Run the projects separately

Install dependencies once in each project folder. Then start each project in its own terminal.

**Terminal 1 — backend:**

```sh
cd backend
npm install
npm run dev
```

The API runs at `http://localhost:3001`.

Before starting the backend, copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` to your MongoDB connection string. The default example connects to a local MongoDB server at `mongodb://127.0.0.1:27017/aquagrid`. For MongoDB Atlas, replace it with your Atlas connection string and ensure your IP is allowed in the Atlas network access settings.

**Terminal 2 — frontend:**

```sh
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and connects to the API at `http://localhost:3001/api`. Set `VITE_API_URL` in `frontend/.env` to override the API URL.

The backend generates a temporary JWT secret during local development if `JWT_SECRET` is not set. In production, set `JWT_SECRET` to a private value of at least 32 characters, set `MONGODB_URI`, and set `NODE_ENV=production`.

## Authentication

- `POST /api/auth/signup` — `{ "name": "...", "email": "...", "password": "..." }`
- `POST /api/auth/login` — `{ "email": "...", "password": "..." }`

Both auth endpoints return a signed JWT and a public user object. Passwords are hashed with bcrypt; request bodies are validated with Zod. Tokens expire after `1d`. Every API route except `/api/health` and the two auth endpoints requires `Authorization: Bearer <token>`.

## API endpoints

- `GET /api/health` — public API status
- `GET /api/dashboard` — summary metrics and recent activity
- `GET, POST /api/distributions`, `/api/consumption`, `/api/usage-logs`, `/api/inspections`, `/api/bills`
- `GET, PATCH, DELETE /api/{resource}/:id` — retrieve or maintain a record
- `GET, PATCH /api/profile` — retrieve or update the profile
- `GET /api/reports/download.csv` — download water usage and inspection records
- `GET /api/bills/:id/download.csv` — download a bill

On its first run, the backend seeds a new, empty database with records from `backend/data.json` and imports existing accounts from `backend/users.json`. Subsequent changes are stored in MongoDB. The legacy JSON files remain as seed/import sources; `backend/users.json` and `.env` are ignored by Git.
