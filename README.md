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
Before seeding, set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 12 characters in `backend/.env`. Then run `npm run seed` in the backend to create the initial admin and sample doctors. The default email is `admin@clinic.com`; the password is never hard-coded, printed, or reset by rerunning the seed.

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

## Deploy on Vercel
Deploy two Vercel projects from this repository:

- **API:** Set the project root to `backend`. Vercel detects the exported Express app in `server.js`. Add `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` (the frontend's public URL) as Vercel environment variables. Generate `JWT_SECRET` locally with `node -p "require('crypto').randomBytes(48).toString('hex')"` and enter it directly in Vercel. Never commit secrets. `ADMIN_EMAIL` and `ADMIN_PASSWORD` are only needed locally when running the seed script; they are not API runtime variables.
- **Frontend:** Set the project root to `frontend`, build command to `npm run build`, and output directory to `dist`. `frontend/.env.production` points to the deployed API; override `VITE_API_URL` in Vercel if using a different API URL. The existing `frontend/vercel.json` handles SPA routes.
- In MongoDB Atlas, configure Network Access for the outbound IPs available to your Vercel plan; an API URL is not an IP address. Once the API project is deployed, run `npm run seed` locally from `backend` with the same database URI and your chosen `ADMIN_EMAIL` and `ADMIN_PASSWORD` to create the initial admin and sample doctors.
