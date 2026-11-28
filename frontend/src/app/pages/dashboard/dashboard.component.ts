import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { TaskService } from '../../core/services/task.service';
import { HabitService } from '../../core/services/habit.service';
import { NoteService } from '../../core/services/note.service';
import { AuthService } from '../../core/services/auth.service';
import { TimerService } from '../../core/services/timer.service';
import { DashboardSummary, Task } from '../../core/models/api.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="dashboard-shell">
      <!-- 1. Sleek Command Masthead -->
      <header class="dash-masthead">
        <div class="masthead-left">
          <div class="date-context-row">
            <span class="date-badge">{{ todayFormatted }}</span>
            <span class="time-greeting">{{ greetingText }}, {{ getUserFirstName() }}.</span>
          </div>
          <h1 class="dash-headline">Today</h1>
          <div class="masthead-stats-bar">
            <div class="stat-pill">
              <span class="pill-dot amber"></span>
              <span class="pill-text">{{ summary?.pendingTasksCount ?? 0 }} tasks pending</span>
            </div>
            <div class="stat-pill">
              <span class="pill-dot green"></span>
              <span class="pill-text">{{ summary?.habitsCompletedTodayCount ?? 0 }}/{{ summary?.totalHabitsCount ?? 0 }} habits checked</span>
            </div>
            <div class="stat-pill">
              <span class="pill-dot indigo"></span>
              <span class="pill-text">{{ timer.formattedTime() }} focused</span>
            </div>
          </div>
        </div>

        <div class="masthead-actions">
          <button 
            type="button" 
            class="btn-flow-toggle"
            [class.active]="timer.isRunning()"
            (click)="timer.toggle()"
          >
            <span class="material-symbols-outlined">{{ timer.isRunning() ? 'pause' : 'play_arrow' }}</span>
            <span>{{ timer.isRunning() ? 'Pause Focus' : 'Start Focus (25m)' }}</span>
          </button>
        </div>
      </header>

      <!-- 2. Dual-Column Command Grid (62% Primary / 38% Companion) -->
      <div class="command-grid">
        <!-- LEFT COLUMN: PRIMARY QUEUE (62%) -->
        <main class="primary-queue-column">
          <!-- TASKS QUEUE -->
          <section class="dash-card">
            <div class="card-header">
              <div class="header-title-box">
                <span class="material-symbols-outlined header-icon">check_circle</span>
                <h2 class="card-title">Tasks</h2>
                <span class="count-badge">{{ filteredTasks.length }}</span>
              </div>

              <!-- Filter Tabs -->
              <div class="filter-pills">
                <button 
                  type="button" 
                  class="f-pill" 
                  [class.active]="taskFilter === 'all'" 
                  (click)="taskFilter = 'all'"
                >
                  All
                </button>
                <button 
                  type="button" 
                  class="f-pill" 
                  [class.active]="taskFilter === 'high'" 
                  (click)="taskFilter = 'high'"
                >
                  High Priority
                </button>
                <button 
                  type="button" 
                  class="f-pill" 
                  [class.active]="taskFilter === 'completed'" 
                  (click)="taskFilter = 'completed'"
                >
                  Completed
                </button>
              </div>
            </div>

            <!-- Inline Fast Task Composer -->
            <div class="fast-composer">
              <span class="material-symbols-outlined composer-prefix">add</span>
              <input 
                type="text" 
                [(ngModel)]="quickTaskTitle" 
                (keyup.enter)="createQuickTask()"
                placeholder="Add a task to Today... (press Enter)"
                class="composer-field"
              />
              <div class="composer-options">
                <select [(ngModel)]="quickTaskPriority" class="priority-select">
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High Priority</option>
                  <option value="URGENT">Urgent</option>
                  <option value="LOW">Low</option>
                </select>
                <button 
                  type="button" 
                  class="btn-add-task" 
                  [disabled]="!quickTaskTitle.trim()"
                  (click)="createQuickTask()"
                >
                  Add
                </button>
              </div>
            </div>

            <!-- Task Items List -->
            <div class="task-items-list" *ngIf="filteredTasks.length; else emptyTasksState">
              <div 
                *ngFor="let t of filteredTasks" 
                class="task-row"
                [class.is-completed]="t.status === 'COMPLETED'"
              >
                <button 
                  type="button" 
                  class="task-checkbox" 
                  [class.checked]="t.status === 'COMPLETED'"
                  (click)="toggleTask(t)"
                  [title]="t.status === 'COMPLETED' ? 'Mark Incomplete' : 'Complete Task'"
                >
                  <span class="material-symbols-outlined check-glyph" *ngIf="t.status === 'COMPLETED'">check</span>
                </button>

                <div class="task-details">
                  <span class="task-title-text">{{ t.title }}</span>
                  <div class="task-meta-line">
                    <span class="priority-tag" [ngClass]="t.priority?.toLowerCase() || 'medium'">
                      {{ t.priority || 'MEDIUM' }}
                    </span>
                    <span class="category-tag" *ngIf="t.category">{{ t.category }}</span>
                  </div>
                </div>

                <div class="task-actions-strip">
                  <button 
                    type="button" 
                    class="btn-focus-trigger" 
                    (click)="startTimerForTask(t.title)"
                    title="Launch focus timer for this task"
                  >
                    <span class="material-symbols-outlined">timer</span>
                    <span>Focus</span>
                  </button>
                </div>
              </div>
            </div>

            <ng-template #emptyTasksState>
              <div class="empty-state-box">
                <span class="material-symbols-outlined empty-icon">done_all</span>
                <p class="empty-title">All tasks completed for today</p>
                <span class="empty-sub">Type in the field above to add your next action or plan ahead.</span>
              </div>
            </ng-template>
          </section>

          <!-- DAILY HABITS CONSISTENCY -->
          <section class="dash-card">
            <div class="card-header">
              <div class="header-title-box">
                <span class="material-symbols-outlined header-icon">repeat</span>
                <h2 class="card-title">Daily Habits</h2>
                <span class="count-badge green-badge">
                  {{ summary?.habitsCompletedTodayCount ?? 0 }}/{{ summary?.totalHabitsCount ?? 0 }}
                </span>
              </div>

              <a routerLink="/habits" class="card-link">
                <span>Manage</span>
                <span class="material-symbols-outlined">arrow_forward</span>
              </a>
            </div>

            <!-- Habits Stream with 7-Day Consistency Matrix -->
            <div class="habits-list" *ngIf="summary?.todayHabits?.length; else emptyHabitsState">
              <div 
                *ngFor="let h of summary?.todayHabits" 
                class="habit-row"
                [class.done-today]="h.completedToday"
              >
                <div class="habit-primary">
                  <button 
                    type="button" 
                    class="habit-toggle-orb" 
                    [class.checked]="h.completedToday"
                    (click)="toggleHabit(h)"
                    [title]="h.completedToday ? 'Mark Incomplete' : 'Complete Habit'"
                  >
                    <span class="material-symbols-outlined">{{ h.completedToday ? 'check' : 'circle' }}</span>
                  </button>
                  <div class="habit-name-group">
                    <span class="habit-title">{{ h.name }}</span>
                    <span class="habit-streak-pill" *ngIf="(h.currentStreak || 0) > 0">
                      <span class="material-symbols-outlined streak-icon">local_fire_department</span>
                      <span>{{ h.currentStreak }}d streak</span>
                    </span>
                  </div>
                </div>

                <!-- 7-Day Matrix Strip (M T W T F S S) -->
                <div class="habit-week-matrix">
                  <div 
                    *ngFor="let day of weekCadenceDays" 
                    class="cadence-dot"
                    [class.today-slot]="day.isToday"
                    [class.completed]="day.isToday ? h.completedToday : false"
                    [title]="day.label"
                  >
                    <span class="day-letter">{{ day.letter }}</span>
                  </div>
                </div>
              </div>
            </div>

            <ng-template #emptyHabitsState>
              <div class="empty-state-box">
                <span class="material-symbols-outlined empty-icon">spa</span>
                <p class="empty-title">No daily habits scheduled</p>
                <span class="empty-sub">Add your foundational routines to build streak momentum.</span>
              </div>
            </ng-template>
          </section>
        </main>

        <!-- RIGHT COLUMN: COMPANION & CONTEXT (38%) -->
        <aside class="companion-column">
          <!-- FOCUS SESSION TIMER CARD -->
          <section class="dash-card focus-companion-card" [class.running]="timer.isRunning()">
            <div class="focus-top-strip">
              <div class="focus-indicator">
                <span class="live-dot" [class.pulsing]="timer.isRunning()"></span>
                <span class="indicator-text">{{ timer.isRunning() ? 'FOCUSING' : 'STOPWATCH' }}</span>
              </div>
              <button 
                *ngIf="timer.seconds() > 0" 
                class="btn-reset-timer" 
                (click)="timer.reset()" 
                title="Reset session"
              >
                <span class="material-symbols-outlined">restart_alt</span>
              </button>
            </div>

            <!-- Digital Counter -->
            <div class="timer-center-block">
              <span class="digital-digits">{{ timer.formattedTime() }}</span>
              <input 
                type="text" 
                [ngModel]="timer.activeTask()" 
                (ngModelChange)="timer.setActiveTask($event)"
                placeholder="What are you focusing on?"
                class="focus-task-field"
              />
            </div>

            <!-- Preset Chips -->
            <div class="focus-presets">
              <button type="button" class="preset-chip" (click)="setPreset('Deep Work Sprint', 1500)">
                25m Pomodoro
              </button>
              <button type="button" class="preset-chip" (click)="setPreset('Architecture Sprint', 3000)">
                50m Sprint
              </button>
              <button type="button" class="preset-chip" (click)="setPreset('Short Rest', 300)">
                5m Rest
              </button>
            </div>

            <!-- Timer Action -->
            <button 
              type="button" 
              class="btn-focus-cta" 
              [class.active]="timer.isRunning()"
              (click)="timer.toggle()"
            >
              <span class="material-symbols-outlined">{{ timer.isRunning() ? 'pause' : 'play_arrow' }}</span>
              <span>{{ timer.isRunning() ? 'Pause Session' : 'Start Focus Session' }}</span>
            </button>
          </section>

          <!-- TODAY'S SCHEDULE / AGENDA -->
          <section class="dash-card">
            <div class="card-header">
              <div class="header-title-box">
                <span class="material-symbols-outlined header-icon">calendar_today</span>
                <h2 class="card-title">Schedule</h2>
              </div>
              <a routerLink="/events" class="card-link">
                <span>Calendar</span>
                <span class="material-symbols-outlined">arrow_forward</span>
              </a>
            </div>

            <div class="agenda-items-list" *ngIf="summary?.upcomingEvents?.length; else emptySchedule">
              <div *ngFor="let ev of summary?.upcomingEvents" class="agenda-row">
                <div class="time-block">
                  <span class="start-time">{{ ev.startTime || 'All Day' }}</span>
                </div>
                <div class="agenda-content">
                  <span class="agenda-title">{{ ev.title }}</span>
                  <span class="agenda-loc" *ngIf="ev.location">
                    <span class="material-symbols-outlined loc-icon">location_on</span>
                    <span>{{ ev.location }}</span>
                  </span>
                </div>
              </div>
            </div>

            <ng-template #emptySchedule>
              <div class="empty-state-box mini">
                <span class="material-symbols-outlined empty-icon mini">event_available</span>
                <p class="empty-title">Schedule is clear today</p>
                <span class="empty-sub">No meetings or calendar commitments booked.</span>
              </div>
            </ng-template>
          </section>

          <!-- QUICK SCRATCHPAD / NOTE -->
          <section class="dash-card">
            <div class="card-header">
              <div class="header-title-box">
                <span class="material-symbols-outlined header-icon">edit_note</span>
                <h2 class="card-title">Quick Scratchpad</h2>
              </div>
              <span class="saved-feedback" *ngIf="noteSavedSuccess">✓ Saved</span>
            </div>

            <div class="scratchpad-body">
              <textarea 
                [(ngModel)]="scratchpadContent" 
                rows="3" 
                placeholder="Jot down a fleeting thought or note..."
                class="scratchpad-textarea"
              ></textarea>
              <div class="scratchpad-footer">
                <button 
                  type="button" 
                  class="btn-save-note" 
                  [disabled]="!scratchpadContent.trim()"
                  (click)="saveScratchpad()"
                >
                  Save to Notes
                </button>
              </div>
            </div>
          </section>

          <!-- CAPITAL OVERVIEW -->
          <section class="dash-card capital-mini-card">
            <div class="card-header">
              <div class="header-title-box">
                <span class="material-symbols-outlined header-icon">payments</span>
                <h2 class="card-title">Capital Outlay</h2>
              </div>
              <a routerLink="/expenses" class="card-link">
                <span>Ledger</span>
                <span class="material-symbols-outlined">arrow_forward</span>
              </a>
            </div>

            <div class="capital-stat-row">
              <div class="cap-metric">
                <span class="cap-val">₹{{ (summary?.weeklySpending ?? 0) | number:'1.0-0' }}</span>
                <span class="cap-label">Rolling 7 Days</span>
              </div>
              <div class="cap-metric">
                <span class="cap-val">₹{{ (summary?.monthlySpending ?? 0) | number:'1.0-0' }}</span>
                <span class="cap-label">Month Total</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-shell {
      max-width: 1280px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      animation: pageReveal 0.25s ease-out;
    }

    /* 1. Sleek Command Masthead */
    .dash-masthead {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1.5rem;
      padding: 0.5rem 0 1rem;
      border-bottom: 1px solid var(--border-medium);
      flex-wrap: wrap;
    }

    .masthead-left {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .date-context-row {
      display: flex;
      align-items: center;
      gap: 0.65rem;
    }

    .date-badge {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .time-greeting {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .dash-headline {
      font-size: 2rem;
      font-weight: 850;
      letter-spacing: -0.035em;
      color: var(--text-primary);
      line-height: 1.15;
    }

    .masthead-stats-bar {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      margin-top: 0.25rem;
      flex-wrap: wrap;
    }

    .stat-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.8125rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .pill-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
    }
    .pill-dot.amber { background: var(--accent-amber); }
    .pill-dot.green { background: var(--accent-emerald); }
    .pill-dot.indigo { background: var(--accent-indigo); }

    .masthead-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .btn-flow-toggle {
      height: 40px;
      padding: 0 1.25rem;
      border-radius: var(--radius-sm);
      background: var(--text-primary);
      color: #ffffff;
      border: 1px solid var(--text-primary);
      font-size: 0.875rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
      transition: all 0.15s ease;
    }
    .btn-flow-toggle:hover {
      background: #1e293b;
      transform: translateY(-1px);
    }
    .btn-flow-toggle.active {
      background: var(--accent-orange);
      border-color: var(--accent-orange);
    }
    .btn-flow-toggle .material-symbols-outlined {
      font-size: 1.15rem;
    }

    /* 2. Dual-Column Command Grid */
    .command-grid {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 1.5rem;
      align-items: start;
    }
    @media (max-width: 1024px) {
      .command-grid {
        grid-template-columns: 1fr;
      }
    }

    .primary-queue-column {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .companion-column {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    /* Unified Dashboard Card */
    .dash-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-md);
      padding: 1.35rem 1.5rem;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .header-title-box {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .header-icon {
      font-size: 1.25rem;
      color: var(--text-muted);
    }

    .card-title {
      font-size: 1.05rem;
      font-weight: 750;
      color: var(--text-primary);
      letter-spacing: -0.015em;
    }

    .count-badge {
      font-size: 0.6875rem;
      font-weight: 700;
      color: var(--text-secondary);
      background: var(--bg-surface-hover);
      padding: 0.15rem 0.5rem;
      border-radius: 9999px;
    }
    .green-badge {
      background: var(--accent-emerald-subtle);
      color: var(--accent-emerald);
    }

    .card-link {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-muted);
      text-decoration: none;
      transition: color 0.15s ease;
    }
    .card-link:hover {
      color: var(--text-primary);
    }
    .card-link .material-symbols-outlined {
      font-size: 1rem;
    }

    /* Filter Pills */
    .filter-pills {
      display: flex;
      background: var(--bg-surface-hover);
      border-radius: var(--radius-xs);
      padding: 2px;
      gap: 2px;
    }

    .f-pill {
      border: none;
      background: transparent;
      padding: 0.25rem 0.65rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .f-pill.active {
      background: #ffffff;
      color: var(--text-primary);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
    }

    /* Fast Composer */
    .fast-composer {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--bg-input);
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-sm);
      padding: 0.35rem 0.75rem;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .fast-composer:focus-within {
      background: #ffffff;
      border-color: var(--text-primary);
      box-shadow: 0 0 0 2px rgba(15, 23, 42, 0.06);
    }

    .composer-prefix {
      color: var(--text-muted);
      font-size: 1.15rem;
    }

    .composer-field {
      flex: 1;
      border: none;
      background: transparent;
      font-size: 0.875rem;
      color: var(--text-primary);
      outline: none;
    }
    .composer-field::placeholder {
      color: var(--text-muted);
    }

    .composer-options {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .priority-select {
      background: transparent;
      border: 1px solid var(--border-medium);
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
      padding: 0.2rem 0.4rem;
      outline: none;
    }

    .btn-add-task {
      padding: 0.3rem 0.75rem;
      border-radius: var(--radius-xs);
      background: var(--text-primary);
      color: #ffffff;
      border: none;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      transition: opacity 0.15s ease;
    }
    .btn-add-task:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    /* Task Rows */
    .task-items-list {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .task-row {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 0.65rem 0.75rem;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      transition: all 0.15s ease;
    }
    .task-row:hover {
      background: var(--bg-surface-hover);
      border-color: var(--border-subtle);
    }
    .task-row.is-completed {
      opacity: 0.65;
    }
    .task-row.is-completed .task-title-text {
      text-decoration: line-through;
      color: var(--text-muted);
    }

    .task-checkbox {
      width: 20px;
      height: 20px;
      border-radius: 6px;
      border: 1.5px solid var(--border-bright);
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .task-checkbox:hover {
      border-color: var(--text-primary);
    }
    .task-checkbox.checked {
      background: var(--accent-emerald);
      border-color: var(--accent-emerald);
      color: #ffffff;
    }
    .check-glyph {
      font-size: 14px;
      font-weight: bold;
      animation: checkPop 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .task-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      min-width: 0;
    }

    .task-title-text {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .task-meta-line {
      display: flex;
      align-items: center;
      gap: 0.45rem;
    }

    .priority-tag {
      font-size: 0.6875rem;
      font-weight: 700;
      padding: 0.1rem 0.4rem;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .priority-tag.urgent { background: var(--pastel-rose-bg); color: var(--pastel-rose-text); border: 1px solid var(--pastel-rose-border); }
    .priority-tag.high { background: var(--pastel-amber-bg); color: var(--pastel-amber-text); border: 1px solid var(--pastel-amber-border); }
    .priority-tag.medium { background: var(--bg-surface-hover); color: var(--text-secondary); border: 1px solid var(--border-medium); }
    .priority-tag.low { background: var(--bg-surface-hover); color: var(--text-muted); border: 1px solid var(--border-medium); }

    .category-tag {
      font-size: 0.6875rem;
      color: var(--text-muted);
    }

    .task-actions-strip {
      opacity: 0;
      transition: opacity 0.15s ease;
    }
    .task-row:hover .task-actions-strip {
      opacity: 1;
    }

    .btn-focus-trigger {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
      border: 1px solid var(--border-medium);
      background: #ffffff;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
    }
    .btn-focus-trigger:hover {
      border-color: var(--text-primary);
      color: var(--text-primary);
    }
    .btn-focus-trigger .material-symbols-outlined {
      font-size: 14px;
    }

    /* Habits List */
    .habits-list {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .habit-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.75rem 0.85rem;
      background: var(--bg-input);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      transition: all 0.15s ease;
    }
    .habit-row:hover {
      background: #ffffff;
      border-color: var(--border-medium);
    }

    .habit-primary {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .habit-toggle-orb {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1.5px solid var(--border-bright);
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: transparent;
      transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .habit-toggle-orb:hover {
      border-color: var(--accent-emerald);
      color: var(--accent-emerald);
    }
    .habit-toggle-orb.checked {
      background: var(--accent-emerald);
      border-color: var(--accent-emerald);
      color: #ffffff;
    }
    .habit-toggle-orb .material-symbols-outlined {
      font-size: 15px;
    }

    .habit-name-group {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }

    .habit-title {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .habit-streak-pill {
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--pastel-amber-text);
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
    }
    .streak-icon {
      font-size: 13px;
    }

    /* 7-Day Consistency Matrix */
    .habit-week-matrix {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .cadence-dot {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #ffffff;
      border: 1px solid var(--border-medium);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.625rem;
      font-weight: 700;
      color: var(--text-muted);
      transition: all 0.15s ease;
    }
    .cadence-dot.today-slot {
      border-color: var(--text-primary);
      color: var(--text-primary);
    }
    .cadence-dot.completed {
      background: var(--accent-emerald);
      border-color: var(--accent-emerald);
      color: #ffffff;
    }

    /* Focus Companion Card */
    .focus-companion-card {
      border: 1px solid var(--border-medium);
    }

    .focus-top-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .focus-indicator {
      display: flex;
      align-items: center;
      gap: 0.45rem;
    }

    .live-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--text-muted);
    }
    .live-dot.pulsing {
      background: var(--accent-orange);
      box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.2);
      animation: pulseAnim 1.8s infinite;
    }

    .indicator-text {
      font-size: 0.6875rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--text-muted);
    }

    .btn-reset-timer {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      padding: 0;
    }
    .btn-reset-timer:hover {
      color: var(--text-primary);
    }
    .btn-reset-timer .material-symbols-outlined {
      font-size: 18px;
    }

    .timer-center-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.35rem;
      padding: 0.5rem 0;
    }

    .digital-digits {
      font-family: var(--font-mono);
      font-size: 2.75rem;
      font-weight: 800;
      letter-spacing: -0.04em;
      color: var(--text-primary);
      line-height: 1;
    }

    .focus-task-field {
      width: 100%;
      text-align: center;
      border: none;
      background: transparent;
      font-size: 0.8125rem;
      color: var(--text-secondary);
      outline: none;
    }
    .focus-task-field::placeholder {
      color: var(--text-muted);
    }

    .focus-presets {
      display: flex;
      gap: 0.35rem;
    }

    .preset-chip {
      flex: 1;
      padding: 0.35rem 0.25rem;
      border-radius: 6px;
      border: 1px solid var(--border-medium);
      background: #ffffff;
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.15s ease;
      text-align: center;
    }
    .preset-chip:hover {
      border-color: var(--text-primary);
      color: var(--text-primary);
    }

    .btn-focus-cta {
      width: 100%;
      height: 42px;
      border-radius: var(--radius-sm);
      background: var(--text-primary);
      color: #ffffff;
      border: none;
      font-size: 0.875rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-focus-cta:hover {
      background: #1e293b;
    }
    .btn-focus-cta.active {
      background: var(--accent-orange);
    }
    .btn-focus-cta .material-symbols-outlined {
      font-size: 1.15rem;
    }

    /* Agenda Rows */
    .agenda-items-list {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .agenda-row {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.5rem 0;
      border-bottom: 1px solid var(--border-subtle);
    }
    .agenda-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .time-block {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-muted);
      width: 72px;
      flex-shrink: 0;
    }

    .agenda-content {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      min-width: 0;
    }

    .agenda-title {
      font-size: 0.8125rem;
      font-weight: 650;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .agenda-loc {
      font-size: 0.6875rem;
      color: var(--text-muted);
    }

    /* Scratchpad */
    .scratchpad-body {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .scratchpad-textarea {
      width: 100%;
      padding: 0.65rem 0.75rem;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-sm);
      font-family: var(--font-body);
      font-size: 0.8125rem;
      color: var(--text-primary);
      background: var(--bg-input);
      resize: vertical;
      outline: none;
      box-sizing: border-box;
      transition: border-color 0.15s ease;
    }
    .scratchpad-textarea:focus {
      border-color: var(--text-primary);
      background: #ffffff;
    }

    .scratchpad-footer {
      display: flex;
      justify-content: flex-end;
    }

    .btn-save-note {
      padding: 0.35rem 0.85rem;
      border-radius: var(--radius-xs);
      background: var(--text-primary);
      color: #ffffff;
      border: none;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-save-note:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .saved-feedback {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--accent-emerald);
    }

    /* Capital Mini Card */
    .capital-stat-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
      background: var(--bg-input);
      border-radius: var(--radius-sm);
      padding: 0.85rem;
    }

    .cap-metric {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .cap-val {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--text-primary);
      font-family: var(--font-sans);
    }

    .cap-label {
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    /* Empty State */
    .empty-state-box {
      text-align: center;
      padding: 2rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.35rem;
    }
    .empty-state-box.mini {
      padding: 1.25rem 0.5rem;
    }

    .empty-icon {
      font-size: 2rem;
      color: var(--text-muted);
      margin-bottom: 0.25rem;
    }
    .empty-icon.mini {
      font-size: 1.5rem;
    }

    .empty-title {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .empty-sub {
      font-size: 0.75rem;
      color: var(--text-muted);
      max-width: 280px;
    }

    @keyframes pageReveal {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes checkPop {
      0% { transform: scale(0.6); }
      70% { transform: scale(1.2); }
      100% { transform: scale(1); }
    }

    @keyframes pulseAnim {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.15); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private taskService = inject(TaskService);
  private habitService = inject(HabitService);
  private noteService = inject(NoteService);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  timer = inject(TimerService);

  summary: DashboardSummary | null = null;
  loading = true;

  todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  greetingText = 'Welcome';
  quickTaskTitle = '';
  quickTaskPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' = 'MEDIUM';
  taskFilter: 'all' | 'high' | 'completed' = 'all';

  scratchpadContent = '';
  noteSavedSuccess = false;

  weekCadenceDays = this.buildWeekCadence();

  ngOnInit(): void {
    this.calculateGreeting();
    this.loadDashboard();
  }

  buildWeekCadence() {
    const dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const today = new Date();
    // Monday is index 1, Sunday is index 0
    const dayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon...
    const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // 0 for Mon, 6 for Sun

    return dayLetters.map((letter, idx) => ({
      letter,
      isToday: idx === mondayOffset,
      label: `Day ${idx + 1}`
    }));
  }

  calculateGreeting(): void {
    const hour = new Date().getHours();
    if (hour < 12) {
      this.greetingText = 'Good morning';
    } else if (hour < 17) {
      this.greetingText = 'Good afternoon';
    } else {
      this.greetingText = 'Good evening';
    }
  }

  getUserFirstName(): string {
    const user = this.auth.currentUser();
    if (!user || !user.name) return 'there';
    return user.name.split(' ')[0];
  }

  get filteredTasks(): Task[] {
    const tasks = this.summary?.todayTasks || [];
    if (this.taskFilter === 'high') {
      return tasks.filter(t => t.priority === 'HIGH' || t.priority === 'URGENT');
    }
    if (this.taskFilter === 'completed') {
      return tasks.filter(t => t.status === 'COMPLETED');
    }
    return tasks;
  }

  loadDashboard(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.dashboardService.getSummary().subscribe({
      next: res => {
        if (res && res.data) {
          this.summary = res.data;
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });

    setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.cdr.markForCheck();
      }
    }, 1500);
  }

  startTimerForTask(taskTitle: string): void {
    this.timer.start(taskTitle);
  }

  setPreset(taskTitle: string, seconds: number): void {
    this.timer.reset();
    this.timer.setActiveTask(taskTitle);
    this.timer.start(taskTitle);
  }

  createQuickTask(): void {
    const title = this.quickTaskTitle.trim();
    if (!title) return;

    const today = new Date().toISOString().split('T')[0];
    this.taskService.createTask({
      title,
      priority: this.quickTaskPriority,
      dueDate: today,
      category: 'General'
    }).subscribe({
      next: () => {
        this.quickTaskTitle = '';
        this.loadDashboard();
      },
      error: () => {
        this.quickTaskTitle = '';
        this.loadDashboard();
      }
    });
  }

  toggleTask(task: any): void {
    const newStatus = task.status !== 'COMPLETED';
    task.status = newStatus ? 'COMPLETED' : 'PENDING';
    if (this.summary) {
      if (newStatus) {
        this.summary.pendingTasksCount = Math.max(0, this.summary.pendingTasksCount - 1);
        this.summary.completedTasksTodayCount++;
      } else {
        this.summary.pendingTasksCount++;
        this.summary.completedTasksTodayCount = Math.max(0, this.summary.completedTasksTodayCount - 1);
      }
    }
    this.cdr.markForCheck();

    this.taskService.toggleComplete(task.id, newStatus).subscribe({
      next: () => this.cdr.markForCheck(),
      error: () => this.cdr.markForCheck()
    });
  }

  toggleHabit(habit: any): void {
    const today = new Date().toISOString().split('T')[0];
    const newStatus = !habit.completedToday;
    habit.completedToday = newStatus;
    if (newStatus) {
      habit.currentStreak = (habit.currentStreak || 0) + 1;
      if (this.summary) this.summary.habitsCompletedTodayCount++;
    } else {
      habit.currentStreak = Math.max(0, (habit.currentStreak || 1) - 1);
      if (this.summary) this.summary.habitsCompletedTodayCount = Math.max(0, this.summary.habitsCompletedTodayCount - 1);
    }
    this.cdr.markForCheck();

    this.habitService.logHabit(habit.id, { logDate: today, completed: newStatus }).subscribe({
      next: () => this.cdr.markForCheck(),
      error: () => this.cdr.markForCheck()
    });
  }

  saveScratchpad(): void {
    const text = this.scratchpadContent.trim();
    if (!text) return;

    this.noteService.createNote({
      title: 'Quick Scratchpad',
      body: text,
      tags: 'scratchpad,quick',
      pinned: false
    }).subscribe({
      next: () => {
        this.scratchpadContent = '';
        this.noteSavedSuccess = true;
        this.cdr.markForCheck();
        setTimeout(() => {
          this.noteSavedSuccess = false;
          this.cdr.markForCheck();
        }, 2500);
      },
      error: () => {
        this.scratchpadContent = '';
        this.cdr.markForCheck();
      }
    });
  }
}
