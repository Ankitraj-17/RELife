import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { TaskService } from '../../core/services/task.service';
import { HabitService } from '../../core/services/habit.service';
import { GoalService } from '../../core/services/goal.service';
import { AuthService } from '../../core/services/auth.service';
import { TimerService } from '../../core/services/timer.service';
import { DashboardSummary, Goal, Task } from '../../core/models/api.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="tino-dashboard">
      <!-- LEFT MAIN COLUMN -->
      <div class="tino-left-col">
        <!-- Greeting & Headline -->
        <header class="tino-greeting-head">
          <span class="hello-muted">Hello, {{ getUserFirstName() }}!</span>
          <h1 class="tasks-hero-title">
            You've got<br />
            {{ summary?.pendingTasksCount ?? 0 }} tasks today
            <span class="custom-title-icon" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="28" height="28" fill="none">
                <rect x="4" y="3" width="17" height="22" rx="4" fill="#f6f7f9" stroke="#0e0e10" stroke-width="1.8"/>
                <path d="M8.5 9.5h8M8.5 13.5h8M8.5 17.5h5" stroke="#0e0e10" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M18.5 15.5l5-5a1.6 1.6 0 012.2 2.2l-5 5-2.8.6.6-2.8z" fill="#f6c026" stroke="#0e0e10" stroke-width="1.5" stroke-linejoin="round"/>
              </svg>
            </span>
          </h1>
        </header>

        <!-- Soft Rounded Search Bar -->
        <div class="tino-search-box">
          <span class="material-symbols-outlined search-ico">search</span>
          <input
            type="text"
            [(ngModel)]="localFilterQuery"
            placeholder="Search something..."
            class="tino-search-input"
          />
          <button *ngIf="localFilterQuery" (click)="localFilterQuery = ''" class="clear-btn">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <!-- My Tasks Section -->
        <section class="tino-tasks-section">
          <h2 class="section-heading">My tasks</h2>

          <!-- Filter Tabs -->
          <div class="tino-tabs-row">
            <button
              type="button"
              class="tino-tab"
              [class.active]="activeTab === 'recently'"
              (click)="activeTab = 'recently'"
            >
              Recently
            </button>
            <button
              type="button"
              class="tino-tab"
              [class.active]="activeTab === 'today'"
              (click)="activeTab = 'today'"
            >
              Today
            </button>
            <button
              type="button"
              class="tino-tab"
              [class.active]="activeTab === 'goals'"
              (click)="activeTab = 'goals'"
            >
              Goals
            </button>
            <button
              type="button"
              class="tino-tab"
              [class.active]="activeTab === 'completed'"
              (click)="activeTab = 'completed'"
            >
              Completed
            </button>
          </div>

          <!-- Alternating White & Jet Black Cards -->
          <div class="tino-cards-stack">
            <ng-container *ngIf="activeTab !== 'goals'">
              <!-- All Tasks Completed / Clear State (No auto-created starter tasks) -->
              <div *ngIf="filteredTasks.length === 0 && activeTab !== 'completed'" class="tino-gold-card all-done-card">
                <div class="all-done-top">
                  <div class="all-done-icon" aria-hidden="true">
                    <svg viewBox="0 0 28 28" width="26" height="26" fill="none">
                      <circle cx="14" cy="14" r="11" fill="#0e0e10"/>
                      <path d="M9.5 14.5l3 3 6-6.5" stroke="#f6c026" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <h3 class="all-done-title">All tasks completed!</h3>
                    <p class="all-done-sub">
                      {{ (summary?.completedTasksTodayCount ?? 0) > 0
                        ? 'Congratulations — you finished all your tasks for today. Now you can enjoy!'
                        : 'Congratulations — your list is clear. Now you can enjoy your day or add a new task.' }}
                    </p>
                  </div>
                </div>
                <div class="all-done-actions">
                  <button type="button" class="btn-add-task-black" (click)="showQuickAdd = true">
                    <span class="material-symbols-outlined">add</span>
                    <span>Add Task</span>
                  </button>
                  <button type="button" class="all-done-secondary" (click)="activeTab = 'completed'">
                    View Completed
                  </button>
                </div>
              </div>

              <div *ngIf="filteredTasks.length === 0 && activeTab === 'completed'" class="empty-card-box">
                <p>No completed tasks yet. Finish a task to see it here.</p>
              </div>

              <div
                *ngFor="let t of filteredTasks.slice(0, 4); let i = index"
                class="project-task-card"
                [class.dark-card]="i % 2 === 1"
                (click)="toggleTask(t)"
              >
                <div class="card-top-row">
                  <div class="card-text-group">
                    <h3 class="card-title" [class.strike]="t.status === 'COMPLETED'">{{ t.title }}</h3>
                    <p class="card-sub">{{ t.category || 'General' }} • {{ t.priority || 'MEDIUM' }} priority</p>
                  </div>
                  <button
                    type="button"
                    class="card-check-btn"
                    [class.checked]="t.status === 'COMPLETED'"
                    aria-label="Toggle task"
                  >
                    <span class="material-symbols-outlined">
                      {{ t.status === 'COMPLETED' ? 'check' : 'more_vert' }}
                    </span>
                  </button>
                </div>

                <div class="card-badges-row">
                  <span class="meta-chip">{{ t.dueDate || 'Today' }}</span>
                  <span class="meta-chip">{{ t.status === 'COMPLETED' ? 'Completed' : 'In Progress' }}</span>
                </div>

                <div class="card-progress-block">
                  <div class="progress-label-row">
                    <span>Progress</span>
                    <span class="pct-val" [class.gold-text]="i % 2 === 0">
                      {{ t.status === 'COMPLETED' ? '100%' : '0%' }}
                    </span>
                  </div>
                  <div class="progress-rail">
                    <div
                      class="progress-bar"
                      [class.gold-bar]="i % 2 === 0"
                      [class.white-bar]="i % 2 === 1"
                      [style.width.%]="t.status === 'COMPLETED' ? 100 : 0"
                    ></div>
                  </div>
                </div>
              </div>
            </ng-container>

            <!-- Goals Tab Cards -->
            <ng-container *ngIf="activeTab === 'goals'">
              <div *ngIf="goals.length === 0" class="empty-card-box">
                <p>No goals created yet. Visit <a routerLink="/goals">Goals</a> to set milestones.</p>
              </div>

              <div
                *ngFor="let g of goals.slice(0, 4); let i = index"
                class="project-task-card"
                [class.dark-card]="i % 2 === 1"
                routerLink="/goals"
              >
                <div class="card-top-row">
                  <div class="card-text-group">
                    <h3 class="card-title">{{ g.title }}</h3>
                    <p class="card-sub">{{ g.description || 'Personal milestone tracker' }}</p>
                  </div>
                  <span class="material-symbols-outlined">flag</span>
                </div>

                <div class="card-progress-block">
                  <div class="progress-label-row">
                    <span>Progress</span>
                    <span class="pct-val" [class.gold-text]="i % 2 === 0">{{ g.progressPercentage }}%</span>
                  </div>
                  <div class="progress-rail">
                    <div
                      class="progress-bar"
                      [class.gold-bar]="i % 2 === 0"
                      [class.white-bar]="i % 2 === 1"
                      [style.width.%]="g.progressPercentage"
                    ></div>
                  </div>
                </div>
              </div>
            </ng-container>
          </div>
        </section>
      </div>

      <!-- RIGHT FOCUS & TIMELINE COLUMN -->
      <div class="tino-right-col">
        <!-- Top Profile & Notification Strip -->
        <div class="right-top-bar">
          <a routerLink="/profile" class="user-profile-chip">
            <div class="user-avatar" [style.background]="auth.profilePrefs().avatarDataUrl ? 'transparent' : auth.profilePrefs().avatarColor">
              <img *ngIf="auth.profilePrefs().avatarDataUrl" [src]="auth.profilePrefs().avatarDataUrl" alt="Avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />
              <span *ngIf="!auth.profilePrefs().avatarDataUrl">{{ getUserInitial() }}</span>
            </div>
            <div class="user-meta">
              <span class="user-name">{{ auth.currentUser()?.name || 'RELife User' }}</span>
              <span class="user-role">{{ auth.profilePrefs().roleTitle || auth.currentUser()?.email || 'Personal OS' }}</span>
            </div>
          </a>

          <div class="top-icon-actions">
            <a routerLink="/weekly-report" class="icon-circle-btn" title="Weekly Summary Report">
              <span class="material-symbols-outlined">notifications</span>
              <span class="gold-notif-dot"></span>
            </a>
            <a routerLink="/reviews" class="icon-circle-btn" title="Community Reviews">
              <span class="material-symbols-outlined">mail</span>
            </a>
          </div>
        </div>

        <!-- Project Time Tracker Card -->
        <div class="tracker-card">
          <div class="tracker-info">
            <h3 class="tracker-title">Project time tracker</h3>
            <p class="tracker-sub">
              {{ timer.isRunning() || timer.seconds() > 0 ? timer.formattedTime() + ' • ' + timer.activeTask() : 'You can start tracking' }}
            </p>
          </div>

          <div class="tracker-actions">
            <button
              *ngIf="timer.seconds() > 0"
              type="button"
              class="tracker-reset-btn"
              (click)="timer.reset()"
              title="Reset"
            >
              <span class="material-symbols-outlined">restart_alt</span>
            </button>
            <button
              type="button"
              class="gold-play-square"
              (click)="timer.toggle()"
              [title]="timer.isRunning() ? 'Pause' : 'Start tracking'"
            >
              <span class="material-symbols-outlined">
                {{ timer.isRunning() ? 'pause' : 'play_arrow' }}
              </span>
            </button>
          </div>
        </div>

        <!-- Today + Add Task Header -->
        <div class="today-cta-row">
          <div class="today-date-group">
            <span class="date-muted">{{ todayFormatted }}</span>
            <h2 class="today-title">Today</h2>
          </div>
          <button type="button" class="btn-add-task-black" (click)="showQuickAdd = !showQuickAdd">
            <span class="material-symbols-outlined">{{ showQuickAdd ? 'close' : 'add' }}</span>
            <span>{{ showQuickAdd ? 'Close' : 'Add task' }}</span>
          </button>
        </div>

        <!-- Inline Quick Add Drawer -->
        <div class="quick-add-drawer" *ngIf="showQuickAdd">
          <input
            type="text"
            [(ngModel)]="quickTaskTitle"
            (keyup.enter)="createQuickTask()"
            placeholder="Task title (press Enter)..."
            class="drawer-input"
          />
          <button type="button" class="drawer-save-btn" (click)="createQuickTask()" [disabled]="!quickTaskTitle.trim()">
            Save
          </button>
        </div>

        <!-- 7-Day Horizontal Calendar Strip -->
        <div class="week-strip-row">
          <div *ngFor="let d of weekDays" class="week-day-col" [class.is-today]="d.isToday">
            <span class="day-name">{{ d.name }}</span>
            <span class="day-num">{{ d.dateNum }}</span>
          </div>
        </div>

        <!-- Vertical Timeline (Events & Habits) -->
        <div class="timeline-feed">
          <!-- Featured Gold Highlight Card (Next Event or First Habit) -->
          <div
            *ngIf="getHighlightItem() as hl"
            class="timeline-row"
          >
            <div class="timeline-rail">
              <span class="rail-dot gold"></span>
              <span class="rail-line"></span>
            </div>

            <div class="timeline-card gold-highlight-card" (click)="toggleHighlight(hl)">
              <div class="tl-card-head">
                <span class="tl-title">{{ hl.title }}</span>
                <span class="tl-time">{{ hl.timeLabel }}</span>
              </div>
              <div class="tl-card-bottom">
                <p class="tl-desc">{{ hl.subtitle }}</p>
                <button type="button" class="dark-square-check" aria-label="Complete">
                  <span class="material-symbols-outlined">
                    {{ hl.done ? 'check' : 'done' }}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- Remaining Habits & Events -->
          <div *ngFor="let item of getSecondaryTimelineItems()" class="timeline-row">
            <div class="timeline-rail">
              <span class="rail-dot"></span>
              <span class="rail-line"></span>
            </div>

            <div class="timeline-card white-tl-card" (click)="item.onClick && item.onClick()">
              <div class="tl-card-head">
                <span class="tl-title" [class.strike]="item.done">{{ item.title }}</span>
                <span class="tl-time">{{ item.timeLabel }}</span>
              </div>
              <p class="tl-desc muted">{{ item.subtitle }}</p>
            </div>
          </div>

          <ng-container *ngIf="!getHighlightItem() && getSecondaryTimelineItems().length === 0">
            <div class="timeline-row">
              <div class="timeline-rail">
                <span class="rail-dot gold"></span>
                <span class="rail-line"></span>
              </div>
              <div class="timeline-card gold-highlight-card" (click)="showQuickAdd = true">
                <div class="tl-card-head">
                  <span class="tl-title">Daily Focus Block</span>
                  <span class="tl-time">Today</span>
                </div>
                <div class="tl-card-bottom">
                  <p class="tl-desc">Tap to schedule your first task or habit check-in</p>
                  <button type="button" class="dark-square-check" aria-label="Add">
                    <span class="material-symbols-outlined">add</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="timeline-row">
              <div class="timeline-rail">
                <span class="rail-dot"></span>
                <span class="rail-line"></span>
              </div>
              <div class="timeline-card white-tl-card" routerLink="/weekly-report">
                <div class="tl-card-head">
                  <span class="tl-title">Weekly Summary Review</span>
                  <span class="tl-time">Report</span>
                </div>
                <p class="tl-desc muted">View your tasks, habits, and spending digest</p>
              </div>
            </div>
          </ng-container>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tino-dashboard {
      display: grid;
      grid-template-columns: 1.18fr 1fr;
      gap: 2.5rem;
      max-width: 1200px;
      margin: 0 auto;
      padding: 2.25rem 2.5rem 4rem;
      background: #ffffff;
    }

    /* LEFT COLUMN */
    .tino-greeting-head {
      margin-bottom: 1.5rem;
    }
    .hello-muted {
      display: block;
      font-size: 0.92rem;
      font-weight: 500;
      color: #9ca3af;
      margin-bottom: 0.45rem;
    }
    .tasks-hero-title {
      font-size: 2rem;
      font-weight: 800;
      color: #0e0e10;
      line-height: 1.18;
      letter-spacing: -0.03em;
      margin: 0;
    }
    .custom-title-icon {
      display: inline-flex;
      align-items: center;
      vertical-align: middle;
      margin-left: 0.25rem;
    }

    /* Search Input */
    .tino-search-box {
      position: relative;
      display: flex;
      align-items: center;
      background: #f6f7f9;
      border-radius: 16px;
      height: 48px;
      padding: 0 1rem;
      margin-bottom: 2rem;
    }
    .search-ico {
      font-size: 20px;
      color: #9ca3af;
      margin-right: 0.65rem;
    }
    .tino-search-input {
      flex: 1;
      border: none;
      background: transparent;
      font-size: 0.88rem;
      color: #0e0e10;
      outline: none;
      font-family: inherit;
      height: auto;
      padding: 0;
    }
    .tino-search-input::placeholder {
      color: #a1a1aa;
    }
    .clear-btn {
      background: none;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      display: flex;
      align-items: center;
    }

    /* My Tasks Header & Tabs */
    .section-heading {
      font-size: 1.35rem;
      font-weight: 800;
      color: #0e0e10;
      margin: 0 0 0.85rem;
      letter-spacing: -0.02em;
    }
    .tino-tabs-row {
      display: flex;
      gap: 1.5rem;
      margin-bottom: 1.35rem;
    }
    .tino-tab {
      background: none;
      border: none;
      padding: 0.25rem 0;
      font-size: 0.86rem;
      font-weight: 600;
      color: #a1a1aa;
      cursor: pointer;
      position: relative;
      transition: color 0.15s ease;
    }
    .tino-tab:hover {
      color: #0e0e10;
    }
    .tino-tab.active {
      color: #f6c026;
    }

    /* Cards Stack */
    .tino-cards-stack {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
    .project-task-card {
      background: #ffffff;
      border: 1px solid #f0f0f3;
      border-radius: 22px;
      padding: 1.45rem 1.6rem;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.045);
      cursor: pointer;
      transition: transform 0.16s ease, box-shadow 0.16s ease;
    }
    .project-task-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 16px 36px rgba(15, 23, 42, 0.07);
    }
    .project-task-card.dark-card {
      background: #0e0e10;
      border-color: #0e0e10;
      color: #ffffff;
      box-shadow: 0 16px 36px rgba(14, 14, 16, 0.18);
    }

    .card-top-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 0.85rem;
    }
    .card-title {
      font-size: 1.02rem;
      font-weight: 700;
      color: #0e0e10;
      margin: 0 0 0.25rem;
    }
    .dark-card .card-title {
      color: #ffffff;
    }
    .card-title.strike {
      text-decoration: line-through;
      opacity: 0.6;
    }
    .card-sub {
      font-size: 0.8rem;
      color: #9ca3af;
      margin: 0;
    }
    .dark-card .card-sub {
      color: #a1a1aa;
    }

    .card-check-btn {
      background: none;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      padding: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card-check-btn.checked {
      color: #f6c026;
    }

    .card-badges-row {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    .meta-chip {
      font-size: 0.72rem;
      font-weight: 600;
      padding: 0.22rem 0.6rem;
      border-radius: 9999px;
      background: #f6f7f9;
      color: #52525b;
    }
    .dark-card .meta-chip {
      background: #222226;
      color: #d4d4d8;
    }

    .card-progress-block {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .progress-label-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.78rem;
      font-weight: 600;
      color: #6b7280;
    }
    .dark-card .progress-label-row {
      color: #d4d4d8;
    }
    .pct-val.gold-text {
      color: #f6c026;
    }
    .dark-card .pct-val {
      color: #ffffff;
    }

    .progress-rail {
      height: 5px;
      background: #f1f1f4;
      border-radius: 9999px;
      overflow: hidden;
    }
    .prog-steps-inline {
      display: flex;
      gap: 0.25rem;
    }
    .prog-step-chip {
      background: transparent;
      border: none;
      font-size: 0.68rem;
      font-weight: 700;
      color: #a1a1aa;
      cursor: pointer;
      padding: 0.1rem 0.35rem;
      border-radius: 6px;
      transition: all 0.15s ease;
    }
    .prog-step-chip:hover {
      color: #0e0e10;
      background: #f1f1f4;
    }
    .dark-card .prog-step-chip:hover {
      color: #ffffff;
      background: #27272a;
    }
    .prog-step-chip.active {
      color: #f6c026;
    }
    .dark-card .prog-step-chip.active {
      color: #ffffff;
      background: #27272a;
    }
    .dark-card .progress-rail {
      background: #27272a;
    }
    .progress-bar {
      height: 100%;
      border-radius: 9999px;
      transition: width 0.3s ease;
    }
    .gold-bar {
      background: #f6c026;
    }
    .white-bar {
      background: #ffffff;
    }

    .empty-card-box {
      padding: 2rem;
      border: 1px dashed #e5e7eb;
      border-radius: 20px;
      text-align: center;
      color: #6b7280;
      font-size: 0.88rem;
    }

    .all-done-card {
      padding: 1.75rem;
      border-radius: 22px;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .all-done-top {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
    }
    .all-done-icon {
      flex-shrink: 0;
      margin-top: 2px;
    }
    .all-done-title {
      font-size: 1.2rem;
      font-weight: 800;
      color: #0e0e10;
      margin: 0 0 0.35rem;
    }
    .all-done-sub {
      font-size: 0.88rem;
      line-height: 1.5;
      color: #0e0e10;
      opacity: 0.85;
      margin: 0;
    }
    .all-done-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .all-done-secondary {
      background: rgba(14, 14, 16, 0.1);
      color: #0e0e10;
      border: none;
      border-radius: 14px;
      padding: 0.72rem 1.15rem;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
    }
    .all-done-secondary:hover {
      background: rgba(14, 14, 16, 0.18);
    }

    /* RIGHT COLUMN */
    .tino-right-col {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .right-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .user-profile-chip {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
    }
    .user-avatar {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: #0e0e10;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.95rem;
    }
    .user-meta {
      display: flex;
      flex-direction: column;
    }
    .user-name {
      font-size: 0.9rem;
      font-weight: 700;
      color: #0e0e10;
    }
    .user-role {
      font-size: 0.75rem;
      color: #9ca3af;
    }

    .top-icon-actions {
      display: flex;
      align-items: center;
      gap: 0.65rem;
    }
    .icon-circle-btn {
      position: relative;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #0e0e10;
      text-decoration: none;
      transition: background 0.15s;
    }
    .icon-circle-btn:hover {
      background: #f6f7f9;
    }
    .icon-circle-btn .material-symbols-outlined {
      font-size: 20px;
    }
    .gold-notif-dot {
      position: absolute;
      top: 7px;
      right: 8px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #f6c026;
      border: 1.5px solid #ffffff;
    }

    /* Project Time Tracker Card */
    .tracker-card {
      background: #ffffff;
      border: 1px solid #f0f0f3;
      border-radius: 22px;
      padding: 1.25rem 1.5rem;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.045);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }
    .tracker-title {
      font-size: 0.96rem;
      font-weight: 700;
      color: #0e0e10;
      margin: 0 0 0.25rem;
    }
    .tracker-sub {
      font-size: 0.78rem;
      color: #9ca3af;
      margin: 0;
      font-variant-numeric: tabular-nums;
    }
    .tracker-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .tracker-reset-btn {
      background: #f6f7f9;
      border: none;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      color: #6b7280;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .gold-play-square {
      width: 44px;
      height: 44px;
      border-radius: 13px;
      background: #f6c026;
      color: #0e0e10;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.15s ease, background 0.15s ease;
    }
    .gold-play-square:hover {
      background: #eab308;
      transform: scale(1.04);
    }

    /* Today + Add Task Button */
    .today-cta-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .date-muted {
      display: block;
      font-size: 0.85rem;
      color: #9ca3af;
      margin-bottom: 0.2rem;
    }
    .today-title {
      font-size: 1.55rem;
      font-weight: 800;
      color: #0e0e10;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .btn-add-task-black {
      background: #0e0e10;
      color: #ffffff;
      border: none;
      border-radius: 14px;
      padding: 0.72rem 1.25rem;
      font-size: 0.85rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      cursor: pointer;
      box-shadow: 0 8px 20px rgba(14, 14, 16, 0.15);
      transition: background 0.15s ease;
    }
    .btn-add-task-black:hover {
      background: #27272a;
    }
    .btn-add-task-black .material-symbols-outlined {
      font-size: 18px;
    }

    .quick-add-drawer {
      display: flex;
      gap: 0.5rem;
      background: #f6f7f9;
      padding: 0.55rem;
      border-radius: 14px;
    }
    .drawer-input {
      flex: 1;
      border: none;
      background: #ffffff;
      border-radius: 10px;
      padding: 0 0.85rem;
      height: 38px;
      font-size: 0.85rem;
      outline: none;
    }
    .drawer-save-btn {
      background: #0e0e10;
      color: #ffffff;
      border: none;
      border-radius: 10px;
      padding: 0 1rem;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }
    .drawer-save-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    /* 7-Day Horizontal Calendar Strip */
    .week-strip-row {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      text-align: center;
      gap: 0.25rem;
    }
    .week-day-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.45rem;
      padding: 0.35rem 0;
    }
    .day-name {
      font-size: 0.76rem;
      font-weight: 500;
      color: #9ca3af;
    }
    .day-num {
      font-size: 0.88rem;
      font-weight: 700;
      color: #0e0e10;
    }
    .week-day-col.is-today .day-name,
    .week-day-col.is-today .day-num {
      color: #f6c026;
      font-weight: 800;
    }

    /* Timeline Feed */
    .timeline-feed {
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
    }
    .timeline-row {
      display: flex;
      gap: 1rem;
      align-items: stretch;
    }
    .timeline-rail {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 14px;
      padding-top: 1.15rem;
    }
    .rail-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      border: 2px solid #d4d4d8;
      background: #ffffff;
      flex-shrink: 0;
    }
    .rail-dot.gold {
      border-color: #f6c026;
      background: #f6c026;
    }
    .rail-line {
      width: 1.5px;
      flex: 1;
      background: #f4e3a4;
      margin-top: 4px;
    }

    .timeline-card {
      flex: 1;
      border-radius: 20px;
      padding: 1.15rem 1.35rem;
      cursor: pointer;
      transition: transform 0.15s ease;
    }
    .timeline-card:hover {
      transform: translateY(-1px);
    }
    .gold-highlight-card {
      background: #f6c026;
      color: #0e0e10;
      box-shadow: 0 12px 28px rgba(246, 192, 38, 0.25);
    }
    .white-tl-card {
      background: #ffffff;
      border: 1px solid #f0f0f3;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.035);
    }

    .tl-card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.35rem;
    }
    .tl-title {
      font-size: 0.94rem;
      font-weight: 700;
      color: #0e0e10;
    }
    .tl-title.strike {
      text-decoration: line-through;
      opacity: 0.55;
    }
    .tl-time {
      font-size: 0.76rem;
      font-weight: 600;
      color: #0e0e10;
      opacity: 0.75;
    }
    .tl-card-bottom {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1rem;
    }
    .tl-desc {
      font-size: 0.8rem;
      line-height: 1.45;
      color: #0e0e10;
      opacity: 0.8;
      margin: 0;
    }
    .tl-desc.muted {
      color: #9ca3af;
      opacity: 1;
    }
    .dark-square-check {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: #0e0e10;
      color: #ffffff;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      cursor: pointer;
    }
    .dark-square-check .material-symbols-outlined {
      font-size: 18px;
    }

    .empty-timeline {
      font-size: 0.84rem;
      color: #9ca3af;
      text-align: center;
      padding: 1.5rem 0;
    }

    @media (max-width: 1024px) {
      .tino-dashboard {
        grid-template-columns: 1fr;
        padding: 1.5rem;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private taskService = inject(TaskService);
  private habitService = inject(HabitService);
  private goalService = inject(GoalService);
  private cdr = inject(ChangeDetectorRef);
  auth = inject(AuthService);
  timer = inject(TimerService);

  summary: DashboardSummary | null = null;
  allTasks: Task[] = [];
  goals: Goal[] = [];
  activeTab: 'recently' | 'today' | 'goals' | 'completed' = 'today';
  localFilterQuery = '';
  showQuickAdd = false;
  quickTaskTitle = '';

  todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  weekDays = this.buildWeekDays();

  ngOnInit(): void {
    this.loadDashboard();
  }

  buildWeekDays() {
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const day = today.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    return names.map((name, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      return {
        name,
        dateNum: d.getDate(),
        isToday: d.toDateString() === today.toDateString()
      };
    });
  }

  getUserFirstName(): string {
    const user = this.auth.currentUser();
    if (!user || !user.name) return 'there';
    return user.name.split(' ')[0];
  }

  getUserInitial(): string {
    const name = this.auth.currentUser()?.name;
    return name ? name.charAt(0).toUpperCase() : 'U';
  }

  get filteredTasks(): Task[] {
    let tasks: Task[];
    if (this.activeTab === 'completed') {
      tasks = this.allTasks.filter(t => t.status === 'COMPLETED');
    } else {
      tasks = (this.summary?.todayTasks || []).filter(t => t.status !== 'COMPLETED');
    }
    const q = this.localFilterQuery.trim().toLowerCase();
    if (q) {
      tasks = tasks.filter(t => t.title.toLowerCase().includes(q) || (t.category || '').toLowerCase().includes(q));
    }
    return tasks;
  }

  getTaskProgress(t: Task): number {
    return t.status === 'COMPLETED' ? 100 : 0;
  }

  getHighlightItem(): { title: string; subtitle: string; timeLabel: string; done: boolean; ref: any; type: 'event' | 'habit' } | null {
    const events = this.summary?.upcomingEvents || [];
    if (events.length > 0) {
      const ev = events[0];
      return {
        title: ev.title,
        subtitle: ev.location || ev.description || 'Scheduled calendar event',
        timeLabel: ev.startTime || ev.eventDate,
        done: false,
        ref: ev,
        type: 'event'
      };
    }
    const habits = this.summary?.todayHabits || [];
    if (habits.length > 0) {
      const h = habits[0];
      return {
        title: h.name,
        subtitle: `Daily habit • ${h.currentStreak} day streak`,
        timeLabel: h.completedToday ? 'Done' : 'Today',
        done: !!h.completedToday,
        ref: h,
        type: 'habit'
      };
    }
    return null;
  }

  getSecondaryTimelineItems(): Array<{ title: string; subtitle: string; timeLabel: string; done: boolean; onClick?: () => void }> {
    const items: Array<{ title: string; subtitle: string; timeLabel: string; done: boolean; onClick?: () => void }> = [];
    const events = this.summary?.upcomingEvents || [];
    const habits = this.summary?.todayHabits || [];

    const startEvents = events.length > 0 ? 1 : 0;
    for (let i = startEvents; i < Math.min(events.length, 3); i++) {
      const ev = events[i];
      items.push({
        title: ev.title,
        subtitle: ev.location || ev.description || 'Upcoming event',
        timeLabel: ev.startTime || ev.eventDate,
        done: false
      });
    }

    const startHabits = events.length === 0 && habits.length > 0 ? 1 : 0;
    for (let i = startHabits; i < Math.min(habits.length, 3); i++) {
      const h = habits[i];
      items.push({
        title: h.name,
        subtitle: `${h.currentStreak}d streak • Tap to check in`,
        timeLabel: h.completedToday ? 'Done' : 'Habit',
        done: !!h.completedToday,
        onClick: () => this.toggleHabit(h)
      });
    }

    return items;
  }

  toggleHighlight(hl: { type: 'event' | 'habit'; ref: any }): void {
    if (hl.type === 'habit') {
      this.toggleHabit(hl.ref);
    }
  }

  loadDashboard(): void {
    this.dashboardService.getSummary().subscribe({
      next: (res) => {
        if (res?.data) {
          this.summary = res.data;
        }
        this.cdr.markForCheck();
      }
    });

    this.goalService.getGoals().subscribe({
      next: (res) => {
        if (res?.data) {
          this.goals = res.data;
        }
        this.cdr.markForCheck();
      }
    });

    this.taskService.getTasks().subscribe({
      next: (res) => {
        if (res?.data) {
          this.allTasks = res.data;
        }
        this.cdr.markForCheck();
      }
    });
  }

  createQuickTask(): void {
    const title = this.quickTaskTitle.trim();
    if (!title) return;

    const today = new Date().toISOString().split('T')[0];
    this.taskService.createTask({
      title,
      priority: 'MEDIUM',
      dueDate: today,
      category: 'General'
    }).subscribe({
      next: () => {
        this.quickTaskTitle = '';
        this.showQuickAdd = false;
        this.loadDashboard();
      },
      error: () => {
        this.quickTaskTitle = '';
        this.showQuickAdd = false;
        this.loadDashboard();
      }
    });
  }

  toggleTask(task: Task): void {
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
      next: () => this.loadDashboard(),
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
      next: () => this.loadDashboard(),
      error: () => this.cdr.markForCheck()
    });
  }
}
