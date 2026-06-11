# SEED — Smart Environmental & Earth Data System

Underground plant health monitoring platform for agricultural fields.

---

## Project Structure

```
seed/
├── backend/          Node.js + Express + MongoDB API
└── frontend/         React dashboard
```

---

## Quick Start

### Backend

```bash
cd backend
npm install
# Edit .env — set your MONGO_URI
npm start
```

### Frontend

```bash
cd frontend
npm install
npm start
# Opens at http://localhost:3000
```

### Rover Simulator (no hardware needed)

```bash
cd backend
node simulate_rover.js
# Posts fake captures every 5s
# Updates live GPS every 2s
```

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | No | Register user |
| POST | /api/auth/login | No | Login → JWT |
| POST | /api/captures | No | Rover posts capture |
| GET | /api/captures/field/:id/map | Yes | Map GPS points |
| GET | /api/captures/:id | Yes | Single capture |
| GET | /api/analytics/field/:id/trends | Yes | Health trends |
| GET | /api/analytics/field/:id/summary | Yes | Field summary |
| GET | /api/alerts | Yes | All alerts |
| PUT | /api/alerts/:id/dismiss | Yes | Dismiss alert |
| GET | /api/devices | Yes | All devices |
| PUT | /api/devices/:id/location | No | Rover live GPS |

---

## Swapping Mock ML for Real AI

In `backend/src/services/mlService.js`:

```js
// Change this line in .env:
ML_API_URL=http://your-fastapi-server:8000
```

That's it. The rest of the system doesn't change.

---

## Dashboard Pages

- **Dashboard** — Health map + metrics + alerts + live rover tracking
- **Field View** — Detailed map, filter by health status, click to inspect
- **Analytics** — Trend charts, issue frequency, daily breakdown
- **Devices** — Rover fleet, battery, live GPS status
- **Alerts** — Critical + warning alerts, dismiss panel

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Node.js, Express, MongoDB, Mongoose |
| Real-time | Socket.io |
| Auth | JWT |
| ML (mock) | mlService.js → swap for FastAPI |
| Frontend | React, React Router |
| Maps | Leaflet.js + OpenStreetMap |
| Charts | Recharts |
| Styling | CSS Variables, Space Grotesk font |

---

CropNow AgriTech · REVA NEST · 2026
