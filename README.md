# CareSlot – Doctor Appointment Booking (MERN)

Patients browse doctors and book slots. Admins manage doctors, appointments and appointment status.

## Run locally
```bash
# Backend
cd backend && cp .env.example .env   # fill MONGO_URI and JWT_SECRET
npm install && npm run seed && npm run dev      # seed creates admin + sample doctors

# Frontend (new terminal)
cd frontend && cp .env.example .env
npm install && npm run dev
```
Admin login (from .env): `admin@clinic.com` / `Admin@123`. Patients self-register.

## API (all except auth need `Authorization: Bearer <token>`)
| Method | Endpoint | Role |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/auth/me | any |
| GET | /api/doctors?q= , /api/doctors/:id , /api/doctors/:id/booked?date= | any |
| POST/PUT/DELETE | /api/doctors , /api/doctors/:id | admin |
| POST | /api/appointments | patient |
| GET | /api/appointments (own for patient, all for admin; ?status=) , /api/appointments/:id | any |
| PATCH | /api/appointments/:id/cancel | patient |
| PATCH | /api/appointments/:id/status | admin |
| PUT/DELETE | /api/appointments/:id | admin |

## Deploy (Stage 3)
- **Database:** MongoDB Atlas (free tier), allow access from anywhere.
- **Backend → Render:** root `backend`, build `npm install`, start `npm start`. Env: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL). Run `npm run seed` once from the Render shell.
- **Frontend → Vercel/Netlify:** root `frontend`, build `npm run build`, output `dist`. Env: `VITE_API_URL=https://<backend>.onrender.com/api`. Add an SPA rewrite of all routes to `/index.html`.
- Push to GitHub and paste the three links into the Stage 3 table.
