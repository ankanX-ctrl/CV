# AI Resume Builder — Frontend

Modern React + Vite + Tailwind CSS frontend integrated with the existing MERN backend API.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optionally create `.env.local` for local configuration:
   ```env
   VITE_API_URL=http://localhost:8000/api/v1
   VITE_GOOGLE_CLIENT_ID=
   ```
   Ensure the backend's `CORS_ORIGIN` includes `http://localhost:5173`.
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Security & Architecture Notes

- **JWT Auth via HTTP-only cookies**: `withCredentials: true` is configured on the shared Axios instance (`src/services/api.js`). No tokens are stored in `localStorage`.
- **CSRF Protection**: Token is fetched from `/auth/csrf-token`, held strictly in memory, sent via `X-CSRF-Token` on all `POST`/`PUT`/`PATCH`/`DELETE` calls, and refreshed on login, registration, logout, and 403 CSRF mismatch.
- **API Modules**: `auth`, `user`, `dashboard`, `resume`, `ai`, `template`, `upload`, `export` inside `src/services/`.

## Observed Backend Limitations

- Google Sign-In requires the same OAuth client ID in `VITE_GOOGLE_CLIENT_ID` and the backend's `GOOGLE_CLIENT_ID`.
- There is no profile edit endpoint for updating account name or email; profile photo upload (`POST /upload/profile-image`) and password reset (`POST /auth/forgot-password`) are supported.
- AI-generated custom templates and paid billing/subscription plans are not implemented in the backend; those sections are clearly marked as preview/roadmap UI.
