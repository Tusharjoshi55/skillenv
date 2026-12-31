# Skillenv API Guidelines & New Endpoints

All endpoints live under `/api/v1`, return JSON, and use stateless Bearer JWT (`Authorization: Bearer <token>`).

## New Endpoints Added

### Google Sign-In
- `POST /api/v1/auth/google` (Public) — Body: `{ idToken?, email?, fullName?, avatarUrl?, rememberMe? }`. Returns `{ accessToken, tokenType, expiresInMs, user }`.

### Temporary Google Pay / UPI QR Payment Gateway
- `GET /api/v1/billing/config` (Public) — Returns `{ provider, upiId, merchantName, qrImageUrl, paymentRequired, currency, defaultFee }`.
- `GET /api/v1/billing/my` (Auth) — Lists the current user's payment orders.
- `POST /api/v1/billing/checkout?internshipId={id}` (Auth) — Creates or returns a UPI QR payment order **before** enrollment.
- `POST /api/v1/billing/submit-upi` (Auth) — Body: `{ transactionRef, upiUtr, payerName, note? }`. Moves order to `pending_verification`.
- `GET /api/v1/billing/admin/pending` (`ADMIN`) — Lists payments awaiting UTR verification.
- `GET /api/v1/billing/admin/all` (`ADMIN`) — Lists all payment records.
- `POST /api/v1/billing/admin/{paymentId}/verify` (`ADMIN`) — Body: `{ approve, reason? }`. Approval auto-enrolls the student and issues an Offer Letter.

### Offer Letters
- `GET /api/v1/offer-letters/me` (Auth) — Lists the user's issued offer letters.
- `GET /api/v1/offer-letters/{offerCode}/download` (Auth) — Downloads a personalized HTML Offer Letter containing the student's name and dates.

### Video Courses
- `GET /api/v1/internships/{internshipId}/videos` (Public, Cached) — Lists published video course modules.

### GitHub Analysis & Certificates
- `POST /api/v1/certificates/analyze-github?internshipId={id}` (Auth) — Analyzes the final project GitHub repository and returns `{ status, score, summary, githubUrl }`.
- `POST /api/v1/certificates/issue?internshipId={id}` (Auth) — Auto-runs GitHub analysis if not yet run, validates milestones + payment, and issues `SKV-YYYY-XXXXXX`.

### Admin Dashboard API (`ADMIN` role)
- `GET /api/v1/admin/overview` — Platform counters (users, courses, videos, enrollments, pending/paid payments, offer letters, certificates).
- `GET /api/v1/admin/users` — Lists all users.
- `GET /api/v1/admin/internships` — Lists all courses (published & draft).
- `GET /api/v1/admin/videos?internshipId=` — Lists all video modules.
- `POST /api/v1/admin/videos` — Creates a video module (evicts cache).
- `PUT /api/v1/admin/videos/{id}` — Updates a video module (evicts cache).
- `DELETE /api/v1/admin/videos/{id}` — Deletes a video module (evicts cache).
