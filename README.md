# SwiftParcel — Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks · Open-Book Practical Examination (Set A)  
Roll No: `24CS061` | Batch: `C1`

## Tech Stack
- **Frontend:** React (Vite), React Router (`react-router-dom`)
- **Backend:** Node.js, Express.js (`jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`)
- **Database:** MongoDB with Mongoose

---

## Project Structure
```text
├── backend/
│   ├── cache/hubCache.js
│   ├── controllers/
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .env.example
└── README.md
```

---

## MongoDB Setup Steps
1. Ensure MongoDB Community Server is installed and running locally on `127.0.0.1:27017`.
2. Configure `backend/.env` using `backend/.env.example`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```
3. Seed the 3 hubs (including one non-operational hub) and demo accounts (`customer` and `agent`):
   ```bash
   cd backend
   npm install
   node seed.js
   ```
   Seeded demo credentials:
   - **Customer:** `customer@swiftparcel.com` / `Customer@123`
   - **Agent:** `agent@swiftparcel.com` / `Agent@123`

---

## Run Instructions

### Backend
```bash
cd backend
npm install
# Copy .env.example to .env and verify MONGO_URI, JWT_SECRET, PORT
node server.js
# or: npm start
```
The Express API runs at `http://localhost:5000/api/v1`.

### Frontend
```bash
cd frontend
npm install
# Copy .env.example to .env (VITE_API_URL=http://localhost:5000/api/v1)
npm run dev
```
Production build:
```bash
cd frontend
npm run build
```

---

## Richardson Maturity Model Level (Task 3)
This API reaches **Level 2** of the Richardson Maturity Model.  
It exposes distinct resource-oriented URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`), uses proper HTTP methods (`GET`, `POST`, `PATCH`) matching action semantics, and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia controls (Level 3).

---

## Frontend Lazy-Loading Bundle Evidence (Task 2)
Measured with `npm run build` (`vite build`) before and after switching `AgentPanel` to `React.lazy` + `Suspense`:

| Build State | Main JS Bundle File | Main JS Size (Raw / Gzip) | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before `React.lazy` | `dist/assets/index-BJSNr1nM.js` | `274.90 kB` / `86.85 kB` | None (bundled in main JS) |
| After `React.lazy` | `dist/assets/index-DI-Z4NTW.js` | `275.62 kB` / `87.21 kB` | `dist/assets/AgentPanel-Ga_Z3HR6.js` (`0.69 kB` / `0.40 kB`) |

---

## Hub Cache Response-Time Evidence (Task 5b)
Measured for `GET /api/v1/hubs` across 3 `MISS` (database query + cache fill) and 3 `HIT` (served from `node-cache`) requests:

| Run | `X-Cache: MISS` Time (ms) | `X-Cache: HIT` Time (ms) |
| --- | --- | --- |
| 1 | 17.21 | 3.18 |
| 2 | 7.05 | 2.98 |
| 3 | 5.38 | 2.26 |
| **Average** | **9.88 ms** | **2.81 ms** |

**Interpretation:** Cache `HIT` responses are ~3.5x faster on average (`2.81 ms` vs `9.88 ms`) because serving hubs from in-memory `node-cache` avoids MongoDB query round-trips and BSON/JSON serialization overhead.

---

## Scaling Analysis (Task 5d)
Running 3 backend instances behind a load balancer breaks both in-memory `node-cache` and the in-process `EventEmitter` because each Node.js process maintains isolated memory. Cache invalidation (`PATCH /api/v1/hubs/:id`) on one instance leaves stale hub data in the other two instances until TTL expiry, and emitted `parcel-booked` events only trigger listeners within the originating process (and are lost if that instance crashes). To preserve **stateless service design**, replace `node-cache` with a shared external cache such as **Redis**, and replace `EventEmitter` with a durable message broker/queue such as **BullMQ (Redis)** or **RabbitMQ** so any instance can serve consistent responses and background workers scale independently.
