# 🎓 Cainta Scholarship Management System
> Web-Based Scholarship Management with Supabase + Netlify
> Municipality of Cainta, Rizal — STI College Ortigas-Cainta Capstone 2025–2026

---

## 📁 Project Structure

```
cainta_scholarship/
├── index.html                    ← Root redirect to student portal
├── login.html                    ← Staff login
├── netlify.toml                  ← Netlify deployment config
├── supabase_schema.sql           ← Run this in Supabase SQL Editor
│
├── css/
│   └── style.css                 ← Shared stylesheet (all pages)
│
├── js/
│   ├── config.js                 ← Supabase client + shared utilities
│   ├── sidebar.js                ← Staff sidebar builder
│   ├── student-sidebar.js        ← Student sidebar builder
│   ├── chatbot.js                ← AI chatbot widget (Groq API)
│   └── doc-validator.js          ← Document AI validation (Groq Vision)
│
├── admin/
│   ├── dashboard.html
│   ├── scholars.html
│   ├── archived-scholars.html
│   ├── applications.html         ← With partial resubmit support
│   ├── disbursements.html
│   ├── exams.html                ← Exam scheduling + results
│   ├── renewals.html
│   ├── reports.html
│   ├── users.html
│   └── accounts.html             ← Deactivate/reactivate students
│
├── officer/
│   ├── applications.html
│   ├── exams.html
│   └── renewals.html
│
├── cashier/
│   ├── dashboard.html            ← Scholar lookup + release
│   └── disbursements.html
│
└── student/
    ├── login.html
    ├── register.html
    ├── dashboard.html
    ├── apply.html                ← Full form + resubmit mode
    ├── status.html               ← Application timeline
    ├── disbursements.html
    └── renewal.html              ← Semester renewal (docs only)
```

---

## 🚀 Deployment Guide

### Step 1 — Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Name it `cainta_scholarship`, set a database password
3. Wait for the project to initialize (~1 minute)

### Step 2 — Set Up the Database

1. In Supabase dashboard → **SQL Editor** → **New Query**
2. Open `supabase_schema.sql` from this project
3. Paste the entire contents → click **Run**
4. You should see: *"Success. No rows returned."*

### Step 3 — Get Your Supabase Credentials

1. In Supabase → **Project Settings** → **API**
2. Copy:
   - **Project URL** → e.g. `https://xxxxxxxxxxxx.supabase.co`
   - **anon / public key** → starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### Step 4 — Update `js/config.js`

Open `js/config.js` and replace the placeholder values:
```javascript
const SUPABASE_URL      = 'https://YOUR-PROJECT-ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY-HERE';
```

### Step 5 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — Cainta Scholarship System"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cainta-scholarship.git
git push -u origin main
```

### Step 6 — Deploy to Netlify

**Option A — Netlify UI (Easiest)**
1. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**
2. Connect your GitHub account → select the repository
3. Build settings: leave blank (static site, no build command needed)
4. Click **Deploy Site**
5. Your site will be live at: `https://YOUR-SITE-NAME.netlify.app`

**Option B — Netlify CLI**
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir .
```

---

## 🔐 Default Login Credentials

### Staff Portal (`/login.html`)
| Field    | Value      |
|----------|------------|
| Username | `admin`    |
| Password | `password` |

> ⚠️ **Change the admin password immediately after first login** via Users → Edit User.

---

## 👥 User Roles & Access

| Role        | Portal                       | Key Permissions |
|-------------|------------------------------|-----------------|
| **Student** | `/student/`                  | Register, Apply, Track status, View disbursements, Renewal |
| **Admin**   | `/admin/`                    | Full access: scholars, applications, disbursements, exams, reports, users, accounts |
| **Officer** | `/officer/`                  | Review applications, Verify documents, Exam scheduling, Renewals |
| **Cashier** | `/cashier/`                  | Scholar lookup, Release allowances, View transactions |

---

## ✨ Features

### Document Validation (AI-Powered)
- Uses **Groq Vision API** (llama-4-scout) to analyze uploaded images
- Checks if the document is genuine and matches the expected type
- Results: ✅ Valid / ⚠ Needs Review / ❌ Possibly Invalid
- **Warning shown but submission NOT blocked** — officer does final verification
- PDF files are automatically flagged for manual officer review

### Partial Resubmission (Incomplete Applications)
- When officer marks application **Incomplete**, they select *which specific documents* are missing
- Student sees ONLY those document upload boxes
- Personal info, family info, school info — all already saved, no re-entry needed
- Application resets to **Pending** for re-review after resubmission

### Exam Scheduling
- Create exam schedules with date, time, venue, and max slots
- Bulk-assign pending applicants via checkbox
- Record pass/fail results with optional scores
- Passed → application auto-approved; Failed → auto-rejected

### Scholarship Renewal
- Active scholars apply for renewal each new semester
- Only uploads 3 documents (grade slip, receipt, enrollment form)
- School, course, and year level can be updated
- Admin/Officer reviews and approves → scholar record auto-updated

### Account Management
- Admin can deactivate student accounts with a reason
- Accounts inactive for 365+ days are flagged automatically
- Bulk auto-deactivate flagged accounts in one click
- Full reactivation support

### AI Chatbot
- Available on all pages (student and staff)
- English and Filipino language support
- Context-aware: different system prompts for student vs staff
- Powered by Groq `llama-3.1-8b-instant`

---

## 🛠 Technologies

| Layer      | Technology |
|------------|-----------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript |
| Database   | Supabase (PostgreSQL) |
| Auth       | Custom SHA-256 hash (sessionStorage) |
| AI Chatbot | Groq API (llama-3.1-8b-instant) |
| Doc Validation | Groq Vision API (llama-4-scout-17b) |
| Hosting    | Netlify (free tier) |

---

## 👨‍💻 Team Members

| Name                  | Role              |
|-----------------------|-------------------|
| Diaz, Nathaniel       | Developer         |
| Esteban, Chezter John | Research / Papers |
| Lobramonte, Jazzel    | Research / Papers |
| Villar, James Brian   | Developer         |

**Adviser:** Mr. Guerrero, Norman
**Institution:** STI College Ortigas-Cainta
**Program:** Bachelor of Science in Information Technology
**Capstone Project:** 2025–2026
