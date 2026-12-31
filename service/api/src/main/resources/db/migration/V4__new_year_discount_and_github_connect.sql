-- =============================================================================
-- V4: New Year Sale (₹99 certificate fee), One-Time GitHub Connection,
--     Built-in Coding Lab submissions table
-- =============================================================================

-- 1. New Year Sale ₹99 pricing across existing internships
UPDATE internships
SET certification_fee = 99.00,
    price_label = 'New Year Offer: ₹99 (was ₹499)'
WHERE published = TRUE;

-- 2. One-time GitHub connection columns on users
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS github_access_token VARCHAR(500),
    ADD COLUMN IF NOT EXISTS github_connected_at TIMESTAMP;

-- 3. Built-in Coding Lab submissions table
CREATE TABLE IF NOT EXISTS code_submissions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    internship_id BIGINT REFERENCES internships(id) ON DELETE SET NULL,
    repo_name VARCHAR(160) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    language VARCHAR(40) NOT NULL DEFAULT 'java',
    code_content TEXT NOT NULL,
    commit_message VARCHAR(255) NOT NULL,
    push_status VARCHAR(40) NOT NULL DEFAULT 'SAVED_LOCAL',
    github_commit_url VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_code_submissions_user_created ON code_submissions(user_id, created_at DESC);
