# RElife Backend - REST API (Spring Boot 3 + SQLite)

Backend service for **RElife: your real life, organised**, built according to the IEEE 830 / ISO/IEC/IEEE 29148 Software Requirements Specification.

---

## 1. Tech Stack
- **Framework:** Spring Boot 3.4.3
- **Language:** Java 17+
- **Database:** SQLite 3 (single-file `relife.db`, zero configuration/server needed)
- **Data Access:** Spring Data JPA + Hibernate Community Dialects (`org.hibernate.community.dialect.SQLiteDialect`)
- **Security:** Spring Security 6 + Stateless JWT (`io.jsonwebtoken 0.12.6`)
- **Documentation:** OpenAPI 3 / Swagger UI (`/swagger-ui.html`)
- **Build Tool:** Maven

---

## 2. Core Modules Implemented

| Module | Base Path | Key Features |
|---|---|---|
| **1. Authentication & Profile** | `/api/auth`, `/api/users/me` | Register, login, JWT token issuance (24h expiry), BCrypt hashing, failed attempt lockout (5 attempts in 10 mins = 15 min lock), profile update, password change |
| **2. Dashboard** | `/api/dashboard` | Aggregated view of today's tasks, upcoming 7-day events, habit streak statuses, weekly/monthly spending totals, and item counts |
| **3. Tasks** | `/api/tasks` | Full CRUD, priority (LOW/MEDIUM/HIGH), due dates, completion toggle, overdue task highlighting, category and status filtering |
| **4. Calendar & Events** | `/api/events` | Full CRUD, event date, start/end times, location, reminders, daily/weekly/monthly range querying |
| **5. Habits** | `/api/habits` | Habit management, daily logging (`/api/habits/{id}/log`), dynamic current streak and longest streak calculations, monthly completion logs |
| **6. Expenses** | `/api/expenses` | Expense tracking (amount > 0), category management, spending summaries (`/api/expenses/summary` for today, week, month, and % category breakdown) |
| **7. Notes** | `/api/notes` | Full CRUD, rich text body, tag support, pinning (`/api/notes/{id}/pin`), keyword search |
| **8. Goals & Milestones** | `/api/goals` | Goal creation, milestone management (`/api/goals/{id}/milestones`), dynamic completion percentage calculation (`completed / total * 100`) |
| **9. Global Search** | `/api/dashboard/search`, `/api/search` | Lightweight keyword search across tasks, notes, events, and goals |

---

## 3. Database Schema Overview (SQLite)

- **`users`**: `id`, `name`, `email` (unique), `password_hash`, `role`, `currency`, `enabled`, `created_at`, `updated_at`
- **`tasks`**: `id`, `user_id`, `title`, `description`, `category`, `priority`, `due_date`, `status`, `recurrence`, `completed_at`, `created_at`, `updated_at`
- **`events`**: `id`, `user_id`, `title`, `event_date`, `start_time`, `end_time`, `location`, `description`, `reminder_at`, `created_at`, `updated_at`
- **`habits`**: `id`, `user_id`, `name`, `frequency`, `created_at`
- **`habit_logs`**: `id`, `habit_id`, `log_date`, `done` *(Unique constraint on `habit_id + log_date`)*
- **`expenses`**: `id`, `user_id`, `amount`, `category`, `expense_date`, `note`, `created_at`, `updated_at`
- **`notes`**: `id`, `user_id`, `title`, `body`, `tags`, `pinned`, `created_at`, `updated_at`
- **`goals`**: `id`, `user_id`, `title`, `description`, `target_date`, `created_at`, `updated_at`
- **`milestones`**: `id`, `goal_id`, `title`, `completed`, `completed_at`, `created_at`

---

## 4. API Endpoints Reference

### Authentication & Profile
- `POST /api/auth/register` - Create account (`{ "name", "email", "password" }`) -> Returns JWT
- `POST /api/auth/login` - Authenticate (`{ "email", "password" }`) -> Returns JWT
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update name and preferred currency (`INR`, `USD`, `EUR`, etc.)
- `PUT /api/users/me/password` - Change password (`{ "currentPassword", "newPassword" }`)

### Dashboard & Search
- `GET /api/dashboard` - Complete dashboard summary (today's tasks, upcoming events, habit progress, spending totals)
- `GET /api/dashboard/search?q={query}` (or `GET /api/search?q={query}`) - Search across tasks, notes, events, and goals

### Tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks` - List tasks (Optional query params: `status`, `priority`, `category`, `dueDate`, `overdue`)
- `GET /api/tasks/{id}` - Get task by ID
- `PUT /api/tasks/{id}` - Update task
- `PATCH /api/tasks/{id}/status?completed=true` - Mark complete or pending
- `DELETE /api/tasks/{id}` - Delete task

### Calendar & Events
- `POST /api/events` - Create event
- `GET /api/events` - List events (Optional query params: `startDate`, `endDate`)
- `GET /api/events/{id}` - Get event by ID
- `PUT /api/events/{id}` - Update event
- `DELETE /api/events/{id}` - Delete event

### Habits
- `POST /api/habits` - Create habit
- `GET /api/habits` - List all habits with current streak and longest streak
- `GET /api/habits/{id}` - Get single habit with streak details
- `PUT /api/habits/{id}` - Update habit name / frequency
- `DELETE /api/habits/{id}` - Delete habit and logs
- `POST /api/habits/{id}/log` - Mark habit done/undone for date (`{ "date": "YYYY-MM-DD", "done": true }`)
- `GET /api/habits/{id}/logs?month=YYYY-MM` - Monthly completion log history

### Expenses
- `POST /api/expenses` - Record expense
- `GET /api/expenses` - List expenses (Optional query params: `category`, `startDate`, `endDate`)
- `GET /api/expenses/summary` - Today, weekly, monthly totals and percentage breakdown by category
- `GET /api/expenses/{id}` - Get expense by ID
- `PUT /api/expenses/{id}` - Update expense
- `DELETE /api/expenses/{id}` - Delete expense

### Notes
- `POST /api/notes` - Create note
- `GET /api/notes` - List notes (pinned first, optional params: `q`, `tag`)
- `GET /api/notes/{id}` - Get note by ID
- `PUT /api/notes/{id}` - Update note
- `PATCH /api/notes/{id}/pin` - Toggle pinned flag
- `DELETE /api/notes/{id}` - Delete note

### Goals & Milestones
- `POST /api/goals` - Create goal
- `GET /api/goals` - List goals with calculated progress percentage (`completedMilestones / totalMilestones * 100`)
- `GET /api/goals/{id}` - Get goal with milestones
- `PUT /api/goals/{id}` - Update goal
- `DELETE /api/goals/{id}` - Delete goal and its milestones
- `POST /api/goals/{id}/milestones` - Add milestone
- `PUT /api/goals/{id}/milestones/{milestoneId}` - Update milestone
- `PATCH /api/goals/{id}/milestones/{milestoneId}/toggle` - Toggle milestone completion
- `DELETE /api/goals/{id}/milestones/{milestoneId}` - Delete milestone

---

## 5. Running the Application

### Option A: Using Maven (from terminal)
```bash
cd backend
mvn clean spring-boot:run
```

### Option B: Using an IDE (IntelliJ IDEA / VS Code / Eclipse)
1. Open the `backend` folder as a Maven project.
2. Ensure Project SDK is set to **Java 17** or later.
3. Run `RelifeApplication.java`.

### Database File
On startup, Spring Boot and Hibernate automatically connect to `relife.db` in the working directory and create/update all required tables and indexes.

### Swagger Documentation
Once running, open:
[http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)

---

## 6. Postman Testing
Import `relife_postman_collection.json` into Postman:
- `baseUrl`: `http://localhost:8080`
- The collection automatically saves the JWT token upon running **Register User** or **Login User** and passes it in the `Authorization: Bearer {{authToken}}` header for all subsequent protected requests.

