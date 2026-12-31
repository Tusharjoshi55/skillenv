-- =============================================================================
-- V3: Google Sign-In, UPI/Google Pay QR Payments, Offer Letters,
--     Video Courses, GitHub Repo Analysis, and 50k-user Performance Indexes
-- =============================================================================

-- 1. Google Sign-In fields on users
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS google_sub VARCHAR(120) UNIQUE,
    ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(500),
    ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(30) NOT NULL DEFAULT 'LOCAL';

-- 2. Allow payments before enrollment (user selects course -> pays -> auto-enroll + offer letter)
ALTER TABLE payments
    ALTER COLUMN enrollment_id DROP NOT NULL;

ALTER TABLE payments
    ADD COLUMN IF NOT EXISTS internship_id BIGINT REFERENCES internships(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS upi_utr VARCHAR(64),
    ADD COLUMN IF NOT EXISTS payer_name VARCHAR(120),
    ADD COLUMN IF NOT EXISTS payment_note VARCHAR(500),
    ADD COLUMN IF NOT EXISTS qr_payload TEXT,
    ADD COLUMN IF NOT EXISTS verified_by BIGINT REFERENCES users(id),
    ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS rejection_reason VARCHAR(500);

-- Backfill internship_id on any existing payments
UPDATE payments p
SET internship_id = e.internship_id
FROM enrollments e
WHERE p.enrollment_id = e.id AND p.internship_id IS NULL;

-- 3. Offer Letters table
CREATE TABLE IF NOT EXISTS offer_letters (
    id BIGSERIAL PRIMARY KEY,
    offer_code VARCHAR(64) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    enrollment_id BIGINT NOT NULL UNIQUE REFERENCES enrollments(id) ON DELETE CASCADE,
    student_name VARCHAR(120) NOT NULL,
    internship_name VARCHAR(150) NOT NULL,
    domain VARCHAR(120) NOT NULL,
    duration_label VARCHAR(60) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Video Courses table (managed from Admin Dashboard)
CREATE TABLE IF NOT EXISTS video_courses (
    id BIGSERIAL PRIMARY KEY,
    internship_id BIGINT NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
    module_order INTEGER NOT NULL DEFAULT 1,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    video_url VARCHAR(600) NOT NULL,
    thumbnail_url VARCHAR(600),
    duration_label VARCHAR(40) NOT NULL DEFAULT '15 min',
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. GitHub Analysis fields on project_submissions & certificates
ALTER TABLE project_submissions
    ADD COLUMN IF NOT EXISTS github_analysis_status VARCHAR(40) NOT NULL DEFAULT 'NOT_RUN',
    ADD COLUMN IF NOT EXISTS github_analysis_score INTEGER,
    ADD COLUMN IF NOT EXISTS github_analysis_summary TEXT,
    ADD COLUMN IF NOT EXISTS github_analyzed_at TIMESTAMP;

ALTER TABLE certificates
    ADD COLUMN IF NOT EXISTS github_repo_url VARCHAR(500),
    ADD COLUMN IF NOT EXISTS github_score INTEGER;

-- 6. High-scale Performance Indexes (50,000+ users)
CREATE INDEX IF NOT EXISTS idx_users_role_active ON users(role, active);
CREATE INDEX IF NOT EXISTS idx_internships_published_cat_diff ON internships(published, category, difficulty);
CREATE INDEX IF NOT EXISTS idx_curriculum_days_internship_day ON curriculum_days(internship_id, day_number);
CREATE INDEX IF NOT EXISTS idx_tasks_internship_day ON internship_tasks(internship_id, day_number);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_status ON enrollments(user_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_status_created ON payments(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_user_internship ON payments(user_id, internship_id);
CREATE INDEX IF NOT EXISTS idx_offer_letters_user ON offer_letters(user_id);
CREATE INDEX IF NOT EXISTS idx_video_courses_internship_order ON video_courses(internship_id, published, module_order);
CREATE INDEX IF NOT EXISTS idx_task_submissions_status_submitted ON task_submissions(status, submitted_at);
CREATE INDEX IF NOT EXISTS idx_milestone_progress_status_submitted ON milestone_progress(status, submitted_at);
CREATE INDEX IF NOT EXISTS idx_project_submissions_status_submitted ON project_submissions(status, submitted_at);

-- 7. Seed sample video courses for Java Backend Development
INSERT INTO video_courses (internship_id, module_order, title, description, video_url, duration_label, published)
VALUES
    (1, 1, 'Java 21 & JDK Setup Walkthrough',
     'Install JDK 21, configure your IDE, and run your first Java program.',
     'https://www.youtube.com/embed/eIrMbAQSU34', '20 min', TRUE),
    (1, 2, 'Spring Boot REST API Architecture',
     'Learn controller, service, repository layers and DTO design in Spring Boot.',
     'https://www.youtube.com/embed/9SGDpanrc8U', '35 min', TRUE),
    (1, 3, 'PostgreSQL & Flyway Migrations',
     'Connect Spring Data JPA to PostgreSQL and manage schema versions safely with Flyway.',
     'https://www.youtube.com/embed/qw--VYLpxG4', '25 min', TRUE)
ON CONFLICT DO NOTHING;
