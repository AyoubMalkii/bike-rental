# CityRide: bike rental web app

A small full-stack bike rental app built with **Next.js 14 (pages router), TypeScript, Tailwind CSS, shadcn/ui and Prisma (SQLite)**.
Customers sign up, browse bikes, book them for a date range and cancel bookings. Admins manage bikes, users and bookings.

I started this project in March 2024 as a first Next.js app and rebuilt it in December 2026 with a security-first back end.

## Features

- Sign up / sign in with server-side sessions (encrypted, `HttpOnly` cookie via iron-session)
- Bike catalogue with booking by date range; the price is calculated on the server
- Double-booking prevention (overlap check inside a database transaction)
- "My bookings" page with cancellation
- Admin dashboard: users, bikes (add / remove), recent bookings

## Security

| Risk | What the app does |
|---|---|
| Stolen database | Passwords hashed with bcrypt (cost 12); hashes are never returned by the API |
| Brute force | 5 failed logins per IP + email, then a 15-minute lockout |
| User enumeration | Same error and same timing for unknown email and wrong password |
| Broken access control | Every API route checks the session; admin routes re-read the role from the database; users can only see and cancel their own bookings (404 otherwise) |
| Mass assignment | Inputs validated with zod; the client can't set its id, role or booking price |
| CSRF | `SameSite=Lax` cookie, Origin check and JSON-only bodies on state-changing requests |
| Open redirect | `?next=` only accepts paths on this site |
| XSS / clickjacking | Content-Security-Policy, `X-Frame-Options: DENY`, `nosniff`, HSTS in production |
| Error leaks | Generic error messages to clients; details only in server logs |
| Secrets in git | `.env` and the SQLite database are git-ignored; see `.env.example` |

## Run it locally

```bash
npm install
cp .env.example .env        # then set SESSION_SECRET (32+ chars) and ADMIN_PASSWORD
npx prisma migrate dev      # creates prisma/dev.db
npm run seed                # creates the admin account and 4 demo bikes
npm run dev                 # http://localhost:3000
```

Other scripts: `npm test` (unit tests for validation and booking rules), `npm run build`.

## Project structure

```
pages/            UI pages (index, bikes, bookings, admin, login, signup)
pages/api/        REST API: auth/*, bikes/*, bookings/*, admin/*
lib/validation.ts zod schemas shared by client and server
lib/server/       session, auth guards, rate limiter, booking helpers
prisma/           schema, migrations, seed script
tests/            node:test unit tests
```
