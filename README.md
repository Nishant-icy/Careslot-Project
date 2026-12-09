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
Run `npm run seed` in the backend to create the initial admin and sample doctors. The seed defaults to `admin@clinic.com` / `Admin@123`; set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` in `backend/.env` before seeding, especially outside local development.

Patients and doctors have separate login and registration options. Doctor registration creates a profile that stays out of the public directory until an admin approves it from **Admin → Doctors**. Admin accounts are not publicly registerable; create them with `npm run seed` or provision them directly.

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
- **Database:** MongoDB Atlas. Keep the connection string private and enter it only in Render's environment settings.
- **Backend → Render:** Create a Blueprint from this repository; Render reads `render.yaml` and configures the free `backend` web service. Free services spin down after 15 minutes of inactivity. Enter `MONGO_URI`, the Vercel site URL for `CLIENT_URL`, and your admin email/password when prompted. Render generates `JWT_SECRET`. After the first successful deploy, run `npm run seed` once from the service shell.
- **Frontend → Vercel:** root `frontend`, build `npm run build`, output `dist`. Set `VITE_API_URL=https://<backend>.onrender.com/api`. The existing `frontend/vercel.json` handles SPA routes.
- Set Render's `CLIENT_URL` to the public Vercel domain (scheme included, no trailing slash) so browser API requests pass CORS.
