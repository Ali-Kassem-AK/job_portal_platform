# JobPortal — Full-Stack Job Portal & Recruitment Platform

A full-stack recruitment and job-search platform built with **MySQL 8.0**, **Node.js (Express 5)**, and **React 19 (Vite 8)**, featuring database-enforced business rules, Gold Analytics Views, a Light/Dark theme toggle, and a role-aware **Groq AI Recruitment Assistant**.

## Key Features

- **Database-First Architecture (`MySQL 8.0`)**: 63-table normalized schema with triggers, stored procedures (`sp_submit_application`, `sp_change_application_status`), 4 operational views, and 6 Gold Analytics views (`v_gold_*`).
- **Role-Based Workflows**:
  - **Job Seekers**: Browse and filter open jobs, view full job details, apply with screening questions, save/bookmark jobs, track application status history, and view personal funnel analytics.
  - **Employers & Recruiters**: Post new jobs (full-time, part-time, contract, internship, volunteering), manage hiring pipelines across all stages, review candidates with match scores, and monitor company/job conversion analytics.
- **Role-Aware AI Assistant (`JobPortal AI`)**: Floating chatbox powered by Groq (`qwen/qwen3.8-27b`) that queries live database views safely (read-only) for guests, job seekers, and employers without fabricating listings.
- **Modern Light & Dark UI**: Clean light-blue default interface with a persistent top-right Light/Dark mode toggle.

## Project Structure

> **Note:** Both the backend and frontend live in nested folders (`backend/backend` and `frontend/frontend`).

```text
job_portal_platform/
├── database/
│   ├── job_portal_Final.sql      # Full schema, triggers, procedures, seed data & all 10 views
│   └── gold_views.sql            # Standalone Gold Views script (for existing DB upgrades)
├── backend/
│   └── backend/                  # Express 5 API + MySQL2 + Groq AI routes + smoke tests
├── frontend/
│   └── frontend/                 # React 19 + React Router 7 + Vite 8 web app
└── docs/                         # ERD, relational mapping, normalization & DB specification PDFs
```

## Prerequisites

- **MySQL 8.0+** (with MySQL Workbench or `mysql` CLI)
- **Node.js 20.19+** and **npm** *(required by Vite 8)*
- **Groq API Key** *(optional — only needed to enable the AI chatbox; free keys are available at [console.groq.com](https://www.google.com/search?q=https%3A%2F%2Fconsole.groq.com))*

---

## Quick Start (5 Minutes)

### 1. Clone the repository

```bash
git clone https://github.com/Ali-Kassem-AK/job_portal_platform.git
cd job_portal_platform
```

### 2. Import the database

Open **MySQL Workbench** (or your MySQL CLI) and run:

```text
database/job_portal_Final.sql
```

This creates the `job_portal` database, all 63 tables, triggers, stored procedures, seed data, and all 10 operational/gold views in one step.

*(Or via CLI: `mysql -u root -p < database/job_portal_Final.sql`)*

### 3. Configure and start the Backend

```bash
cd backend/backend
npm install
```

Create your local `.env` file by copying `.env.example`:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

Open `backend/backend/.env` and set your MySQL password (and optionally your Groq API key):

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=job_portal
FRONTEND_ORIGIN=http://localhost:5173
SESSION_DAYS=7

# Optional: enables the floating JobPortal AI chatbox
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=qwen/qwen3.8-27b
```

Reset the seeded demo account passwords to `Password123!` and start the API server:

```bash
npm run reset-passwords
npm run dev
```

Verify the backend is running at `http://localhost:3000/api/health`.

### 4. Start the Frontend

Open a **second terminal** from the repository root:

```bash
cd frontend/frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:3000`.

### 5. (Optional) Run the Backend Smoke Tests

With the backend and MySQL running, you can verify all 58 API, database rule, and analytics checks:

```bash
cd backend/backend
npm test
```

---

## Demo Accounts

After running `npm run reset-passwords` in Step 3, sign in with any of these seeded accounts using password **`Password123!`**:

| Role | Email |
|---|---|
| **Job Seeker** | `youssef.ibrahim@mail.example.com` |
| **Employer (NileStack)** | `dina.mansour@nilestack.example.com` |
| **Recruiter (NileStack)** | `bassem.lotfy@nilestack.example.com` |
| **Admin** | `karim.elsayed@jobportal.example.com` |

---

## Troubleshooting

- **Frontend fails to start with a `node:util` / `styleText` error**: Upgrade Node.js to **v20.19+** (or Node 22 LTS), which is required by Vite 8.
- **AI Chatbox says "AI assistant is not configured"**: Make sure `GROQ_API_KEY` is saved in `backend/backend/.env` (not `.env.example`) and restart `npm run dev` in the backend terminal. All other portal features work normally without a key.
- **MySQL `caching_sha2_password` error on a remote host**: Add `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` to `backend/backend/.env`.

## Further Documentation

- Backend API endpoints & auth details: `backend/backend/README.md`
- Database specification, ERD, relational mapping & normalization: `docs/`
