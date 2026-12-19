# Skillenv API (`skillenv-api`)

Backend REST API service for the **Skillenv Internship Platform**, built as a modular monolith using Java 21, Spring Boot 4.2.0, PostgreSQL, and Flyway.

---

## 🛠 Tech Stack

* **Language:** Java 21
* **Framework:** Spring Boot 4.2.0 (Spring Web, Spring Data JPA, Validation, Actuator)
* **Build Tool:** Maven (via Maven Wrapper `./mvnw`)
* **Database:** PostgreSQL
* **Database Migrations:** Flyway (`flyway-database-postgresql`)

---

## 📂 Project Architecture

The application follows a **modular monolith** package structure under `com.skillenv.api`, isolating domain boundaries cleanly:

```text
services/api/
├── mvnw / mvnw.cmd                 # Maven wrapper scripts
├── pom.xml                         # Project dependencies & build configuration
└── src/main/
    ├── java/com/skillenv/api/
    │   ├── skillenvApiApplication.java
    │   ├── config/                 # Application & security configurations
    │   ├── common/                 # Shared utilities, exceptions, and base responses
    │   │   ├── exception/
    │   │   ├── response/           # Contains HealthController
    │   │   └── util/
    │   ├── identity/               # User management & authentication module
    │   ├── catalog/                # Internship & course catalog module
    │   ├── content/                # Learning materials & resources
    │   ├── internship/             # Internship tracking & workflows
    │   ├── projects/               # Project submissions & milestones
    │   ├── review/                 # Mentor reviews & evaluations
    │   ├── billing/                # Payments & subscriptions
    │   ├── credential/             # Certificates & badges
    │   └── notification/           # Alerts & messaging
    └── resources/
        ├── application.yml         # Main Spring Boot configuration
        └── db/migration/           # Flyway SQL migration scripts
            └── V1__initial_schema.sql
```

*Each domain module follows a standard layered architecture: `controller`, `service`, `repository`, `entity`, and `dto`.*

---

## 🚀 Getting Started

### Prerequisites

* **Java 21** (JDK 21+)
* **PostgreSQL** running locally on port `5432`

### 1. Database Setup

Create a PostgreSQL database named `skillenv_db` using **pgAdmin** or the SQL shell (`psql`):

```sql
CREATE DATABASE skillenv_db;
```

### 2. Environment Variables

Configure your local database credentials via environment variables before running the app (do not commit credentials to Git).

**Windows (PowerShell):**
```powershell
\$env:DB_URL="jdbc:postgresql://localhost:5432/skillenv_db"
\$env:DB_USERNAME="postgres"
\$env:DB_PASSWORD="YOUR_ACTUAL_PASSWORD"
```

**Linux / macOS (Bash/Zsh):**
```bash
export DB_URL="jdbc:postgresql://localhost:5432/skillenv_db"
export DB_USERNAME="postgres"
export DB_PASSWORD="YOUR_ACTUAL_PASSWORD"
```

*(Note: If environment variables are omitted, `application.yml` defaults to `localhost:5432/skillenv_db` with username `postgres`.)*

### 3. Build & Run

Navigate to the API directory:

```powershell
cd D:\Projects\skillenv\services\api
```

Build the project using the Maven wrapper:

```powershell
.\mvnw.cmd clean install
```

Start the Spring Boot server:

```powershell
.\mvnw.cmd spring-boot:run
```

The server will start on **`http://localhost:8080`**. On startup, Flyway will automatically execute `V1__initial_schema.sql` and Hibernate will validate the schema (`ddl-auto: validate`).

---

## 🧪 Verification & Endpoints

Once running, verify the service using the health check endpoints:

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `http://localhost:8080/api/v1/health` | `GET` | Custom application health check |
| `http://localhost:8080/actuator/health` | `GET` | Spring Boot Actuator health status |

### Expected Response (`/api/v1/health`)
```json
{
  "application": "skillenv",
  "status": "UP",
  "message": "skillenv API is running"
}
```

---

## 📝 Development Notes

* **Schema Management:** Hibernate `ddl-auto` is strictly set to `validate`. All schema modifications must be added as versioned SQL scripts inside `src/main/resources/db/migration/` (e.g., `V2__create_users_table.sql`).
* **Security:** Spring Security is intentionally deferred to the authentication implementation phase so initial endpoints can be tested openly without default login prompts.
