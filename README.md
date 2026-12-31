# Skillenv (`skillenv.in`)

Full-stack structured internship platform where students follow daily learning curricula, complete practical coding tasks, track milestones, submit real-world projects, receive mentor evaluations, and earn verifiable completion certificates.

This repository is a monorepo containing:
- **Frontend (`apps/web`)** — Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide icons.
- **Backend (`service/api`)** — Java 21, Spring Boot 4.2.1 modular monolith REST API, Spring Security (stateless HS256 JWT), Spring Data JPA, PostgreSQL, Flyway migrations, Bean Validation, and Actuator.

---

## Table of Contents

1. [Repository Structure](#repository-structure)
2. [Tech Stack](#tech-stack)
3. [Frontend Overview (`apps/web`)](#frontend-overview-appsweb)
4. [Backend Overview (`service/api`)](#backend-overview-serviceapi)
5. [Database Schema & Seed Data](#database-schema--seed-data)
6. [REST API Reference (`/api/v1`)](#rest-api-reference-apiv1)
7. [Authentication, Security & Validation Rules](#authentication-security--validation-rules)
8. [Environment Variables](#environment-variables)
9. [Local Setup & Running](#local-setup--running)
10. [Frontend–Backend Integration Notes](#frontendbackend-integration-notes)

---

## Repository Structure

```text
skillenv/
├── README.md                          # Main project documentation (this file)
├── docs/                              # Reserved docs (architecture, api-guidelines, dev setup)
├── infra/                             # Reserved infrastructure configs
├── scripts/                           # Reserved helper scripts
├── apps/
│   └── web/                           # Next.js 16 frontend application
│       ├── app/                       # App Router pages & layouts
│       │   ├── page.tsx               # Landing page
│       │   ├── internship/page.tsx    # Public internships catalog
│       │   ├── auth/                  # Login, register, forgot/reset password
│       │   └── dashboard/             # Student workspace (overview, internship, tasks, milestones, projects, certificate)
│       ├── components/                # UI, layout, section, auth & dashboard components
│       ├── data/                      # Frontend mock data & TypeScript interfaces
│       ├── lib/                       # Utilities (`utils.ts`, placeholder `auth.ts`)
│       ├── types/                     # Shared types (placeholder `internship.ts`)
│       └── package.json
└── service/
    ├── README.md                      # Backend service README
    └── api/                           # Spring Boot 4.2.1 modular monolith API
        ├── pom.xml
        ├── mvnw / mvnw.cmd
        └── src/
            ├── main/
            │   ├── java/com/skillenv/api/
            │   │   ├── SkillForgeApiApplication.java
            │   │   ├── config/        # SecurityConfig, JwtAuthenticationFilter
            │   │   ├── common/        # HealthController, exceptions, responses, converters, URL validators
            │   │   ├── identity/      # Auth, JWT, password reset, user profile & roles
            │   │   ├── catalog/       # Public & admin internship catalog
            │   │   ├── content/       # Daily curriculum lessons & resources
            │   │   ├── internship/    # Enrollments, day progress, study streak, dashboard, daily tasks
            │   │   ├── projects/      # Milestones & project submissions / AI evaluation status
            │   │   ├── review/        # Mentor/Admin review queue & decision workflows
            │   │   ├── billing/       # Certification payment status, checkout & confirmation
            │   │   ├── credential/    # Certificate eligibility, issuance, download & public verify
            │   │   └── notification/  # In-app notifications
            │   └── resources/
            │       ├── application.yml
            │       └── db/migration/
            │           ├── V1__initial_schema.sql
            │           └── V2__full_platform_schema.sql
            └── test/java/com/skillenv/api/
                ├── ApiApplicationTests.java
                └── JwtAndConverterTests.java
```

---

## What You Have To Do Outside (External Setup Checklist)

1. **PostgreSQL Database**
   - Create database `skillenv_db` on PostgreSQL (`localhost:5432`).
   - Put `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in `service/api/.env`.
2. **Default Admin Login (Created Automatically on Startup)**
   - **Email:** `admin@skillenv.in`
   - **Password:** `Admin@12345`
   - **Admin Dashboard URL:** `http://localhost:3000/admin` (Users, Billing, Courses create/edit/delete, Videos upload, Study Material create/edit/delete, Reviews)
   - **Code Lab URL:** `http://localhost:3000/dashboard/code` (One-time GitHub connection + direct push + automated performance tracking)
   - **New Year Offer:** Certificate fee defaulted to **₹99** (`CERT_FEE_AMOUNT=99.00`, `V4__new_year_discount_and_github_connect.sql`)
   - **How to change:** Update `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `service/api/.env` (or change password inside `/dashboard/settings` after login).
3. **Google Pay Scanner (Temporary Payment Gateway)**
   - Save your QR scanner image at: `apps/web/public/images/gpay-qr.png`
   - Set in `service/api/.env`:
     ```env
     GPAY_UPI_ID=yourname@okaxis
     GPAY_MERCHANT_NAME=Skillenv
     GPAY_QR_IMAGE_URL=/images/gpay-qr.png
     ```
   - Approve incoming student UTRs in **`/admin` → Billing** (approval auto-enrolls + issues Offer Letter).
4. **Google Sign-In (OAuth 2.0 Setup)**
   - Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials → Create OAuth 2.0 Client ID (Web application)**.
   - Add Authorized JavaScript origins: `http://localhost:3000` (and your production domain).
   - Copy the Client ID into:
     - `service/api/.env`: `GOOGLE_CLIENT_ID=<your-client-id>` and `GOOGLE_ALLOW_DEV_FALLBACK=false` (for production).
     - `apps/web/.env.local`: `NEXT_PUBLIC_GOOGLE_CLIENT_ID=<your-client-id>`.
   - *(Note: When left blank locally, the Google button uses a local dev modal so you can test right away.)*
5. **GitHub Analysis Rate Limits (Optional)**
   - Add `GITHUB_API_TOKEN=<github-pat>` in `service/api/.env` to raise GitHub API rate limits above 60 req/hr.
6. **Production Hardening**
   - Set a strong `JWT_SECRET` (32+ random characters).
   - Replace local `uploads/` folder (`UPLOADS_DIR`) with S3/Cloudflare R2 when running multiple servers.
   - Replace `ConcurrentMapCacheManager` with **Redis** + **PgBouncer** for multi-node 50,000+ user deployments.
   - Replace manual GPay QR approval with Razorpay/Cashfree/Stripe webhooks when ready.

## Additional Documentation (`docs/`)
- [docs/architecture.md](docs/architecture.md) — End-to-end Google Sign-In → Google Pay QR → Offer Letter → Video Courses → GitHub Analysis → Certificate flow & 50,000-user scaling optimizations.
- [docs/api-guidelines.md](docs/api-guidelines.md) — New API endpoints for Google Auth, UPI QR payments, Offer Letters, Video Courses, GitHub analysis, and Admin Dashboard (`/admin`).
- [docs/development-setup.md](docs/development-setup.md) — How to add your Google Pay scanner (`apps/web/public/images/gpay-qr.png`), promote an `ADMIN`, and configure production scaling.

## Tech Stack

### Frontend (`apps/web`)
- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents`, `partialPrefetching`)
- **UI Library:** React `19.3.1`, TypeScript `^5`
- **Styling:** Tailwind CSS `4.3.3`, `tw-animate-css`, `class-variance-authority`, `clsx`, `tailwind-merge`
- **Components & Icons:** shadcn/ui (`@base-ui/react`), `lucide-react`
- **Forms, Validation & Data Fetching (installed):** `react-hook-form`, `zod`, `@hookform/resolvers`, `@tanstack/react-query`, `axios`, `date-fns`

### Backend (`service/api`)
- **Language:** Java 21 (JDK 21+)
- **Framework:** Spring Boot `4.2.1` (`starter-webmvc`, `starter-data-jpa`, `starter-security`, `starter-validation`, `starter-flyway`, `starter-actuator`)
- **Database:** PostgreSQL
- **Migrations:** Flyway (`flyway-database-postgresql`), Hibernate `ddl-auto: validate`
- **Auth:** Stateless HS256 JWT (zero extra dependency, pure Java `javax.crypto.Mac` + `MessageDigest.isEqual`) + BCrypt password hashing
- **Build Tool:** Maven via wrapper (`./mvnw` / `.\mvnw.cmd`)

---

## Frontend Overview (`apps/web`)

### Pages & Routes

| Route | Source File | Purpose |
| :--- | :--- | :--- |
| `/` | `app/page.tsx` | Marketing landing page (`HeroSection`, `InternshipSection`, `ProcessSection`, `FeaturesSection`, `CTASection`) |
| `/internship` | `app/internship/page.tsx` | Live public internship catalog listing with search & difficulty filters (`GET /api/v1/internships`) |
| `/internships/[id]` | `app/internships/[id]/page.tsx` | Live internship detail page, curriculum preview & **Enroll Now** (`POST /api/v1/enrollments`) |
| `/verify` | `app/verify/page.tsx` | Public certificate verification page (`GET /api/v1/certificates/verify/{certificateId}`) |
| `/auth/login` | `app/auth/login/page.tsx` | Connected email/password login form with `rememberMe` (`POST /api/v1/auth/login`) |
| `/auth/register` | `app/auth/register/page.tsx` | Connected registration (`POST /api/v1/auth/register`) |
| `/auth/forgot-password` | `app/auth/forgot-password/page.tsx` | Connected password reset request (`POST /api/v1/auth/forgot-password`) |
| `/auth/reset-password` | `app/auth/reset-password/page.tsx` | Connected password reset form reading `?token=` (`POST /api/v1/auth/reset-password`) |
| `/dashboard` | `app/dashboard/page.tsx` | Protected live student overview (`GET /api/v1/dashboard`) |
| `/dashboard/internship` | `app/dashboard/internship/page.tsx` | Connected daily curriculum viewer & **Mark Day Complete** |
| `/dashboard/tasks` | `app/dashboard/tasks/page.tsx` | Connected task workspace with search, filters, start & GitHub URL submission |
| `/dashboard/milestones` | `app/dashboard/milestones/page.tsx` | Connected milestone tracker & submission for review |
| `/dashboard/projects` | `app/dashboard/projects/page.tsx` | Connected project workspace with start, GitHub + docs submission & AI evaluation status |
| `/dashboard/certificate` | `app/dashboard/certificate/page.tsx` | Connected certificate eligibility, sandbox payment, issuance, download & verify link |
| `/dashboard/settings` | `app/dashboard/settings/page.tsx` | Connected profile update & change password page |

### Frontend Data Contracts (`apps/web/data/*.ts`)
Every backend entity and DTO was designed directly from these files:
- `internships.ts` — 3 seeded programs: *Java Backend Development* (30 Days), *Full Stack Web Development* (45 Days), *Artificial Intelligence* (45 Days)
- `internship-content.ts` — 5 seeded curriculum days for Java Backend Development (Days 1–5)
- `dashboard.ts` — Overview stats (`Overall Progress`, `Tasks Completed`, `Study Streak`, `Milestones`), recent tasks, milestones
- `tasks.ts` — 5 seeded Java tasks (`Pending`, `In Progress`, `Submitted`, `Approved`, `Rejected`)
- `milestones.ts` — 4 seeded Java milestones (`Completed`, `In Progress`, `Pending`, `Locked`, `Under Review`, `Rejected`)
- `projects.ts` — 2 seeded projects (*Student Management System*, *Task Management API*) with statuses (`Not Started`, `In Progress`, `Submitted`, `Under Review`, `Approved`, `Changes Required`)
- `certificate.ts` — Certificate payload, `paymentStatus` (`paid` | `pending` | `not-required`), and 5 eligibility requirements (`completed` | `pending` | `in-review`)

---

## Backend Overview (`service/api`)

The backend is implemented as a **modular monolith** under `com.skillenv.api`, where each domain module follows a layered architecture (`controller`, `service`, `repository`, `entity`, `dto`).

| Module | Package | Responsibilities |
| :--- | :--- | :--- |
| **Config** | `config` | Stateless Spring Security filter chain, CORS, `@EnableMethodSecurity`, `BCryptPasswordEncoder`, `JwtAuthenticationFilter` |
| **Common** | `common` | `HealthController`, `GlobalExceptionHandler`, `ApiErrorResponse`, `MessageResponse`, domain exceptions, JSON `AttributeConverter`s (`StringListConverter`, `ResourceListConverter`), `UrlValidators` |
| **Identity** | `identity` | Registration, login (with `rememberMe` TTL), pure-Java HS256 JWT service, forgot/reset password tokens, profile read/update, password change, roles (`STUDENT`, `MENTOR`, `ADMIN`) |
| **Catalog** | `catalog` | Public internship listing/filtering/detail + Admin CRUD |
| **Content** | `content` | Daily curriculum days (topics, learning notes, practical task, resource links) + Admin creation |
| **Internship** | `internship` | Enrollment lifecycle (auto-initializes tasks, milestones & projects), day completion & study streak tracking, aggregated `/dashboard`, daily task workspace & GitHub submissions |
| **Projects** | `projects` | Milestone progress tracking & submission, project workspace, start/submit project (GitHub + documentation URL), AI evaluation status placeholder |
| **Review** | `review` | Mentor/Admin pending queue & review endpoints for tasks, milestones, and projects; recalculates milestone progress & unlocks next milestone on approval; persists `review_records` |
| **Billing** | `billing` | Certification fee payment status, eligibility-gated sandbox checkout creation, payment confirmation |
| **Credential** | `credential` | Dynamic 5-requirement certificate eligibility computation, unique `SKV-YYYY-XXXXXX` issuance, downloadable HTML certificate, public verification endpoint |
| **Notification** | `notification` | Automatic in-app alerts on registration, enrollment, submissions, reviews, payments, and certificate issuance; list & mark-read endpoints |

---

## Database Schema & Seed Data

Schema is managed strictly by **Flyway** (`ddl-auto: validate`):
- `V1__initial_schema.sql` — Health check table (`app_health_check`).
- `V2__full_platform_schema.sql` — Full relational schema + seed data matching `apps/web/data/*.ts`:

| Table | Purpose |
| :--- | :--- |
| `users` | Accounts, BCrypt hashes, roles (`STUDENT`, `MENTOR`, `ADMIN`), profile fields |
| `password_reset_tokens` | Single-use expiring password reset tokens |
| `internships` | Internship catalog programs (seeded: 3 programs) |
| `curriculum_days` | Day-by-day lessons, topics, notes, resources (seeded: Days 1–5 for Internship #1) |
| `enrollments` | User internship enrollments, start/end dates, `current_day`, `study_streak_days` |
| `day_progress` | Completed curriculum days per enrollment |
| `internship_tasks` | Practical tasks per internship (seeded: 5 tasks for Internship #1) |
| `task_submissions` | Student task statuses, GitHub URLs, notes & reviewer feedback |
| `milestones` | Ordered milestones with dependencies & requirements (seeded: 4 milestones) |
| `milestone_progress` | Student milestone state, %, completed tasks, review messages |
| `projects` | Practical & final capstone projects (seeded: 2 projects for Internship #1) |
| `project_submissions` | Student project GitHub/docs URLs, status, AI evaluation status & feedback |
| `review_records` | Audit log of mentor/admin evaluations (`TASK`, `MILESTONE`, `PROJECT`) |
| `payments` | Certification fee orders, `transaction_ref`, status (`PENDING`, `PAID`) |
| `certificates` | Issued credentials with unique `certificate_id` (`SKV-YYYY-XXXXXX`) & `revoked` flag |
| `notifications` | User in-app notifications & read state |

---

## REST API Reference (`/api/v1`)

### Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Application health check |
| `GET` | `/actuator/health` | Public | Spring Boot Actuator health status |

### Identity & User Profile
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register new `STUDENT` account (validates password match & `termsAccepted`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate & receive Bearer JWT (`rememberMe` extends TTL) |
| `POST` | `/api/v1/auth/forgot-password` | Public | Create password reset token (`resetTokenPreview` returned for dev testing) |
| `POST` | `/api/v1/auth/reset-password` | Public | Reset password using valid, unused, unexpired token |
| `POST` | `/api/v1/auth/logout` | Auth | Stateless logout acknowledgement |
| `GET` | `/api/v1/auth/me` | Auth | Current authenticated user profile |
| `GET` | `/api/v1/users/me` | Auth | Get profile |
| `PATCH` | `/api/v1/users/me` | Auth | Update `fullName`, `bio`, `githubUsername`, `linkedinUrl` |
| `POST` | `/api/v1/users/me/change-password` | Auth | Change password (verifies current password) |

### Catalog & Curriculum Content
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/internships` | Public | List internships (filters: `?category=&difficulty=&search=`) |
| `GET` | `/api/v1/internships/{id}` | Public | Get internship details |
| `POST` | `/api/v1/internships` | `ADMIN` | Create internship |
| `PUT` | `/api/v1/internships/{id}` | `ADMIN` | Update internship |
| `DELETE` | `/api/v1/internships/{id}` | `ADMIN` | Delete internship |
| `GET` | `/api/v1/internships/{internshipId}/days` | Public | List daily curriculum lessons |
| `GET` | `/api/v1/internships/{internshipId}/days/{dayNumber}` | Public | Get specific curriculum day |
| `POST` | `/api/v1/internships/{internshipId}/days` | `ADMIN` | Add curriculum day |

### Enrollments & Dashboard
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/enrollments` | Auth | Enroll in an internship (initializes tasks, milestones & projects) |
| `GET` | `/api/v1/enrollments/me` | Auth | List all user enrollments |
| `GET` | `/api/v1/enrollments/current` | Auth | Get current active enrollment |
| `GET` | `/api/v1/enrollments/{enrollmentId}/days/completed` | Auth | List completed curriculum day numbers |
| `POST` | `/api/v1/enrollments/{enrollmentId}/days/{dayNumber}/complete` | Auth | Mark curriculum day complete & update study streak |
| `GET` | `/api/v1/dashboard` | Auth | Aggregated student dashboard payload (stats, current internship, recent tasks, milestones) |

### Daily Tasks
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/tasks` | Auth | Task workspace with summary counts (`?internshipId=&status=&search=`) |
| `GET` | `/api/v1/tasks/{taskId}` | Auth | Get single task with user submission state |
| `PATCH` | `/api/v1/tasks/{taskId}/start` | Auth | Mark task `In Progress` |
| `POST` | `/api/v1/tasks/{taskId}/submit` | Auth | Submit task (`githubUrl`, optional `notes`) |

### Milestones & Projects
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/milestones` | Auth | Milestone workspace with overall progress (`?internshipId=`) |
| `GET` | `/api/v1/milestones/{milestoneId}` | Auth | Get single milestone details |
| `POST` | `/api/v1/milestones/{milestoneId}/submit` | Auth | Submit unlocked milestone for review |
| `GET` | `/api/v1/projects` | Auth | Project workspace with summary counts (`?internshipId=&status=`) |
| `GET` | `/api/v1/projects/{projectId}` | Auth | Get single project details |
| `PATCH` | `/api/v1/projects/{projectId}/start` | Auth | Mark project `In Progress` |
| `POST` | `/api/v1/projects/{projectId}/submit` | Auth | Submit project (`githubUrl`, `documentationUrl`, optional `notes`) |
| `GET` | `/api/v1/projects/{projectId}/evaluation` | Auth | Get AI evaluation status & summary |

### Reviews (Mentor / Admin)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/reviews/pending` | `MENTOR`, `ADMIN` | List submitted tasks, milestones & projects awaiting review |
| `POST` | `/api/v1/reviews/tasks/{submissionId}` | `MENTOR`, `ADMIN` | Review task (`APPROVED` / `REJECTED`) & update milestone #1 progress |
| `POST` | `/api/v1/reviews/milestones/{progressId}` | `MENTOR`, `ADMIN` | Review milestone (`APPROVED` / `REJECTED`) & unlock next milestone |
| `POST` | `/api/v1/reviews/projects/{submissionId}` | `MENTOR`, `ADMIN` | Review project (`APPROVED` / `UNDER_REVIEW` / `CHANGES_REQUIRED`) |

### Billing, Certificates & Verification
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/billing/status` | Auth | Get certification payment status (`?internshipId=`) |
| `POST` | `/api/v1/billing/checkout` | Auth | Create payment order (requires certificate eligibility) |
| `POST` | `/api/v1/billing/confirm` | Auth | Confirm payment by `?transactionRef=` (sandbox flow) |
| `GET` | `/api/v1/certificates/me` | Auth | Certificate eligibility, 5 requirements, payment & issuance status |
| `POST` | `/api/v1/certificates/issue` | Auth | Issue certificate (`SKV-YYYY-XXXXXX`) once eligible & paid/not-required |
| `GET` | `/api/v1/certificates/verify/{certificateId}` | Public | Public employer verification endpoint |
| `GET` | `/api/v1/certificates/{certificateId}/download` | Auth | Download printable HTML certificate |

### Notifications
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/notifications` | Auth | List user notifications & `unreadCount` |
| `PATCH` | `/api/v1/notifications/{id}/read` | Auth | Mark notification as read |
| `PATCH` | `/api/v1/notifications/read-all` | Auth | Mark all notifications as read |

---

## Authentication, Security & Validation Rules

- **Stateless JWT:** Pass `Authorization: Bearer <accessToken>` on all protected requests.
- **Passwords:** Minimum 8 characters; stored with BCrypt (`BCryptPasswordEncoder`).
- **GitHub Repository URL validation** (matches frontend regex):
  `^https://(www\.)?github\.com/[^/]+/[^/]+/?$`
- **Documentation URL validation** (matches frontend regex):
  `^https?://.+\..+`
- **CORS:** Allows `http://localhost:3000`, `http://127.0.0.1:3000`, `http://localhost:5173`, `http://127.0.0.1:5173` (configurable via `CORS_ALLOWED_ORIGINS`).
- **Error Format:** Consistent JSON from `GlobalExceptionHandler`:
  ```json
  {
    "timestamp": "2026-12-21T23:00:00",
    "status": 400,
    "error": "Validation Failed",
    "message": "Please check the submitted fields.",
    "path": "/api/v1/auth/register",
    "fieldErrors": {
      "email": "Enter a valid email address."
    }
  }
  ```

---

## Environment Variables

### Backend (`service/api/.env` or shell environment)
| Variable | Default | Description |
| :--- | :--- | :--- |
| `DB_URL` | `jdbc:postgresql://localhost:5432/skillenv_db` | PostgreSQL JDBC connection URL |
| `DB_USERNAME` | `postgres` | Database username |
| `DB_PASSWORD` | `postgres` | Database password |
| `SERVER_PORT` | `8080` | API server port |
| `JWT_SECRET` | *(dev default, >= 32 bytes)* | **Override in production** with a strong secret |
| `JWT_EXPIRATION_MS` | `86400000` (24h) | Standard JWT lifetime |
| `JWT_REMEMBER_ME_EXPIRATION_MS` | `2592000000` (30d) | Extended JWT lifetime when `rememberMe: true` |
| `CORS_ALLOWED_ORIGINS` | localhost `3000` / `5173` | Comma-separated allowed origins |
| `CERT_PAYMENT_REQUIRED` | `true` | Require payment before certificate issuance |
| `CERT_FEE_AMOUNT` | `499.00` | Fallback certification fee |
| `CERT_FEE_CURRENCY` | `INR` | Currency code |
| `PASSWORD_RESET_EXPIRATION_MINUTES` | `30` | Password reset token TTL |

### Frontend (`apps/web/.env.local`)
| Variable | Example | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api/v1` | Base URL for backend API requests |

---

## Local Setup & Running

### 1. Prerequisites
- **Java 21** (JDK 21+)
- **Node.js 20+** and `npm`
- **PostgreSQL** running on port `5432`

### 2. Create Database
```sql
CREATE DATABASE skillenv_db;
```

### 3. Run the Backend (`service/api`)
```powershell
cd service\api
# Configure service\api\.env with DB_URL, DB_USERNAME, DB_PASSWORD (and JWT_SECRET)
.\mvnw.cmd spring-boot:run
```
- API starts at **`http://localhost:8080`**.
- Flyway automatically applies `V1__initial_schema.sql` and `V2__full_platform_schema.sql` (including seed data).
- Verify: `GET http://localhost:8080/api/v1/health`

### 4. Run Backend Build & Tests
```powershell
cd service\api
.\mvnw.cmd compile
.\mvnw.cmd test -Dtest=JwtAndConverterTests
# Full Spring Boot context test (requires running PostgreSQL):
.\mvnw.cmd test
```

### 5. Run the Frontend (`apps/web`)
```powershell
cd apps\web
npm install
npm run dev
```
- App starts at **`http://localhost:3000`**.

---

## Frontend–Backend Integration Notes

The frontend (`apps/web`) is now connected directly to the Spring Boot API (`service/api`) using `NEXT_PUBLIC_API_URL` (`http://localhost:8080/api/v1`):

- **Shared API Client (`lib/api.ts`)** — Configured `axios` instance with Bearer JWT request interceptor, 401 session cleanup, and consistent `getApiErrorMessage()` error extraction.
- **Auth & Providers (`lib/auth.ts`, `components/providers/auth-provider.tsx`)** — Token/user storage, auth API helpers, React Context (`useAuth()`), and TanStack Query provider.
- **Typed Platform API (`lib/platform-api.ts` & `types/internship.ts`)** — Full TypeScript contracts matching every backend DTO.
- **Route Protection (`components/dashboard/dashboard-guard.tsx`)** — Guards all `/dashboard/**` routes and redirects unauthenticated visitors to `/auth/login`.
- **Fixed Links & New Pages** — Updated navbar/hero/CTA/footer links to `/internship`, `/auth/login`, `/auth/register`, and `/verify`, and added `/internships/[id]`, `/verify`, and `/dashboard/settings`.

### Remaining Follow-Ups
1. **Unimplemented Support Pages:** Footer links reference `/faq`, `/contact`, `/privacy`, and `/terms` (no `page.tsx` yet).
2. **Legacy Unused Scaffold Files:** `components/sections/stats-section.tsx` and `components/dashboard/{current-internship,dashboard-header,milestone-progress,stat-card,task-list}.tsx` are still empty placeholders; `apps/web/data/*.ts` remain as reference seed data.
3. **Production Integrations:**
   - Email delivery for `/api/v1/auth/forgot-password` (currently returns `resetTokenPreview` for local testing — remove preview before production).
   - Real payment gateway (e.g., Razorpay/Stripe) replacing the sandbox `/api/v1/billing/checkout` + `/confirm` flow.
   - AI project evaluator service for `/api/v1/projects/{id}/evaluation`.
   - Server-side PDF generator (optional upgrade over the downloadable printable HTML certificate).
   - Override `JWT_SECRET` with a strong production secret.
