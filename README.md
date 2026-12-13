# CareerHub — Job & Internship Portal

CareerHub is a full-stack career portal where candidates can find jobs and internships, save listings, apply, build resumes, access preparation resources, and book mentorship sessions. Recruiters can post opportunities after admin verification, and admins manage users, jobs, resources, and recruiter approvals.

**Stack:** React + Vite frontend · Node.js + Express + MongoDB (Mongoose) backend · JWT cookie authentication.

---

## Features

### Candidate

- Sign up / log in and manage a detailed profile.
- Browse jobs and internships with search, filters, sorting, and pagination.
- Save/unsave jobs and view saved listings.
- Apply with name, email, phone, resume link, college, degree, and study years.
- Track applications and statuses in Profile → My Activity and Application History.
- Build and save a structured resume with multiple templates.
- Browse resources: DSA sheets, notes, interview PDFs, roadmaps, playlists, OA questions.
- Browse mentors and book demo-paid mentorship sessions.

### Recruiter

- Sign up / log in as a recruiter.
- New recruiter accounts start as **pending** and need admin approval.
- Post, update, and delete job/internship listings after approval.
- Access a recruiter dashboard endpoint.

### Admin

- View platform statistics: users, recruiters, jobs, internships, applications, resources, experts.
- Search/filter users; activate or deactivate accounts.
- View, edit, and delete any job listing.
- Search/filter all resources.
- Review recruiters and approve/reject verification.

### Platform

- Role-based access for candidate, recruiter, and admin.
- HttpOnly JWT session cookies.
- Prepared resource uploads (PDF/DOC/ZIP/images).
- Sample jobs, resources, mentors, bookings, and applications for demos.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Lucide icons, plain/precompiled CSS |
| Backend | Node.js, Express 5, Mongoose 9 |
| Database | MongoDB Atlas or local MongoDB; optional `mongodb-memory-server` |
| Auth | JWT (`jsonwebtoken`), bcryptjs, HttpOnly cookies |
| Uploads | Multer (disk storage) |
| Tooling | dotenv, cors, cookie-parser, nodemon |

> `Backend` is CommonJS. `Backend/features/package.json` is `type: module`, so job/resource/mentorship code is ESM and loaded dynamically by `server.js`.

---

## Architecture

```text
React SPA (localhost:5173)
        │  fetch with credentials: "include"
        ▼
Express API (localhost:5000)
        │
        ├── CORS + JSON + cookies
        ├── /uploads            static uploaded files
        │
        ├── /api/auth           signup, login, me, logout
        ├── /api/candidate      candidate profile/home
        ├── /api/recruiter      recruiter dashboard
        ├── /api/admin          admin dashboard & management
        ├── /api/resume         resume read/save
        ├── /api/jobs           listings, saves, applications, alerts
        ├── /api/resources      Prep Zone resources
        ├── /api/experts        mentor directory
        └── /api/bookings       mentorship bookings
                 │
                 ▼
        Mongoose models → MongoDB
```

**Request flow**

1. `server.js` loads `.env`, enables CORS/JSON/cookies, mounts routes, connects the database, and starts the server.
2. Auth routes verify credentials and set a signed `token` cookie.
3. Protected routes verify the JWT, load the user, and check the role.
4. Feature controllers use MongoDB when connected; otherwise they fall back to in-memory demo data.

**Folder layout**

```text
Final-Job-Portal/
├── my-react-app/          # React frontend
│   └── src/
│       ├── api.js         # root API client
│       ├── integrated/    # jobs/resources pages, services, components
│       └── mentorship/    # mentor pages + API client
└── Backend/
    ├── server.js          # Express entry point
    ├── db.js              # MongoDB / in-memory connection
    ├── routes/            # auth, candidate, recruiter, admin, resume
    ├── models/            # User, Resume
    ├── middleware/        # requireAuth, requireRole
    ├── scripts/           # createAdmin.js
    └── features/
        ├── src/           # jobs/resources routes/models/controllers/seed
        └── mentorship/    # experts, bookings, membership models/services
```

---

## Getting Started

### Backend

```powershell
cd Backend
npm install
npm run dev
```

Create `Backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/job-portal-new
USE_IN_MEMORY_DB=false
JWT_SECRET=your-long-random-secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
ADMIN_PASSWORD=choose-a-strong-password
```

- `USE_IN_MEMORY_DB=true` starts an ephemeral MongoDB (data resets on restart).
- `JWT_SECRET` is required; startup aborts without it.
- API runs at `http://localhost:5000` (`GET /` returns a health message).

### Frontend

```powershell
cd my-react-app
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and calls `http://localhost:5000` by default. Override with `VITE_API_URL` if needed.

### Create an admin

Public signup only creates candidates/recruiters.

```powershell
cd Backend
$env:ADMIN_PASSWORD = "choose-a-strong-password"
npm run create:admin -- --name "Platform Admin" --email "admin@example.com" --college "CareerHub" --dob "1990-01-01"
```

---

## Authentication & Roles

| Item | Detail |
| --- | --- |
| Password storage | bcrypt hash, cost 12 |
| Token payload | `{ userId, role }` |
| Token expiry | 7 days |
| Cookie | `token`, HttpOnly, SameSite=Lax, Secure in production |
| Roles | `candidate`, `recruiter`, `admin` |
| Signup roles | candidate, recruiter only |
| Login | Requires matching role; role mismatch returns `403` |
| Deactivated accounts | Blocked on login and all authenticated requests |

**Middleware**

- `requireAuth` / `requireRole` — legacy CommonJS routes (cookie only).
- `protect` / `authorize` — job/resource routes (cookie or Bearer token).
- `authenticateUser` / `requireCandidate` — mentorship routes.

---

## API Overview

**Base URL:** `http://localhost:5000`

- Legacy routes (`auth`, `candidate`, `recruiter`, `admin`, `resume`) return `{ message, user }`.
- Feature routes (`jobs`, `resources`, `experts`, `bookings`) return `{ success, message, data }`.

### Auth — `/api/auth`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/signup` | Public | Create candidate/recruiter; sets cookie |
| POST | `/login` | Public | Log in with email, password, role |
| GET | `/me` | Any session | Current user |
| POST | `/logout` | Public | Clear session cookie |

### Candidate — `/api/candidate`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/profile` | Candidate | Read profile |
| PATCH | `/profile` | Candidate | Update contact, education, headline, summary, experience |
| GET | `/home` | Candidate | Candidate home stats |

### Recruiter — `/api/recruiter`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/dashboard` | Recruiter | Dashboard data |

### Admin — `/api/admin`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/dashboard` | Admin | Platform counts + recent activity |
| GET | `/users` | Admin | Search/filter users by role/status |
| PATCH | `/users/:id/status` | Admin | Activate/deactivate user |
| GET | `/jobs` | Admin | List/search all jobs |
| PUT | `/jobs/:id` | Admin | Edit a job |
| DELETE | `/jobs/:id` | Admin | Delete a job |
| GET | `/resources` | Admin | List/search resources |
| GET | `/recruiters` | Admin | Filter by verification status |
| PATCH | `/recruiters/:id/verification` | Admin | Approve/reject recruiter |

### Resume — `/api/resume`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/` | Candidate | Read resume (`null` if none) |
| POST | `/` | Candidate | Create/update resume |
| PUT | `/` | Candidate | Create/update resume (same upsert) |

Resume fields: template, personal details, summary, education, experience, projects, skills, certifications, achievements.

### Jobs — `/api/jobs`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/` | Public | List jobs/internships with search, filters, sort, pagination |
| GET | `/:id` | Public | Job detail |
| POST | `/` | Recruiter (approved) / Admin | Create listing |
| PUT | `/:id` | Recruiter / Admin | Update listing |
| DELETE | `/:id` | Recruiter / Admin | Delete listing |
| POST | `/:id/save` | Candidate | Toggle saved job |
| GET | `/saved` | Candidate | Saved jobs |
| POST | `/:id/apply` | Candidate | Apply (duplicate applications blocked) |
| GET | `/applications` | Candidate | Application history with populated job |
| GET | `/alerts` | Candidate | List job alerts |
| POST | `/alerts` | Candidate | Create job alert |
| DELETE | `/alerts/:id` | Candidate | Delete alert |

Job list query params: `search`, `category`, `employmentType`, `workMode`, `location`, `sort`, `page`, `limit`.

### Resources — `/api/resources`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/` | Public | List approved resources with filters |
| GET | `/:id` | Public | Resource detail |
| POST | `/` | Any session | Share resource (multipart file or link) |
| DELETE | `/:id` | Owner / Admin | Delete resource |
| POST | `/:id/like` | Any session | Increment likes |

### Experts — `/api/experts`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/` | Public | Mentor directory |
| GET | `/:id` | Public | Mentor detail |
| GET | `/:id/availability` | Public | Available slots |

### Bookings — `/api/bookings`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/` | Candidate | Book a mentorship session |

Booking validates the expert, service, slot, phone, and slot conflicts; creates a demo-paid confirmed booking.

### Root / Static

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/` | Public | Health message |
| GET | `/uploads/:filename` | Public | Uploaded files |

> Implemented but not mounted: `/api/bookings/my`, booking cancel/reschedule, membership application APIs, and `/api/interview-experiences` (frontend service exists but uses local data).

---

## Database

**Connection:** `MONGO_URI` in normal mode; `USE_IN_MEMORY_DB=true` starts `mongodb-memory-server`. If MongoDB disconnects, job/resource/mentorship controllers fall back to in-memory demo arrays (non-persistent).

### Collections

| Collection | Model | Purpose | Key fields |
| --- | --- | --- | --- |
| `users` | User | Candidates, recruiters, admins | name, email (unique), college, dob, phone, headline, summary, degree, current title/org, password hash, role, isActive, recruiterVerificationStatus |
| `resumes` | Resume | One resume per candidate | candidate (unique ref User), template, personal info, summary, education[], experience[], projects[], skills[], certifications[], achievements[] |
| `jobs` | Job | Jobs and internships | title, companyName, category, location, workMode, employmentType, experienceLevel, stipendOrSalary, skills, eligibility, description, responsibilities, qualifications, benefits, deadline, postedByRecruiter, status, timestamps |
| `savedjobs` | SavedJob | Candidate ↔ job saves | userId, jobId (ref Job), savedAt; unique `{userId, jobId}` |
| `jobapplications` | JobApplication | Applications | userId, jobId, fullName, email, phone, resumeUrl, collegeName, degree, startYear, endYear, coverLetter, portfolioUrl, status, appliedAt; unique `{userId, jobId}` |
| `jobalerts` | JobAlert | Saved search alerts | userId, title, role, category, location, workMode, employmentType, skills[], minStipend, isActive |
| `resources` | Resource | Prep Zone resources | title, description, category (6 enums), tags[], resourceType, externalUrl, fileUrl/fileName/fileSize, contributorId/Name, badge, downloadsCount, likesCount, status |
| `experts` | Expert | Mentor directory | userId (optional), name, designation, company, avatarUrl, experienceYears, domain, skills[], bio, about[], rating, reviewCount, featured, isApproved, isActive, services[], availableSlots[], reviews[] |
| `bookings` | Booking | Mentorship sessions | bookingReference (unique), student (ref User), studentName/Email/Phone, targetRole, expert (ref Expert), expert snapshot, serviceType, date, time, duration, priceINR, status, demo payment fields, meetingLink |
| `membershipapplications` | MembershipApplication | Mentor applications (model only, no routes) | applicationReference (unique), applicant (ref User), personal/professional details, domain, servicesOffered[], LinkedIn/GitHub, resume path, motivation, status, reviewer, review notes |

### Relationships

```text
User 1 ── 1 Resume
User 1 ── * SavedJob, JobApplication, JobAlert, Booking, Expert (optional), Resource
Job  1 ── * SavedJob, JobApplication
Expert 1 ─ * Booking
```

### Important indexes

- Unique: user email, resume candidate, `savedjobs {userId, jobId}`, `jobapplications {userId, jobId}`, booking reference, membership reference.
- Job text search: title, company, skills, description.
- Resource text search: title, description, tags.
- Expert text search: name, company, designation, skills.
- Booking slot conflict: `{ expert, date, time, status }`.

### Main enums

| Field | Values |
| --- | --- |
| User role | candidate, recruiter, admin |
| Recruiter verification | pending, approved, rejected |
| Work mode | Remote, Hybrid, On-site, Work from Home |
| Employment type | Internship, Full-time, Part-time, Contract |
| Job status | Active, Closed |
| Application status | Applied, Under Review, Shortlisted, Interview, Rejected, Accepted |
| Resource category | DSA Sheets, Study Notes, Interview Preparation PDFs, Learning Roadmaps, YouTube Playlists, Previous OA Questions |
| Resource type | external_link, pdf, document, youtube_playlist |
| Resource status | Approved, Pending, Rejected |
| Expert domain | Software Engineering, Cloud & DevOps, AI & Machine Learning, Product Management, UI/UX Design |
| Expert service | Mock Interview, Career Guidance, Resume Review, Advanced Technical Interview |
| Booking status | confirmed, completed, cancelled, rescheduled |
| Payment status | Paid (Demo), Pending, Refunded (Demo), Failed (Demo) |

---

## Seed Data

| Data | Count / details |
| --- | --- |
| Jobs | 6 sample jobs/internships |
| Resources | 6, one per category |
| Experts | 6 mentors with services, slots, reviews |
| Bookings | 2 sample bookings |
| Membership applications | 3 sample applications |

- Job/resource mock data lives in `Backend/features/src/seed/mockData.js`.
- Experts auto-seed into MongoDB when `GET /api/experts` finds an empty collection.
- `Backend/features/src/seed/seedData.js` can reseed jobs/resources (uses `MONGODB_URI`).

---

## Uploads

| Setting | Value |
| --- | --- |
| Storage | `Backend/features/uploads` |
| Public URL | `/uploads/<filename>` |
| Max size | 15 MB |
| Types | PDF, DOC, DOCX, TXT, ZIP, PNG, JPG, JPEG |

Used by `POST /api/resources`; resumes are JSON and job applications use a resume URL.

---

## Frontend Routes

| Path | Access | Page |
| --- | --- | --- |
| `/` | Public | Home |
| `/login`, `/signup` | Guest | Auth |
| `/jobs`, `/internships` | Public | Listings |
| `/resources`, `/prepzone` | Public | Resources |
| `/articles` | Public | Interview experiences (local data) |
| `/mentorship` | Public | Mentors |
| `/mentorship/:id/book` | Candidate | Booking |
| `/saved-jobs`, `/applications` | Candidate | Saved/application history |
| `/profile`, `/resume-builder` | Candidate | Profile, resume |
| `/recruiter`, `/recruiter/jobs/new` | Recruiter | Dashboard, post job |
| `/admin` | Admin | Admin dashboard |

---

## Limitations

- No automated tests, rate limiting, or CSRF tokens.
- Recruiter job update/delete does not check ownership.
- Application statuses are not updated through any API.
- Resource likes are not deduplicated per user.
- Some booking and membership controller functions are not mounted.
- In-memory fallback data is lost on restart.
- Seed script uses `MONGODB_URI` while the server uses `MONGO_URI`.
- Candidate/recruiter legacy dashboard stats are placeholders.

---

**CareerHub** — React · Express · MongoDB · JWT
