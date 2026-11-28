# RElife Frontend — Angular Application

Modern Angular application for the **RElife** Personal Life Organizer.

---

## 🚀 How to Run the Frontend

1. Ensure the Spring Boot backend is running on `http://localhost:8080`.
2. Open a new terminal tab:
   ```bash
   cd /Users/ankitrajjha/Software-web/frontend
   npm start
   ```
3. Open your browser at:
   👉 **http://localhost:4200**

---

## 📁 Architecture Overview

- **Routing & Guards**: Protected routes under `authGuard`, automatic redirect to `/login` when not authenticated.
- **HTTP Interceptor**: `authInterceptor` injects `Authorization: Bearer <token>` on all outbound REST calls and handles automatic session expiration.
- **Reactivity**: Built using modern Angular Signals (`signal()`), standalone components, and RxJS observables.
- **Design System**: Responsive dark/modern UI theme with Plus Jakarta Sans and Google Material Symbols.

### Features & Pages
1. **Authentication** (`/login`, `/register`): JWT token management and user state.
2. **Dashboard** (`/dashboard`): Daily summary stats, today's tasks, habit streaks, upcoming events, and global search.
3. **Tasks** (`/tasks`): Full CRUD, priority badges, category filtering, due date tracking, overdue alerts, and completion check-offs.
4. **Calendar & Events** (`/events`): Chronological event cards, start/end times, reminders, and locations.
5. **Habit Tracker** (`/habits`): Daily habit check-ins, 🔥 current streaks, and 🏆 best streaks.
6. **Expense Tracker** (`/expenses`): Income/expense entries, today/weekly/monthly metric cards, and category percentage breakdown bars.
7. **Notes** (`/notes`): Pinned notes 📌, tags, and full-text keyword search.
8. **Goals & Milestones** (`/goals`): Progress bars (`%`), nested milestones checklist, and one-click completion.
9. **Account Settings** (`/profile`): User profile management, default currency settings, and password change.
