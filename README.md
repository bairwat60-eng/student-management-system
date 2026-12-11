# Campusly Student Management System

Campusly is a full-stack student administration application built with React, Spring Boot 3.5.16, Java 17, and MySQL.

## Features

- Admin dashboard with student totals, course distribution, and recent records.
- Student registration with a generated unique admission number.
- Searchable and paginated student list.
- Student details, full updates (PUT), partial updates (PATCH), and deletion.
- Bean Validation, duplicate protection, and consistent JSON API errors.
- Responsive admin dashboard powered by live student and course statistics.
- Student directory with search, pagination, record details, and delete confirmation.
- Registration and edit forms with client/server validation, success notices, full PUT updates, and partial PATCH updates.

## Technology stack

- Frontend: React 19, Vite 7, React Router, Axios, Lucide React, HTML, CSS, and JavaScript.
- Backend: Java 17, Spring Boot 3.5.16, Spring Web, Spring Data JPA, Hibernate, Bean Validation, Maven.
- Database: MySQL 8.x.
- API checks: Postman collection plus Maven integration tests (H2 in test profile).

## Project structure

```text
student-management-system/
├── backend/       # Spring Boot application, API, persistence, tests
├── database/      # MySQL setup SQL
├── frontend/      # React/Vite application
├── postman/       # API collection
├── .env.example   # Environment variable names and placeholder values
├── .gitignore
└── README.md
```

## Requirements

- Java 17
- Maven 3.6.3 or newer
- Node.js 20.19+ or 22.12+ and npm
- MySQL 8.x
- Postman (optional; automated backend tests are also provided)

## MySQL setup

Campusly is configured for the existing local MySQL server at `127.0.0.1:3306`. Its Hibernate mode is `validate`, so application startup checks the current schema but does not create, update, or delete databases or tables. The `student_management` database and compatible `students` table must already exist before the API can start.

For a genuinely new local setup only, the repository includes SQL to create the database:

```sql
source database/create_database.sql;
```

Do not run this script against an existing installation without explicit approval. No database or table creation/update has been performed. Table migrations must be reviewed and applied separately before changing the schema.

Configure the backend environment in the same terminal used to run it. Never put credentials in source control.

PowerShell:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/student_management?serverTimezone=UTC"
$env:DB_USERNAME = "your_mysql_user"
$env:DB_PASSWORD = "your_mysql_password"
$env:FRONTEND_ORIGIN = "http://localhost:5173"
```

Bash:

```bash
export DB_URL='jdbc:mysql://localhost:3306/student_management?serverTimezone=UTC'
export DB_USERNAME='your_mysql_user'
export DB_PASSWORD='your_mysql_password'
export FRONTEND_ORIGIN='http://localhost:5173'
```

The root `.env.example` documents the variable names; Spring Boot reads environment variables directly. The frontend has its own `frontend/.env.example`; copy it to `frontend/.env.local` and set `VITE_API_BASE_URL` if the backend address changes. Vite variables are public in the browser and must never contain secrets.

## Run the backend

From the `backend/` directory, with MySQL running and the variables above set:

```powershell
$env:MAVEN_HOME = Join-Path $env:LOCALAPPDATA 'Programs\Apache\apache-maven-3.10.2'
$env:Path = "$env:MAVEN_HOME\bin;$env:Path"
mvn spring-boot:run
```

The API listens on `http://localhost:8080`.

## Run the frontend

From `frontend/`:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173`.

For a production frontend bundle, run `npm run build` in `frontend/`.

## API endpoints

All successful API bodies use JSON except `DELETE`, which returns `204 No Content`. Student dates use ISO format (`YYYY-MM-DD`).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/summary` | Total students/courses, course statistics, five recent records |
| `GET` | `/api/students?page=0&size=10&search=asha&sortBy=enrollmentDate&direction=desc` | Search and page through students |
| `GET` | `/api/students/{id}` | Fetch one student |
| `POST` | `/api/students` | Register student; responds `201` and a `Location` header |
| `PUT` | `/api/students/{id}` | Replace all editable student fields |
| `PATCH` | `/api/students/{id}` | Change only supplied fields; explicit `null` clears optional fields |
| `DELETE` | `/api/students/{id}` | Delete student |

Example create request (the server generates `registrationNumber`):

```json
{
  "firstName": "Asha",
  "lastName": "Patel",
  "email": "asha.patel@example.com",
  "phoneNumber": "+91 98765 43210",
  "dateOfBirth": "2005-04-12",
  "gender": "Female",
  "address": "Pune",
  "course": "Computer Science",
  "enrollmentDate": "2025-08-01"
}
```

Validation errors return `400`, missing IDs `404`, and duplicate unique values `409`, using a consistent shape:

```json
{
  "timestamp": "2026-12-10T10:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "One or more fields are invalid.",
  "path": "/api/students",
  "fieldErrors": { "email": "must be a well-formed email address" }
}
```

## Postman

Import `postman/Campusly.postman_collection.json` into Postman. Set `baseUrl` to the running backend address, then run **Create student** before requests that use `studentId`; the collection stores the created ID automatically. Requests include list/search, CRUD, dashboard, invalid email, and duplicate email examples.

## Automated backend tests

From `backend/`:

```bash
mvn test
```

The test profile uses an in-memory H2 database and does not require MySQL. The integration suite was run successfully with **2 tests, 0 failures, and 0 errors**. It covers CRUD, paging/search, validation errors, duplicate email, not-found, PATCH clearing, generated registration numbers, and dashboard summary. The Postman collection is provided for manual checks against a running MySQL-backed server.

## Troubleshooting

- **Backend cannot connect:** check MySQL is running, the database exists, and `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` are set in the same terminal.
- **Missing environment variable:** start the backend from a shell where the three `DB_*` variables are defined.
- **Browser CORS error:** set `FRONTEND_ORIGIN` to the exact Vite origin, including scheme and port.
- **Frontend cannot reach API:** set `VITE_API_BASE_URL` in `frontend/.env.local` and restart Vite.
- **Port conflict:** change `server.port` for the backend or use Vite's `--port` option.
