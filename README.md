# AI Resume Builder

A full-stack resume builder for creating, editing, previewing, and exporting professional resumes. The app includes five resume templates, AI-assisted writing, account-based resume management, and PDF/DOCX downloads.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project layout](#project-layout)
- [Requirements](#requirements)
- [Configuration](#configuration)
- [Run locally](#run-locally)
- [Available scripts](#available-scripts)
- [API overview](#api-overview)
- [Exports and images](#exports-and-images)
- [Security notes](#security-notes)

## Features

- Create, edit, rename, duplicate, and delete resumes.
- Preview resumes using Modern, Professional, Minimal, Creative, and Executive templates.
- Generate summaries, experience descriptions, skills, and project content with Google Gemini.
- Upload profile images and reference resume files.
- Export resumes as PDF or editable DOCX.
- Register and sign in with email/password or Google.
- Manage resume data and view dashboard and AI usage statistics.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Axios |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB |
| Authentication | JWT in HTTP-only cookies, Google OAuth, CSRF protection |
| AI | Google Gemini |
| File and image storage | Cloudinary |
| Exports | Puppeteer for PDF, `docx` for Word documents |

## Project layout

```text
Backend/
  src/
    config/         Database, environment, Cloudinary, and CSRF setup
    controllers/    API request handlers
    middlewares/    Authentication, validation, uploads, and rate limits
    models/         Mongoose models
    routes/         Express API routes
    seed/           Template seed script
    services/       AI, email, resume, PDF, and DOCX services
    utils/          Shared helpers and resume HTML templates
Frontend/
  src/
    components/     UI, editor, dashboard, and resume templates
    context/        Authentication and theme state
    pages/          Application pages
    services/       Backend API clients
    utils/          Formatting and validation helpers
postman/
  collections/      Postman collections
  environments/     Postman environments
```

## Requirements

- Node.js 22 or later and npm
- MongoDB
- Google Gemini API key
- Cloudinary account
- SMTP server for startup verification and password-reset email delivery
- Google OAuth client ID if Google sign-in is enabled

## Configuration

Create `Backend/.env` with the following settings. Keep secrets out of source control.

```env
PORT=8000
MONGODB_URI=
JWT_SECRET=
CSRF_SECRET=

GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

CORS_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

SMTP_HOST=
SMTP_PORT=587
SMTP_EMAIL=
SMTP_PASSWORD=

GOOGLE_CLIENT_ID=
NODE_ENV=development
```

`JWT_SECRET` and `CSRF_SECRET` must each be at least 32 characters. `CORS_ORIGIN` may contain comma-separated allowed frontend origins. The backend verifies its SMTP connection during startup, so SMTP settings must be valid even when you are not testing password resets.

The frontend uses `http://localhost:8000/api/v1` by default. To use a different backend URL, create `Frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_GOOGLE_CLIENT_ID=
```

For Google sign-in, configure the same OAuth client ID in `Backend/.env` and `Frontend/.env.local`.

## Run locally

Open separate terminals from the repository root.

### Backend

```bash
cd Backend
npm install
npm run dev
```

The API listens on port `8000` by default. Check that it is running at `http://localhost:8000/api/v1/health`.

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

Vite prints the local frontend URL when it starts (typically `http://localhost:5173`). Make sure this origin is included in the backend's `CORS_ORIGIN`.

### Seed resume templates

With the backend environment configured and MongoDB available:

```bash
cd Backend
npm run seed:templates
```

## Available scripts

| Directory | Command | Description |
| --- | --- | --- |
| `Backend` | `npm run dev` | Start the API with Nodemon |
| `Backend` | `npm start` | Start the API |
| `Backend` | `npm run seed:templates` | Seed built-in resume templates |
| `Frontend` | `npm run dev` | Start the Vite development server |
| `Frontend` | `npm run build` | Build the frontend for production |
| `Frontend` | `npm run preview` | Preview the production build |

## API overview

All API routes use the `/api/v1` prefix. Protected routes require an authenticated HTTP-only cookie; unsafe requests also require a CSRF token.

| Route group | Main endpoints |
| --- | --- |
| Health | `GET /health` |
| Authentication | `GET /auth/csrf-token`; `POST /auth/register`, `/login`, `/google`, `/logout`, `/forgot-password`, `/reset-password/:token` |
| Users | `GET /users/me`, `/users/ai-usage` |
| Dashboard | `GET /dashboard/stats` |
| Templates | `GET /templates`, `GET /templates/:id` |
| Resumes | `GET`, `POST /resumes`; `GET`, `PUT`, `DELETE /resumes/:id`; `PATCH /resumes/:id/rename`; `POST /resumes/:id/duplicate`, `/resumes/sample` |
| AI | `POST /ai/generate-summary`, `/generate-experience`, `/generate-skills`, `/generate-project`, `/improve-content` |
| Uploads | `POST /upload/profile-image`, `/upload/resume-file` |
| Exports | `GET /export/:id/pdf`, `/export/:id/docx` |

## Exports and images

- PDF export renders the selected resume template with Puppeteer.
- DOCX export creates editable Word documents for all five templates.
- Profile images are embedded in DOCX for Modern, Professional, Creative, and Executive templates. Use PNG/JPEG image URLs over public HTTPS; Cloudinary image URLs can also be transformed for DOCX. WebP uploads are supported through the app's Cloudinary upload flow.
- Minimal template does not display a profile image.
- Uploaded reference resumes may be PDF or DOCX.

## Security notes

- Authentication cookies are HTTP-only; tokens are not stored in browser local storage.
- CSRF tokens protect unsafe API requests.
- Resume and export endpoints are scoped to the authenticated user.
- Uploads are size-limited and validated by file signature.
- DOCX image fetching is limited to public HTTPS addresses and rejects redirects and private network destinations.
- Do not commit `.env` files or publish API keys, database credentials, OAuth secrets, or SMTP credentials.
