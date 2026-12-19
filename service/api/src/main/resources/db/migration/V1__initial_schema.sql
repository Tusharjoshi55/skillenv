CREATE TABLE IF NOT EXISTS app_health_check (
    id BIGSERIAL PRIMARY KEY,
    application_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO app_health_check (application_name)
VALUES ('Skillenv');