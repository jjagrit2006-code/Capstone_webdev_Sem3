# LaunchPad — Job & Internship Portal

A full-stack **Job & Internship Portal** built with React, Tailwind CSS, Node.js, Express, and MongoDB. It supports role-based workflows for **Candidates / Students**, **Employers / Recruiters**, and **Administrators**, with JWT authentication, PDF resume uploads, real-time status notifications, and platform moderation.

---

## Role Workflows

### Candidate (`candidate`)
- Register, log in, update account details/password, and manage a structured profile (headline, skills, education, experience, GitHub/LinkedIn/portfolio links).
- Upload a `.pdf` resume (validated on the server by extension, MIME type, file signature, and size limit) or save an external resume URL.
- Search and filter open jobs and internships by keyword, job type (`Internship`, `Full-Time`, `Part-Time`), work mode (`Remote`, `On-site`, `Hybrid`), location, and required skills with pagination.
- Apply with a cover letter and resume snapshot. Duplicate applications and applications to closed or past-deadline roles are blocked.
- Track application progress (`Applied`, `Shortlisted`, `Interview`, `Rejected`) in **My Applications** and receive notifications on status updates.

### Employer (`employer`)
- Register, log in, and create or update a **Company** profile (`name`, `description`, `website`, `logoUrl`, `location`) with admin-managed verification status.
- Create, edit, open/close, and delete owned job or internship postings.
- Review applicants for owned jobs, inspect full candidate profiles and resumes, update applicant status, and store internal recruiter notes. Updating status automatically triggers a candidate notification.

### Admin (`admin`)
- View platform overview metrics (users, companies, jobs, applications).
- Search users and activate or suspend user accounts (`isActive`).
- Review company profiles and set verification status (`pending`, `verified`, `rejected`).
- Moderate and remove inappropriate or reported job postings.

---

## Tech Stack

- **Frontend:** React 18 (Vite), React Router v6, Tailwind CSS, Axios, Lucide React
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcrypt`, Multer v2, Helmet, CORS, Morgan
- **Database:** MongoDB with Mongoose

---

## Project Structure

```text
job-internship-portal/
├── client/
│   ├── .env.example
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── utils/
└── README.md
```

---

## Database Models (Mongoose)

1. **`User`** — `name`, `email` (unique, lowercase), `passwordHash`, `role` (`candidate | employer | admin`), `isActive`, timestamps.
2. **`CandidateProfile`** — `userId` (unique ref `User`), `headline`, `education[]`, `skills[]`, `experience[]`, `resumeUrl`, `links` (`github`, `linkedin`, `portfolio`), timestamps.
3. **`Company`** — `ownerId` (unique ref `User`), `name`, `description`, `website`, `logoUrl`, `location`, `verificationStatus` (`pending | verified | rejected`), timestamps.
4. **`Job`** — `companyId` (ref `Company`), `postedBy` (ref `User`), `title`, `description`, `type` (`Internship | Full-Time | Part-Time`), `workMode` (`Remote | On-site | Hybrid`), `location`, `compensation`, `skills[]`, `eligibility`, `deadline`, `status` (`open | closed`), timestamps.
5. **`Application`** — `jobId` (ref `Job`), `candidateId` (ref `User`), `resumeSnapshot`, `coverLetter`, `status` (`Applied | Shortlisted | Interview | Rejected`), `recruiterNotes`, `appliedAt`, unique compound index `{ jobId: 1, candidateId: 1 }`, timestamps.
6. **`Notification`** — `userId` (ref `User`), `message`, `type`, `relatedId`, `readAt`, timestamps.

---

## API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a candidate or employer account
- `POST /api/auth/login` — Authenticate and receive a JWT
- `POST /api/auth/logout` — Log out
- `GET /api/auth/me` — Get authenticated user details
- `PUT /api/auth/me` — Update account name/email
- `PUT /api/auth/password` — Change password
- `POST /api/auth/forgot-password` — Request password reset instructions

### Candidate (`/api/candidates`)
- `GET /api/candidates/profile` — Get candidate profile
- `PUT /api/candidates/profile` — Update headline, skills, education, experience, links, and resume URL
- `POST /api/candidates/resume` — Upload a `.pdf` resume or save a direct resume URL

### Company (`/api/companies`)
- `GET /api/companies/my-company` — Get the authenticated employer's company
- `POST /api/companies` — Create a company profile
- `PUT /api/companies/:id` — Update owned company profile
- `GET /api/companies/:id` — Public company details

### Jobs (`/api/jobs`)
- `GET /api/jobs` — Search and filter jobs (`search`, `type`, `workMode`, `location`, `skill`, `status`, `page`, `limit`)
- `GET /api/jobs/overview` — Public platform overview counts
- `GET /api/jobs/mine` — List jobs owned by the authenticated employer
- `GET /api/jobs/:id` — Job details (includes `hasApplied` when signed in as candidate)
- `POST /api/jobs` — Create job/internship (employer with company profile)
- `PUT /api/jobs/:id` — Update job (owner or admin)
- `DELETE /api/jobs/:id` — Delete job (owner or admin)

### Applications (`/api/jobs` & `/api/applications`)
- `POST /api/jobs/:id/apply` — Apply to a job (candidate only)
- `GET /api/applications/my-applications` — List candidate's applications
- `GET /api/jobs/:id/applicants` — List applicants & profiles for an owned job (employer or admin)
- `PATCH /api/applications/:id/status` — Update application status & recruiter notes (generates candidate notification)

### Notifications (`/api/notifications`)
- `GET /api/notifications` — List notifications and unread count
- `PATCH /api/notifications/:id/read` — Mark notification as read
- `PATCH /api/notifications/read-all` — Mark all notifications as read

### Admin (`/api/admin`)
- `GET /api/admin/stats` — Platform summary counts
- `GET /api/admin/users` — List users
- `PATCH /api/admin/users/:id/status` — Activate or suspend a user
- `GET /api/admin/companies` — List companies
- `PATCH /api/admin/companies/:id/verify` — Verify or reject a company
- `GET /api/admin/jobs` — List all platform jobs
- `DELETE /api/admin/jobs/:id` — Remove a job posting

---

## Setup & Local Development

### 1. Environment Variables

**Server (`server/.env.example`)**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/job_internship_portal
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_RESUME_SIZE_MB=5
```

**Client (`client/.env.example`)**
```env
VITE_API_URL=http://localhost:5000/api
```

Create `.env` files from the examples:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `MONGO_URI` and `JWT_SECRET` in `server/.env` as needed.

### 2. Install Dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 3. Seed Sample Data

Make sure MongoDB is running and `server/.env` is configured, then run:
```bash
cd server
npm run seed
```

### 4. Run Locally

Start the backend API:
```bash
cd server
npm run dev
```

*(Quick demo without installing MongoDB locally: run `npm run dev:memory` in `server/` instead of `npm run seed` + `npm run dev`. It launches an in-memory MongoDB instance with the sample seed data loaded automatically.)*

Start the frontend dev server in a separate terminal:
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Demo Login Credentials

After running `npm run seed`, you can sign in with:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@portal.com` | `Admin@123` |
| **Employer** | `recruiter@techcorp.com` | `Employer@123` |
| **Candidate** | `student@college.edu` | `Candidate@123` |
