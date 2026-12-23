-- =============================================================================
-- Skillenv Platform Schema (PostgreSQL + Flyway)
-- Designed directly from frontend data contracts in apps/web
-- =============================================================================

-- 1. Identity & Authentication
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'STUDENT',
    terms_accepted BOOLEAN NOT NULL DEFAULT TRUE,
    bio VARCHAR(500),
    github_username VARCHAR(100),
    linkedin_url VARCHAR(255),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(120) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Catalog (Internships)
CREATE TABLE IF NOT EXISTS internships (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(120) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(40) NOT NULL,
    duration_label VARCHAR(50) NOT NULL,
    duration_days INTEGER NOT NULL,
    skills TEXT NOT NULL DEFAULT '[]',
    price_label VARCHAR(150) NOT NULL,
    icon VARCHAR(60) NOT NULL DEFAULT 'Code',
    certification_fee NUMERIC(10, 2) NOT NULL DEFAULT 499.00,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Content (Curriculum Days)
CREATE TABLE IF NOT EXISTS curriculum_days (
    id BIGSERIAL PRIMARY KEY,
    internship_id BIGINT NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    duration_label VARCHAR(60) NOT NULL,
    topics TEXT NOT NULL DEFAULT '[]',
    notes TEXT NOT NULL DEFAULT '[]',
    practical_task TEXT NOT NULL,
    resources TEXT NOT NULL DEFAULT '[]',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_internship_day UNIQUE (internship_id, day_number)
);

-- 4. Internship Enrollments & Daily Progress
CREATE TABLE IF NOT EXISTS enrollments (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    internship_id BIGINT NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    current_day INTEGER NOT NULL DEFAULT 1,
    study_streak_days INTEGER NOT NULL DEFAULT 0,
    last_activity_date DATE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_user_internship UNIQUE (user_id, internship_id)
);

CREATE TABLE IF NOT EXISTS day_progress (
    id BIGSERIAL PRIMARY KEY,
    enrollment_id BIGINT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    curriculum_day_id BIGINT NOT NULL REFERENCES curriculum_days(id) ON DELETE CASCADE,
    completed BOOLEAN NOT NULL DEFAULT TRUE,
    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_enrollment_day UNIQUE (enrollment_id, curriculum_day_id)
);

-- 5. Daily Practical Tasks & Submissions
CREATE TABLE IF NOT EXISTS internship_tasks (
    id BIGSERIAL PRIMARY KEY,
    internship_id BIGINT NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    difficulty VARCHAR(30) NOT NULL,
    duration_label VARCHAR(60) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT NOT NULL DEFAULT '[]',
    submission_type VARCHAR(100) NOT NULL DEFAULT 'GitHub repository URL',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS task_submissions (
    id BIGSERIAL PRIMARY KEY,
    enrollment_id BIGINT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    task_id BIGINT NOT NULL REFERENCES internship_tasks(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    github_url VARCHAR(500),
    notes TEXT,
    review_feedback TEXT,
    submitted_at TIMESTAMP,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_enrollment_task UNIQUE (enrollment_id, task_id)
);

-- 6. Milestones & Student Milestone Progress
CREATE TABLE IF NOT EXISTS milestones (
    id BIGSERIAL PRIMARY KEY,
    internship_id BIGINT NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
    sequence_order INTEGER NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    duration_label VARCHAR(60) NOT NULL,
    required_tasks INTEGER NOT NULL,
    dependencies TEXT NOT NULL DEFAULT '[]',
    requirements TEXT NOT NULL DEFAULT '[]',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_internship_milestone_order UNIQUE (internship_id, sequence_order)
);

CREATE TABLE IF NOT EXISTS milestone_progress (
    id BIGSERIAL PRIMARY KEY,
    enrollment_id BIGINT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    milestone_id BIGINT NOT NULL REFERENCES milestones(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'LOCKED',
    progress_percent INTEGER NOT NULL DEFAULT 0,
    completed_tasks INTEGER NOT NULL DEFAULT 0,
    submission_status VARCHAR(50) NOT NULL DEFAULT 'Not Submitted',
    review_message TEXT,
    submitted_at TIMESTAMP,
    reviewed_at TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_enrollment_milestone UNIQUE (enrollment_id, milestone_id)
);

-- 7. Projects & Submissions
CREATE TABLE IF NOT EXISTS projects (
    id BIGSERIAL PRIMARY KEY,
    internship_id BIGINT NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    domain VARCHAR(120) NOT NULL,
    difficulty VARCHAR(40) NOT NULL,
    duration_label VARCHAR(60) NOT NULL,
    technologies TEXT NOT NULL DEFAULT '[]',
    requirements TEXT NOT NULL DEFAULT '[]',
    deliverables TEXT NOT NULL DEFAULT '[]',
    is_final_project BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS project_submissions (
    id BIGSERIAL PRIMARY KEY,
    enrollment_id BIGINT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    status VARCHAR(40) NOT NULL DEFAULT 'NOT_STARTED',
    github_url VARCHAR(500),
    documentation_url VARCHAR(500),
    notes TEXT,
    review_feedback TEXT,
    ai_evaluation_status VARCHAR(40) NOT NULL DEFAULT 'NOT_AVAILABLE',
    ai_evaluation_summary TEXT,
    submitted_at TIMESTAMP,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_enrollment_project UNIQUE (enrollment_id, project_id)
);

-- 8. Mentor / Admin Reviews
CREATE TABLE IF NOT EXISTS review_records (
    id BIGSERIAL PRIMARY KEY,
    target_type VARCHAR(30) NOT NULL,
    target_submission_id BIGINT NOT NULL,
    reviewer_id BIGINT NOT NULL REFERENCES users(id),
    decision VARCHAR(40) NOT NULL,
    score INTEGER,
    feedback TEXT,
    reviewed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Billing & Payments
CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    enrollment_id BIGINT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    provider VARCHAR(50) NOT NULL DEFAULT 'SANDBOX',
    transaction_ref VARCHAR(120) UNIQUE,
    paid_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Credentials (Certificates)
CREATE TABLE IF NOT EXISTS certificates (
    id BIGSERIAL PRIMARY KEY,
    certificate_id VARCHAR(64) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    enrollment_id BIGINT NOT NULL UNIQUE REFERENCES enrollments(id) ON DELETE CASCADE,
    student_name VARCHAR(120) NOT NULL,
    internship_name VARCHAR(150) NOT NULL,
    domain VARCHAR(120) NOT NULL,
    duration_label VARCHAR(60) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked BOOLEAN NOT NULL DEFAULT FALSE
);

-- 11. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(40) NOT NULL DEFAULT 'INFO',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_task_submissions_enrollment ON task_submissions(enrollment_id);
CREATE INDEX IF NOT EXISTS idx_milestone_progress_enrollment ON milestone_progress(enrollment_id);
CREATE INDEX IF NOT EXISTS idx_project_submissions_enrollment ON project_submissions(enrollment_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_payments_enrollment ON payments(enrollment_id);

-- =============================================================================
-- Seed Data (matches apps/web/data/*.ts)
-- =============================================================================

-- Internships (from apps/web/data/internships.ts)
INSERT INTO internships (id, slug, title, category, description, difficulty, duration_label, duration_days, skills, price_label, icon, certification_fee)
VALUES
    (1, 'java-backend-development', 'Java Backend Development', 'Backend Development',
     'Learn Java, Spring Boot, REST APIs and build a complete backend project.',
     'Intermediate', '30 Days', 30, '["Java","Spring Boot","PostgreSQL"]',
     'Certification fee disclosed separately', 'Code', 499.00),
    (2, 'full-stack-web-development', 'Full Stack Web Development', 'Web Development',
     'Build responsive applications with frontend and backend technologies.',
     'Intermediate', '45 Days', 45, '["React","Next.js","Node.js"]',
     'Certification fee disclosed separately', 'Globe', 499.00),
    (3, 'artificial-intelligence', 'Artificial Intelligence', 'AI & Machine Learning',
     'Explore machine learning, AI applications and practical projects.',
     'Advanced', '45 Days', 45, '["Python","AI","Machine Learning"]',
     'Certification fee disclosed separately', 'BrainCircuit', 699.00)
ON CONFLICT (id) DO NOTHING;

-- Curriculum Days for Java Backend Development (from apps/web/data/internship-content.ts)
INSERT INTO curriculum_days (internship_id, day_number, title, duration_label, topics, notes, practical_task, resources)
VALUES
    (1, 1, 'Introduction to Java', '2–3 hours',
     '["What is Java?","JDK, JRE and JVM","How Java code executes","First Java program"]',
     '["Java is a high-level, class-based, object-oriented programming language.","JDK provides the tools required to develop Java applications.","JRE provides the runtime environment to execute Java applications.","JVM executes Java bytecode and provides platform independence."]',
     'Install JDK 21 and write a Java program that prints your name, age and career goal.',
     '[{"title":"Java Documentation","url":"https://dev.java/learn/"},{"title":"Oracle Java Documentation","url":"https://docs.oracle.com/en/java/"}]'),
    (1, 2, 'Variables and Data Types', '2–3 hours',
     '["Variables","Primitive data types","Reference data types","Type casting","Constants"]',
     '["A variable is a named memory location used to store a value.","Java has eight primitive data types: byte, short, int, long, float, double, char and boolean.","Reference variables store references to objects rather than the objects themselves.","Type casting converts a value from one data type to another."]',
     'Create a student profile program using different Java data types.',
     '[{"title":"Java Language Basics","url":"https://dev.java/learn/language-basics/"}]'),
    (1, 3, 'Operators and Control Flow', '2–3 hours',
     '["Arithmetic operators","Relational operators","Logical operators","if-else","switch","Loops"]',
     '["Operators perform operations on variables and values.","Conditional statements execute code based on a condition.","Loops repeatedly execute a block of code.","Use break to exit a loop or switch and continue to skip the current loop iteration."]',
     'Create a menu-driven calculator using switch and loops.',
     '[{"title":"Java Control Flow","url":"https://dev.java/learn/"}]'),
    (1, 4, 'Methods in Java', '2–3 hours',
     '["Method declaration","Parameters and arguments","Return types","Method overloading","Static methods"]',
     '["A method is a reusable block of code that performs a particular operation.","Parameters are variables declared in a method; arguments are values passed when calling it.","A return type specifies the type of value a method returns.","Method overloading allows multiple methods to have the same name with different parameter lists."]',
     'Create a calculator using separate methods for addition, subtraction, multiplication and division.',
     '[{"title":"Java Methods","url":"https://dev.java/learn/"}]'),
    (1, 5, 'Object-Oriented Programming', '3 hours',
     '["Classes and objects","Constructors","Encapsulation","Access modifiers","Getters and setters"]',
     '["A class is a blueprint used to create objects.","An object is an instance of a class.","A constructor initializes an object when it is created.","Encapsulation combines data and methods while controlling access to internal state."]',
     'Build a Student class with private fields, a constructor, getters and setters.',
     '[{"title":"Java Object-Oriented Programming","url":"https://dev.java/learn/"}]')
ON CONFLICT (internship_id, day_number) DO NOTHING;

-- Daily Tasks for Java Backend Development (from apps/web/data/tasks.ts)
INSERT INTO internship_tasks (id, internship_id, day_number, title, category, difficulty, duration_label, description, requirements, submission_type)
VALUES
    (1, 1, 1, 'Create Your First Java Program', 'Java Fundamentals', 'Easy', '1 hour',
     'Create a Java application that displays basic information about a student.',
     '["Install and configure JDK 21.","Create a Java class named StudentProfile.","Display your name, age and career goal.","Compile and execute the program successfully."]',
     'GitHub repository URL'),
    (2, 1, 2, 'Student Profile Using Data Types', 'Java Fundamentals', 'Easy', '1–2 hours',
     'Build a student profile program using Java primitive and reference data types.',
     '["Use at least four primitive data types.","Create and initialize variables.","Demonstrate type casting.","Print the student information clearly."]',
     'GitHub repository URL'),
    (3, 1, 3, 'Build a Menu-Driven Calculator', 'Control Flow', 'Medium', '2 hours',
     'Create a calculator that allows users to select arithmetic operations using a menu.',
     '["Use a switch statement.","Support addition, subtraction, multiplication and division.","Use a loop to allow multiple calculations.","Handle division by zero."]',
     'GitHub repository URL'),
    (4, 1, 4, 'Calculator Using Methods', 'Methods', 'Medium', '2 hours',
     'Refactor the calculator into reusable methods.',
     '["Create separate methods for arithmetic operations.","Use parameters and return values.","Demonstrate method overloading.","Keep the main method clean."]',
     'GitHub repository URL'),
    (5, 1, 5, 'Student Management Class', 'Object-Oriented Programming', 'Hard', '3 hours',
     'Create a Student class that demonstrates object-oriented programming fundamentals.',
     '["Create private fields.","Add a constructor.","Implement getters and setters.","Create multiple Student objects.","Validate student information."]',
     'GitHub repository URL')
ON CONFLICT (id) DO NOTHING;

-- Milestones for Java Backend Development (from apps/web/data/milestones.ts)
INSERT INTO milestones (id, internship_id, sequence_order, title, description, duration_label, required_tasks, dependencies, requirements)
VALUES
    (1, 1, 1, 'Java Fundamentals',
     'Learn Java fundamentals and demonstrate your understanding through practical programming assignments.',
     'Days 1–7', 5, '[]',
     '["Complete Java introduction lessons.","Understand variables and data types.","Complete control flow assignments.","Complete methods and OOP assignments.","Submit all five practical tasks."]'),
    (2, 1, 2, 'Spring Boot & REST APIs',
     'Build backend applications using Spring Boot and learn how to design REST APIs.',
     'Days 8–14', 5, '["Java Fundamentals"]',
     '["Understand Spring Boot architecture.","Create REST controllers.","Implement service and repository layers.","Implement request validation.","Submit a REST API assignment."]'),
    (3, 1, 3, 'Database Integration',
     'Connect a Spring Boot application to PostgreSQL and implement database operations.',
     'Days 15–21', 5, '["Spring Boot & REST APIs"]',
     '["Configure PostgreSQL.","Create entities using JPA.","Implement repository operations.","Create database migrations.","Submit a database integration assignment."]'),
    (4, 1, 4, 'Final Backend Project',
     'Build and submit a complete backend application demonstrating the skills learned during the internship.',
     'Days 22–30', 4, '["Database Integration"]',
     '["Complete all previous milestones.","Build the final backend project.","Push source code to GitHub.","Submit project documentation.","Pass the project review."]')
ON CONFLICT (id) DO NOTHING;

-- Projects for Java Backend Development (from apps/web/data/projects.ts)
INSERT INTO projects (id, internship_id, title, description, domain, difficulty, duration_label, technologies, requirements, deliverables, is_final_project)
VALUES
    (1, 1, 'Student Management System',
     'Build a backend application to manage student records, courses, enrollments, and student information through REST APIs.',
     'Java Backend Development', 'Intermediate', '7 days',
     '["Java 21","Spring Boot","PostgreSQL","REST API"]',
     '["Create student CRUD operations.","Create course management APIs.","Implement validation and exception handling.","Connect the application with PostgreSQL.","Test APIs using Postman."]',
     '["Complete source code on GitHub.","README with project setup instructions.","API documentation.","Database schema or ER diagram."]',
     TRUE),
    (2, 1, 'Task Management API',
     'Develop a REST API that allows users to create, update, assign, and track their daily tasks.',
     'Java Backend Development', 'Intermediate', '5 days',
     '["Java","Spring Boot","Spring Data JPA","PostgreSQL"]',
     '["Create task CRUD APIs.","Implement task status management.","Add request validation.","Implement pagination and sorting."]',
     '["GitHub repository.","README documentation.","Postman collection."]',
     FALSE)
ON CONFLICT (id) DO NOTHING;

-- Advance PostgreSQL sequences beyond explicit seed IDs
SELECT setval(pg_get_serial_sequence('internships', 'id'), COALESCE((SELECT MAX(id) FROM internships), 1));
SELECT setval(pg_get_serial_sequence('internship_tasks', 'id'), COALESCE((SELECT MAX(id) FROM internship_tasks), 1));
SELECT setval(pg_get_serial_sequence('milestones', 'id'), COALESCE((SELECT MAX(id) FROM milestones), 1));
SELECT setval(pg_get_serial_sequence('projects', 'id'), COALESCE((SELECT MAX(id) FROM projects), 1));
