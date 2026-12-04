# Backend environment variables

Copy these into a `.env` file in the `backend` folder and replace the placeholders with your real values.

```env
# Server
PORT=5000
NODE_ENV=development

# Frontend origin used for CORS + ALL email links (confirm, reset, welcome, admin)
# Local: http://localhost:5173
# Production: https://your-domain.com  (no trailing slash)
CLIENT_URL=http://localhost:5173

# MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017/tpeng

# JWT auth
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

# Bootstrap admin (used by `npm run seed:admin`)
ADMIN_NAME=TPENG Admin
ADMIN_EMAIL=admin@tpenglimited.com
ADMIN_PASSWORD=replace_with_a_strong_password
ADMIN_PHONE=+2348000000000

# Mailtrap (https://mailtrap.io) — transactional / sandbox SMTP
MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_mailtrap_username
MAILTRAP_PASS=your_mailtrap_password

# Optional Mailtrap API token (if you switch to the Mailtrap SDK later)
MAILTRAP_API_TOKEN=your_mailtrap_api_token

# Email identity
MAIL_FROM_NAME=Tulolag Petroleum Energy Ltd
MAIL_FROM_EMAIL=noreply@tpenglimited.com
MAIL_NOTIFY_TO=info@tpenglimited.com
```

## Notes

| Variable | Purpose |
| --- | --- |
| `PORT` | API listen port (default `5000`) |
| `CLIENT_URL` | Frontend origin for CORS **and email links** (required in production) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign access tokens |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`, `24h`) |
| `ADMIN_*` | Credentials for the first admin user |
| `MAILTRAP_*` | SMTP credentials from your Mailtrap inbox |
| `MAIL_FROM_*` | From name/address on outgoing mail |
| `MAIL_NOTIFY_TO` | Inbox that receives booking alerts and website contact form messages |
