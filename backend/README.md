# TPENG Backend

Node.js / Express API for authentication, service bookings, admin management, and Mailtrap email delivery.

## Setup

1. Copy values from `env.example.md` into a local `.env` file.
2. Start MongoDB locally (or point `MONGODB_URI` at Atlas).
3. Install and run:

```bash
npm install
npm run seed:admin
npm run dev
```

API default: `http://localhost:5000`

## Main routes

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | public | Create user account |
| POST | `/api/auth/signin` | public | Sign in |
| GET | `/api/auth/me` | user | Current profile |
| POST | `/api/auth/confirm-email` | public | Confirm email with token |
| POST | `/api/auth/resend-confirm` | user | Resend confirm email |
| POST | `/api/auth/forgot-password` | public | Send password reset email |
| POST | `/api/auth/reset-password` | public | Reset password with token |
| GET | `/api/bookings/services` | public | Bookable services |
| POST | `/api/bookings` | user | Create booking |
| GET | `/api/bookings/mine` | user | My bookings |
| GET | `/api/admin/stats` | admin | Dashboard counts |
| GET | `/api/admin/users` | admin | All users |
| GET | `/api/admin/bookings` | admin | All bookings |
| PATCH | `/api/admin/bookings/:id` | admin | Update booking status |

## Mailtrap module

Emails live under `src/mailtrap/`:

- `config.ts` — Mailtrap API / SMTP setup
- `templates.ts` — welcome, confirm email, forgot password, booking admin/user templates
- `send.ts` — send helpers used by auth and booking routes

Emails are sent through Mailtrap (`MAILTRAP_API_TOKEN` or SMTP credentials).
