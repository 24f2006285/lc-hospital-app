# Frontend

Vue 3, Vite, Pinia, Vue Router and Axios. Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Mock mode and the real backend

`.env.development` starts the app in mock mode: `src/api/mock` answers every API call and keeps
made-up data in the browser's localStorage. The sign-in page lists the demo accounts and can reset
the data. Demo passwords are stored in plain text, so do not enter real ones.

To use the Flask backend, set `VITE_USE_MOCK=false`. Open the app at `http://localhost:5173`
(not `127.0.0.1`), because the backend's CORS setting and cookie expect that origin.

`npm run build` leaves the mock out. Set `VITE_API_BASE_URL` when building.

## Deploying to Cloudflare

`npx wrangler deploy` from the repository root builds and uploads the site using `wrangler.jsonc`.
It currently runs `npm run build:demo`, which keeps mock mode on because no backend is hosted yet.

## API the frontend expects

Success returns plain JSON. Errors return `{ "error": "message" }`, which is shown to the user.

`POST /login`, `/register`, `/logout` and `GET /user_info` exist in the backend. Everything below is
a proposal that the mock implements; the backend blueprints are still empty.

| Method | Path | Role | Body or query |
|---|---|---|---|
| GET | `/users/doctors` | admin, patient | `?department_id` (patient) |
| POST | `/users/doctors` | admin | `full_name, email, department_id, qualification, experience_years` |
| GET | `/users/patients` | admin | |
| PUT | `/users/:id/block`, `/users/:id/unblock` | admin | |
| GET | `/departments` | any | patients see active ones only |
| POST | `/departments` | admin | `name, description` |
| PUT | `/departments/:id/activate`, `/departments/:id/deactivate` | admin | |
| GET | `/rooms` | admin, doctor | doctors see their own |
| POST | `/rooms` | admin | `number, doctor_ids, department_ids` |
| PUT | `/rooms/:id` | admin | `doctor_ids, department_ids` |
| GET | `/rooms/requests` | admin, doctor | doctors see their own |
| POST | `/rooms/requests` | doctor | `reason` |
| PUT | `/rooms/requests/:id/approve` | admin | `room_id` |
| PUT | `/rooms/requests/:id/reject` | admin | |
| GET | `/slots` | admin, patient | `?doctor_id`, free times only |
| GET, PUT | `/slots/mine` | doctor | `days: [{ date, slots: ["09:00"] }]` |
| GET | `/appointments`, `/appointments/:id` | any | own records only, except admin |
| POST | `/appointments` | patient | `doctor_id, date, time, reason` |
| PUT | `/appointments/:id/reschedule` | admin | `doctor_id, date, time` (also transfers) |
| PUT | `/appointments/:id/attendance` | doctor | `attended` |
| PUT | `/appointments/:id/prescription` | doctor | `diagnosis, notes, items` |
| PUT | `/appointments/:id/confirm` | patient | |

Response fields are easiest to read in the `...View` functions in `src/api/mock/adapter.js`.

### Open question: slots

The UI sends a local `date` and `time`, in half-hour steps. The backend's `Slot` model stores
`starts_at`, `ends_at` and a `room_id`. Either the API converts between them, or the UI moves to
slot ids. A doctor with several rooms would also need to choose a room for each slot.

## Layout

- `src/api`: one module per role, plus the Axios client and the mock
- `src/views`: pages by role
- `src/components`, `src/composables`: shared UI and loading or saving logic
- `src/assets/theme.css`: design tokens and base styles
