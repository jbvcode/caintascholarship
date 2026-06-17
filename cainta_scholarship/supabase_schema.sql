-- ================================================================
-- Cainta Scholarship Management System — Supabase Schema
-- Run this ENTIRE file in Supabase SQL Editor once
-- Project: cainta_scholarship
-- ================================================================

-- ── STUDENTS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  student_id          BIGSERIAL PRIMARY KEY,
  first_name          VARCHAR(50)  NOT NULL,
  last_name           VARCHAR(50)  NOT NULL,
  middle_name         VARCHAR(50),
  email               VARCHAR(100) UNIQUE NOT NULL,
  password_hash       VARCHAR(255) NOT NULL,
  contact_no          VARCHAR(20),
  address             TEXT,
  barangay            VARCHAR(100),
  birthdate           DATE,
  gender              VARCHAR(10),
  is_active           BOOLEAN      DEFAULT TRUE,
  last_login          TIMESTAMPTZ,
  deactivation_reason VARCHAR(255),
  deactivated_at      TIMESTAMPTZ,
  created_at          TIMESTAMPTZ  DEFAULT NOW()
);

-- ── SCHOLARS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS scholars (
  scholar_id     BIGSERIAL PRIMARY KEY,
  first_name     VARCHAR(50)  NOT NULL,
  last_name      VARCHAR(50)  NOT NULL,
  middle_name    VARCHAR(50),
  birthdate      DATE,
  gender         VARCHAR(10),
  address        TEXT,
  barangay       VARCHAR(100),
  contact_no     VARCHAR(20),
  email          VARCHAR(100),
  school         VARCHAR(150),
  course         VARCHAR(100),
  year_level     INT,
  status         VARCHAR(20)  DEFAULT 'active',
  is_archived    BOOLEAN      DEFAULT FALSE,
  archived_at    TIMESTAMPTZ,
  archive_reason VARCHAR(255),
  created_at     TIMESTAMPTZ  DEFAULT NOW()
);

-- ── APPLICATIONS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS applications (
  application_id     BIGSERIAL PRIMARY KEY,
  scholar_id         BIGINT       REFERENCES scholars(scholar_id) ON DELETE CASCADE,
  school_year        VARCHAR(20),
  semester           VARCHAR(5),
  gwa                DECIMAL(4,2),
  monthly_income     DECIMAL(10,2),
  status             VARCHAR(20)  DEFAULT 'pending',
  remarks            TEXT,
  father_name        VARCHAR(100),
  father_occupation  VARCHAR(100),
  mother_name        VARCHAR(100),
  mother_occupation  VARCHAR(100),
  requires_resubmit  BOOLEAN      DEFAULT FALSE,
  resubmit_docs      VARCHAR(255),
  application_type   VARCHAR(20)  DEFAULT 'new',
  submitted_at       TIMESTAMPTZ  DEFAULT NOW()
);

-- ── DOCUMENTS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
  document_id       BIGSERIAL PRIMARY KEY,
  application_id    BIGINT       REFERENCES applications(application_id) ON DELETE CASCADE,
  document_type     VARCHAR(100),
  file_path         VARCHAR(500),
  ocr_text          TEXT,
  validation_status VARCHAR(20)  DEFAULT 'pending',
  validation_notes  VARCHAR(500),
  verified          BOOLEAN      DEFAULT FALSE,
  uploaded_at       TIMESTAMPTZ  DEFAULT NOW()
);

-- ── DISBURSEMENTS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS disbursements (
  disbursement_id BIGSERIAL PRIMARY KEY,
  scholar_id      BIGINT       REFERENCES scholars(scholar_id) ON DELETE CASCADE,
  school_year     VARCHAR(20),
  semester        VARCHAR(5),
  amount          DECIMAL(10,2) NOT NULL,
  status          VARCHAR(20)   DEFAULT 'pending',
  released_by     VARCHAR(100),
  released_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ   DEFAULT NOW()
);

-- ── USERS (Staff) ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  user_id       BIGSERIAL PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  username      VARCHAR(50)  UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20)  NOT NULL CHECK (role IN ('admin','officer','cashier')),
  email         VARCHAR(100),
  is_active     BOOLEAN      DEFAULT TRUE,
  created_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- ── EXAM SCHEDULES ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS exam_schedules (
  exam_id     BIGSERIAL PRIMARY KEY,
  exam_date   DATE         NOT NULL,
  exam_time   TIME         NOT NULL,
  venue       VARCHAR(200) NOT NULL,
  school_year VARCHAR(20),
  semester    VARCHAR(5),
  max_slots   INT          DEFAULT 50,
  notes       TEXT,
  is_active   BOOLEAN      DEFAULT TRUE,
  created_by  BIGINT,
  created_at  TIMESTAMPTZ  DEFAULT NOW()
);

-- ── EXAM APPLICANTS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS exam_applicants (
  ea_id               BIGSERIAL PRIMARY KEY,
  exam_id             BIGINT    REFERENCES exam_schedules(exam_id) ON DELETE CASCADE,
  application_id      BIGINT    REFERENCES applications(application_id) ON DELETE CASCADE,
  student_id          BIGINT,
  result              VARCHAR(20) DEFAULT 'pending',
  score               DECIMAL(5,2),
  remarks             VARCHAR(255),
  result_recorded_at  TIMESTAMPTZ,
  UNIQUE(exam_id, application_id)
);

-- ── RENEWAL APPLICATIONS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS renewal_applications (
  renewal_id     BIGSERIAL PRIMARY KEY,
  scholar_id     BIGINT    REFERENCES scholars(scholar_id) ON DELETE CASCADE,
  student_id     BIGINT,
  school_year    VARCHAR(20),
  semester       VARCHAR(5),
  new_school     VARCHAR(150),
  new_course     VARCHAR(100),
  new_year_level INT,
  gwa            DECIMAL(4,2),
  status         VARCHAR(20) DEFAULT 'pending',
  remarks        TEXT,
  submitted_at   TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at    TIMESTAMPTZ
);

-- ================================================================
-- DEFAULT ADMIN USER
-- Username: admin | Password: password
-- SHA-256 hash of "password":
-- 5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8
-- ================================================================
INSERT INTO users (full_name, username, password_hash, role, email, is_active)
VALUES (
  'Administrator',
  'admin',
  '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
  'admin',
  'admin@cainta.gov.ph',
  TRUE
)
ON CONFLICT (username) DO NOTHING;

-- ================================================================
-- DISABLE ROW LEVEL SECURITY (for development/demo)
-- For production: enable RLS and add appropriate policies
-- ================================================================
ALTER TABLE students           DISABLE ROW LEVEL SECURITY;
ALTER TABLE scholars           DISABLE ROW LEVEL SECURITY;
ALTER TABLE applications       DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents          DISABLE ROW LEVEL SECURITY;
ALTER TABLE disbursements      DISABLE ROW LEVEL SECURITY;
ALTER TABLE users              DISABLE ROW LEVEL SECURITY;
ALTER TABLE exam_schedules     DISABLE ROW LEVEL SECURITY;
ALTER TABLE exam_applicants    DISABLE ROW LEVEL SECURITY;
ALTER TABLE renewal_applications DISABLE ROW LEVEL SECURITY;

-- ================================================================
-- INDEXES for performance
-- ================================================================
CREATE INDEX IF NOT EXISTS idx_scholars_email       ON scholars(email);
CREATE INDEX IF NOT EXISTS idx_scholars_archived    ON scholars(is_archived);
CREATE INDEX IF NOT EXISTS idx_applications_scholar ON applications(scholar_id);
CREATE INDEX IF NOT EXISTS idx_applications_status  ON applications(status);
CREATE INDEX IF NOT EXISTS idx_documents_app        ON documents(application_id);
CREATE INDEX IF NOT EXISTS idx_disbursements_scholar ON disbursements(scholar_id);
CREATE INDEX IF NOT EXISTS idx_students_email       ON students(email);
CREATE INDEX IF NOT EXISTS idx_renewal_scholar      ON renewal_applications(scholar_id);

-- ================================================================
-- Done! All tables, default admin, and indexes are ready.
-- Login with: username=admin / password=password
-- IMPORTANT: Change the admin password immediately after first login.
-- ================================================================
