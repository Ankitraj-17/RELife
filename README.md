# RElife – Web-Based Daily Life Organiser

> **RElife: your real life, organised.**

A full-stack personal productivity and life management web application built with **Angular** (frontend) and **Java 21 / Spring Boot + SQLite** (backend).

---

## Live Links

| Component | Platform | Link |
| :--- | :--- | :--- |
| **Frontend Web App** | Vercel | https://relife-organiser.vercel.app |
| **Backend REST API** | Render | https://relife-backend-cmg0.onrender.com |
| **API Documentation (Swagger)** | Render | https://relife-backend-cmg0.onrender.com/swagger-ui/index.html |
| **Source Code** | GitHub | https://github.com/Ankitraj-17/RELife |

> *Note: The backend is hosted on Render's free tier, which spins down after 15 minutes of inactivity. The first request after a break may take ~30–50 seconds to wake up.*

---

## Key Features

- **Authentication & Security:** User registration, JWT-based login, BCrypt password hashing, and account lockout protection.
- **Tasks & Calendar:** Task management with priorities, categories, due dates, overdue highlighting, and calendar events with in-app reminders.
- **Habits, Mood & Goals:** Daily habit tracking with current/longest streak calculation, daily mood logging, and goal milestones with progress percentage.
- **Expenses & Notes:** Expense tracking with category summaries, plus searchable tagged notes.
- **Dashboard & Weekly Reviews:** Unified daily overview and weekly summary reports.

---

## Tech Stack

- **Frontend:** Angular, TypeScript, HTML5, CSS3 (deployed on **Vercel**)
- **Backend:** Java 21, Spring Boot 3.4.3, Spring Security (JWT), Spring Data JPA (deployed via Docker on **Render**)
- **Database:** SQLite 3 (`relife.db`)

---

## Project Structure

```text
RELife/
├── frontend/          # Angular single-page application (Vercel)
├── backend/           # Spring Boot REST API + Dockerfile (Render)
├── render.yaml        # Render Blueprint configuration
├── vercel.json        # Vercel build & SPA routing configuration
└── package.json       # Root project scripts
```

---

## Local Development

### Backend
```bash
cd backend
cp .env.example .env
./mvnw spring-boot:run
```
Runs at `http://localhost:8080`.

### Frontend
```bash
cd frontend
npm install
npm start
```
Runs at `http://localhost:4200`.

---

**Author:** Ankitraj Jha
