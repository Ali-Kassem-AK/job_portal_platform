# Job Portal – Backend API

Node.js + Express + MySQL 8. The database already enforces the business rules (triggers and
stored procedures), so this API is thin: it authenticates, authorises, runs plain SQL (including
operational and gold analytics views) and calls `sp_submit_application` / `sp_change_application_status`.
Database errors raised by those rules (`SIGNAL SQLSTATE '45000'`) are returned to the client as 4xx JSON errors.

## Setup

1. Load `database/job_portal_Final.sql` into MySQL (it drops and recreates the `job_portal` database, including all 4 operational views and 6 gold analytics views). If you already imported an earlier SQL file, run only `database/gold_views.sql` to add the gold views without wiping data.
2. `cd backend/backend && npm install`
3. `cp .env.example .env` and set `DB_USER` / `DB_PASSWORD`.
4. `npm run reset-passwords` (dev only) – the generated data has random password hashes, this gives
   every account the password `Password123!`.
5. `npm run dev` → http://localhost:3000/api/health
6. `npm test` – end-to-end checks against the real database (it creates a few extra rows and
   resets the password of three demo accounts).

Sample logins (password `Password123!` after step 4):

| Role | E-mail |
|---|---|
| Job seeker | youssef.ibrahim@mail.example.com |
| Employer (NileStack) | dina.mansour@nilestack.example.com |
| Recruiter (NileStack) | bassem.lotfy@nilestack.example.com |
| Admin | karim.elsayed@jobportal.example.com |

Troubleshooting: if MySQL 8 reports `caching_sha2_password` / public key errors on a non-local host,
set `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` in `.env` (localhost is allowed automatically).

## Authentication

`POST /api/auth/login` returns a random opaque token. Only its SHA-256 hash is stored in
`User_Sessions`, so logout really invalidates it. Send it as `Authorization: Bearer <token>`.
Sessions last `SESSION_DAYS` (default 7).

## Endpoints (phase 1 + analytics views)

| Method & path | Who | What |
|---|---|---|
| POST `/api/auth/register` | public | `role: "seeker"` or `"employer"` (+ `company`) |
| POST `/api/auth/login`, `/logout` · GET `/api/auth/me` | | session handling |
| GET `/api/lookups` | public | categories, job types, skills, cities, … for forms/filters |
| GET `/api/jobs` | public | search: `q, category_id, job_type_id, experience_level_id, work_mode, city_id, skill_id, min_salary, page, limit` |
| GET `/api/jobs/:id` | public | full detail (+ `myApplication`, `saved` when signed in as seeker) |
| POST `/api/jobs` | employer/recruiter | create draft or published job with skills, locations, benefits, questions (+ `internship` / `volunteer` details for those job types) |
| PATCH `/api/jobs/:id/status` | employer/recruiter | publish / close / archive |
| POST `/api/applications` | seeker | apply (answers screening questions) |
| GET `/api/applications/mine` | seeker | my applications |
| GET `/api/applications/:id` | applicant or employer | details, history, answers, interviews, offers |
| PATCH `/api/applications/:id/status` | employer (or applicant: Withdrawn) | move through the pipeline |
| POST `/api/applications/:id/withdraw` | seeker | withdraw |
| GET `/api/employer/companies`, `/jobs`, `/jobs/:id/applications` | employer/recruiter | dashboard + pipeline (uses `v_job_conversion` & `v_application_pipeline`) |
| GET `/api/analytics/overview`, `/categories`, `/skills` | public | platform KPIs, category demand & skill demand (`v_gold_platform_overview`, `v_gold_category_demand`, `v_gold_skill_demand`) |
| GET `/api/analytics/employer`, `/employer/jobs/:id` | employer/recruiter | company hiring summary & per-job funnel (`v_gold_company_hiring_summary`, `v_gold_employer_job_performance`) |
| GET `/api/analytics/seeker` | seeker | personal application funnel & match stats (`v_gold_seeker_activity`) |
| GET/PUT `/api/profile` · PUT/DELETE `/api/profile/skills/:id` · POST/DELETE `/api/profile/educations`, `/experiences` · POST `/api/profile/resumes` | seeker | profile |
| GET/POST/DELETE `/api/saved` | seeker | bookmarks |
| GET `/api/notifications` · PATCH `/:id/read` · POST `/read-all` | signed in | notifications |

## Not built yet (phase 2)

Scheduling interviews and panelist feedback, issuing/answering offers, subscriptions and payments,
support tickets, admin screens, real file upload for résumés (only file metadata is stored today).
The tables, triggers and rules for all of these already exist in the database.
