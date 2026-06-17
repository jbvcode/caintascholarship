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
