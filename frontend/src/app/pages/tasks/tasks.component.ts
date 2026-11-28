import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { TimerService } from '../../core/services/timer.service';
import { Task, TaskRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tasks-master-view">
      <!-- 1. Executive Sprint Header -->
      <header class="tasks-hero-header">
        <div class="header-titles">
          <div class="system-tag-pill">
            <span class="pulse-dot"></span>
            <span>TASK RADAR & SPRINT ARCHITECTURE</span>
          </div>
          <h1 class="page-title">Tasks & Backlog</h1>
          <p class="page-sub">Direct your attention to high-impact outcomes. Move tasks through stages or deep focus sessions.</p>
        </div>

        <div class="header-action-group">
          <!-- View Switcher (List vs Kanban Board) -->
          <div class="view-mode-toggle">
            <button 
              type="button" 
              class="toggle-btn" 
              [class.active]="viewMode === 'list'"
              (click)="viewMode = 'list'"
              title="List View"
            >
              <span class="material-symbols-outlined">format_list_bulleted</span>
              <span>List</span>
            </button>
            <button 
              type="button" 
              class="toggle-btn" 
              [class.active]="viewMode === 'board'"
              (click)="viewMode = 'board'"
              title="Kanban Board View"
            >
              <span class="material-symbols-outlined">view_kanban</span>
              <span>Board</span>
            </button>
          </div>

          <button class="btn btn-primary btn-add-hero" (click)="openCreateModal()">
            <span class="material-symbols-outlined">add</span>
            <span>Create Task</span>
          </button>
        </div>
      </header>

      <!-- 2. Sprint Velocity Stats Ribbon -->
      <section class="metrics-ribbon">
        <div class="metric-card card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">checklist</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ tasks.length }}</span>
            <span class="m-label">Total Backlog</span>
          </div>
        </div>

        <div class="metric-card card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">pending_actions</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getPendingCount() }}</span>
            <span class="m-label">In Progress</span>
          </div>
        </div>

        <div class="metric-card card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">task_alt</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getCompletedCount() }}</span>
            <span class="m-label">Completed</span>
          </div>
        </div>

        <div class="metric-card card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">priority_high</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getOverdueCount() }}</span>
            <span class="m-label">Attention</span>
          </div>
        </div>
      </section>

      <!-- 3. High-Leverage Inline Quick Composer -->
      <div class="quick-composer-card card">
        <span class="material-symbols-outlined bolt-icon">bolt</span>
        <input 
          type="text" 
          [(ngModel)]="quickTitle" 
          (keyup.enter)="createInlineTask()"
          placeholder="Capture a new sprint task and press Enter..." 
          class="inline-task-input"
        />
        <select [(ngModel)]="quickPriority" class="inline-priority-select">
          <option value="HIGH">High Impact</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <button class="btn-quick-enter" (click)="createInlineTask()" [disabled]="!quickTitle.trim()">
          <span class="material-symbols-outlined">subdirectory_arrow_left</span>
        </button>
      </div>

      <!-- 4. Filter Bar (Active in List View) -->
      <div class="filter-tabs-bar" *ngIf="viewMode === 'list' && tasks.length">
        <button 
          class="filter-tab" 
          [class.active]="filterStatus === 'ALL'" 
          (click)="setFilter('ALL')"
        >
          All ({{ tasks.length }})
        </button>
        <button 
          class="filter-tab" 
          [class.active]="filterStatus === 'PENDING'" 
          (click)="setFilter('PENDING')"
        >
          Pending ({{ getPendingCount() }})
        </button>
        <button 
          class="filter-tab" 
          [class.active]="filterStatus === 'HIGH'" 
          (click)="setFilter('HIGH')"
        >
          High Impact ({{ getHighPriorityCount() }})
        </button>
        <button 
          class="filter-tab" 
          [class.active]="filterStatus === 'COMPLETED'" 
          (click)="setFilter('COMPLETED')"
        >
          Completed ({{ getCompletedCount() }})
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="fancy-loading-card card">
        <span class="material-symbols-outlined spin">progress_activity</span>
        <span>Loading sprint tasks...</span>
      </div>

      <!-- Empty State with One-Click Starters -->
      <div *ngIf="!loading && !tasks.length" class="empty-starter-card card">
        <div class="starter-hero">
          <div class="spark-icon-circle">
            <span class="material-symbols-outlined">checklist</span>
          </div>
          <h2>Your Task Horizon is Clear</h2>
          <p>No active tasks found. Add a priority item above or kick off with a battle-tested routine.</p>
        </div>

        <div class="templates-grid">
          <div class="template-item" (click)="seedTask('Refactor Core Systems for Sub-second Performance', 'HIGH', 'Engineering')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">bolt</span>
            </div>
            <div class="t-text">
              <span class="t-name">Core Optimization</span>
              <span class="t-sub">High Priority • Engineering</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedTask('Conduct Weekly Design & Usability Review', 'MEDIUM', 'Design')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">palette</span>
            </div>
            <div class="t-text">
              <span class="t-name">Design Audit</span>
              <span class="t-sub">Medium • Design</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedTask('Synthesize Product Roadmap Milestones', 'MEDIUM', 'Product')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">bar_chart</span>
            </div>
            <div class="t-text">
              <span class="t-name">Product Synthesis</span>
              <span class="t-sub">Medium • Strategy</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>
        </div>
      </div>

      <!-- 5A. LIST VIEW -->
      <div *ngIf="!loading && tasks.length && viewMode === 'list'" class="task-items-list">
        <div 
          *ngFor="let t of filteredTasks" 
          class="task-card card" 
          [class.is-done]="t.status === 'COMPLETED'"
        >
          <button 
            type="button" 
            class="task-check-circle" 
            [class.checked]="t.status === 'COMPLETED'"
            (click)="toggleTask(t)"
            [title]="t.status === 'COMPLETED' ? 'Mark incomplete' : 'Mark completed'"
          >
            <span class="material-symbols-outlined" *ngIf="t.status === 'COMPLETED'">check</span>
          </button>

          <div class="task-main-col">
            <div class="task-headline-row">
              <h3 class="task-title" [class.strike-text]="t.status === 'COMPLETED'">{{ t.title }}</h3>
              
              <div class="task-badges-row">
                <span class="priority-pill" [ngClass]="t.priority ? t.priority.toLowerCase() : 'medium'">
                  {{ t.priority || 'MEDIUM' }}
                </span>
                <span class="category-pill" *ngIf="t.category">{{ t.category }}</span>
                <span class="due-chip" *ngIf="t.dueDate" [class.overdue-chip]="isOverdue(t)">
                  <span class="material-symbols-outlined">calendar_today</span>
                  <span>{{ t.dueDate | date:'mediumDate' }}</span>
                </span>
              </div>
            </div>

            <p class="task-description" *ngIf="t.description">{{ t.description }}</p>
          </div>

          <div class="task-actions-col">
            <button 
              type="button" 
              class="timer-focus-btn" 
              (click)="timer.start(t.title)"
              title="Start focused deep work on this task"
            >
              <span class="material-symbols-outlined">timer</span>
              <span>Focus</span>
            </button>

            <button type="button" class="icon-action-btn" (click)="openEditModal(t)" title="Edit task">
              <span class="material-symbols-outlined">edit</span>
            </button>
            <button type="button" class="icon-action-btn danger" (click)="deleteTask(t.id)" title="Delete task">
              <span class="material-symbols-outlined">delete</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 5B. KANBAN BOARD VIEW -->
      <div *ngIf="!loading && tasks.length && viewMode === 'board'" class="kanban-board-grid">
        <!-- Column 1: Pending Backlog -->
        <div class="kanban-column card">
          <div class="column-header-bar">
            <div class="col-title-group">
              <span class="col-pip amber"></span>
              <h4>In Progress / Pending</h4>
            </div>
            <span class="col-count-badge">{{ getPendingTasks().length }}</span>
          </div>

          <div class="column-cards-stream">
            <div *ngFor="let t of getPendingTasks()" class="kanban-item-card">
              <div class="k-top-row">
                <span class="priority-pill" [ngClass]="t.priority ? t.priority.toLowerCase() : 'medium'">
                  {{ t.priority || 'MEDIUM' }}
                </span>
                <button type="button" class="k-quick-check" (click)="toggleTask(t)">
                  <span class="material-symbols-outlined">check</span>
                </button>
              </div>
              <h5 class="k-task-title">{{ t.title }}</h5>
              <p class="k-task-desc" *ngIf="t.description">{{ t.description }}</p>
              <div class="k-bottom-row">
                <span class="k-due" *ngIf="t.dueDate">{{ t.dueDate | date:'shortDate' }}</span>
                <button type="button" class="k-focus-icon" (click)="timer.start(t.title)" title="Focus">
                  <span class="material-symbols-outlined">timer</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Column 2: High Impact Sprint -->
        <div class="kanban-column card highlight-col">
          <div class="column-header-bar">
            <div class="col-title-group">
              <span class="col-pip terracotta"></span>
              <h4>High Impact Focus</h4>
            </div>
            <span class="col-count-badge terracotta">{{ getHighPriorityTasks().length }}</span>
          </div>

          <div class="column-cards-stream">
            <div *ngFor="let t of getHighPriorityTasks()" class="kanban-item-card">
              <div class="k-top-row">
                <span class="priority-pill high">HIGH</span>
                <button type="button" class="k-quick-check" (click)="toggleTask(t)">
                  <span class="material-symbols-outlined">check</span>
                </button>
              </div>
              <h5 class="k-task-title">{{ t.title }}</h5>
              <p class="k-task-desc" *ngIf="t.description">{{ t.description }}</p>
              <div class="k-bottom-row">
                <span class="k-due" *ngIf="t.dueDate">{{ t.dueDate | date:'shortDate' }}</span>
                <button type="button" class="k-focus-icon" (click)="timer.start(t.title)" title="Focus">
                  <span class="material-symbols-outlined">timer</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Column 3: Completed -->
        <div class="kanban-column card">
          <div class="column-header-bar">
            <div class="col-title-group">
              <span class="col-pip sage"></span>
              <h4>Completed Wins</h4>
            </div>
            <span class="col-count-badge sage">{{ getCompletedTasksList().length }}</span>
          </div>

          <div class="column-cards-stream">
            <div *ngFor="let t of getCompletedTasksList()" class="kanban-item-card is-completed">
              <div class="k-top-row">
                <span class="priority-pill completed">COMPLETED</span>
                <button type="button" class="k-quick-check done" (click)="toggleTask(t)">
                  <span class="material-symbols-outlined">task_alt</span>
                </button>
              </div>
              <h5 class="k-task-title strike-text">{{ t.title }}</h5>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. Modal Dialog -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3>{{ editingId ? 'Edit Task' : 'Create Task' }}</h3>
            <button class="modal-close-btn" (click)="closeModal()">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <form (ngSubmit)="saveTask()" class="modal-form">
            <div class="form-field">
              <label>Task Title *</label>
              <input type="text" [(ngModel)]="formTitle" name="title" required placeholder="What needs to get done?" class="input-ctrl" />
            </div>

            <div class="form-row-2">
              <div class="form-field">
                <label>Priority</label>
                <select [(ngModel)]="formPriority" name="priority" class="input-ctrl">
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>

              <div class="form-field">
                <label>Category</label>
                <input type="text" [(ngModel)]="formCategory" name="category" placeholder="e.g. Work, Deep Work, Health" class="input-ctrl" />
              </div>
            </div>

            <div class="form-field">
              <label>Due Date</label>
              <input type="date" [(ngModel)]="formDueDate" name="dueDate" class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Description & Notes</label>
              <textarea [(ngModel)]="formDescription" name="description" rows="3" placeholder="Context, details, sub-bullets..." class="input-ctrl"></textarea>
            </div>

            <div class="modal-foot">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="!formTitle.trim()">
                {{ editingId ? 'Save Changes' : 'Create Task' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tasks-master-view {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
      max-width: 1320px;
      margin: 0 auto;
      animation: pageFadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }

    /* 1. Header */
    .tasks-hero-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.5rem;
      flex-wrap: wrap;
    }
    .header-titles {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .system-tag-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.25rem 0.65rem;
      border-radius: 9999px;
      background: #fff1ed;
      border: 1px solid #ffd1c7;
      font-size: 0.6875rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #ff5833;
      width: fit-content;
    }
    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #ff5833;
      animation: pulseDot 2s infinite ease-in-out;
    }
    .page-title {
      font-size: 2.15rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.035em;
    }
    .page-sub {
      font-size: 0.9375rem;
      color: var(--text-secondary);
      max-width: 580px;
    }

    .header-action-group {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    /* View Switcher */
    .view-mode-toggle {
      display: flex;
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 12px;
      padding: 3px;
    }
    .toggle-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.45rem 0.85rem;
      border: none;
      background: transparent;
      border-radius: 9px;
      font-size: 0.78125rem;
      font-weight: 600;
      color: var(--text-muted);
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .toggle-btn:hover { color: var(--text-primary); }
    .toggle-btn.active {
      background: #18191b;
      color: #ffffff;
    }
    .toggle-btn .material-symbols-outlined { font-size: 16px; }

    .btn-add-hero {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem 1.25rem;
      background: #18191b;
      color: #ffffff;
      border: none;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(24, 25, 27, 0.25);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .btn-add-hero:hover {
      background: #2b2c30;
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(24, 25, 27, 0.35);
    }

    /* 2. Metrics Ribbon */
    .metrics-ribbon {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.25rem;
    }
    @media (max-width: 900px) {
      .metrics-ribbon { grid-template-columns: repeat(2, 1fr); }
    }
    .metric-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-lg);
      padding: 1.25rem 1.35rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 2px 10px rgba(24, 25, 27, 0.02);
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
    }
    .metric-card:hover {
      transform: translateY(-2px);
      border-color: var(--border-bright);
    }
    .metric-icon-box {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .metric-icon-box.terracotta { background: #fff1ed; color: #ff5833; }
    .metric-icon-box.amber { background: #fef3c7; color: #d97706; }
    .metric-icon-box.sage { background: #ecfdf5; color: #1d7c54; }
    .metric-icon-box.crimson { background: #fef2f2; color: #ef4444; }
    .metric-icon-box .material-symbols-outlined { font-size: 22px; }

    .metric-data {
      display: flex;
      flex-direction: column;
    }
    .m-val {
      font-size: 1.45rem;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1.1;
    }
    .m-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-top: 0.15rem;
    }

    /* 3. Quick Composer Card */
    .quick-composer-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 16px;
      padding: 0.65rem 1rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      box-shadow: 0 2px 10px rgba(24, 25, 27, 0.02);
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .quick-composer-card:focus-within {
      border-color: #111111;
      box-shadow: 0 0 0 2px rgba(17, 17, 17, 0.08);
    }
    .bolt-icon { color: var(--text-secondary); font-size: 22px; }
    .inline-task-input {
      flex: 1;
      border: none;
      background: transparent;
      font-size: 0.9375rem;
      color: var(--text-primary);
      outline: none;
      font-family: inherit;
    }
    .inline-priority-select {
      background: var(--bg-app);
      border: 1px solid var(--border-medium);
      border-radius: 10px;
      padding: 0.4rem 0.75rem;
      font-size: 0.8125rem;
      color: var(--text-secondary);
      font-weight: 600;
      outline: none;
    }
    .btn-quick-enter {
      background: #18191b;
      border: none;
      color: #ffffff;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-quick-enter:disabled { opacity: 0.4; cursor: not-allowed; }
    .btn-quick-enter:not(:disabled):hover { background: #282828; }
    .btn-quick-enter .material-symbols-outlined { font-size: 18px; }

    /* 4. Filter Tabs */
    .filter-tabs-bar {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.25rem;
    }
    .filter-tab {
      padding: 0.45rem 1rem;
      border-radius: 9999px;
      border: 1px solid var(--border-medium);
      background: #ffffff;
      color: var(--text-secondary);
      font-size: 0.8125rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
      white-space: nowrap;
    }
    .filter-tab:hover {
      background: var(--bg-app);
      color: var(--text-primary);
    }
    .filter-tab.active {
      background: #18191b;
      color: #ffffff;
      border-color: #18191b;
    }

    /* 5A. LIST VIEW ITEMS */
    .task-items-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .task-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 16px;
      padding: 1.15rem 1.35rem;
      display: flex;
      align-items: center;
      gap: 1.15rem;
      box-shadow: 0 1px 4px rgba(24, 25, 27, 0.02);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .task-card:hover {
      border-color: var(--border-bright);
      box-shadow: 0 4px 16px rgba(24, 25, 27, 0.06);
      transform: translateY(-1px);
    }
    .task-card.is-done {
      background: var(--bg-app);
      opacity: 0.6;
    }

    .task-check-circle {
      width: 24px;
      height: 24px;
      border-radius: 6px;
      border: 2px solid var(--border-bright);
      background: #ffffff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
      flex-shrink: 0;
      padding: 0;
    }
    .task-check-circle:hover { border-color: #111111; }
    .task-check-circle.checked {
      background: #1d7c54;
      border-color: #1d7c54;
      color: #ffffff;
      animation: checkSpring 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .task-check-circle .material-symbols-outlined { font-size: 16px; font-weight: 800; }

    .task-main-col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .task-headline-row {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      flex-wrap: wrap;
    }
    .task-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .strike-text { text-decoration: line-through; color: var(--text-muted); }

    .task-badges-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .priority-pill {
      font-size: 0.6875rem;
      font-weight: 800;
      padding: 0.15rem 0.55rem;
      border-radius: 9999px;
      letter-spacing: 0.04em;
    }
    .priority-pill.high { background: #fef2f2; color: #ef4444; border: 1px solid #fee2e2; }
    .priority-pill.medium { background: #fef3c7; color: #d97706; border: 1px solid #fde68a; }
    .priority-pill.low { background: #f3f4f6; color: #6b7280; border: 1px solid #e5e7eb; }
    .priority-pill.completed { background: #ecfdf5; color: #1d7c54; border: 1px solid #a7f3d0; }

    .category-pill {
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--text-muted);
      background: var(--bg-app);
      padding: 0.15rem 0.5rem;
      border-radius: 9999px;
      border: 1px solid var(--border-medium);
    }
    .due-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.72rem;
      font-weight: 600;
      color: var(--text-muted);
    }
    .due-chip .material-symbols-outlined { font-size: 14px; }
    .overdue-chip { color: #ef4444; font-weight: 700; }
    .task-description { font-size: 0.8125rem; color: var(--text-secondary); line-height: 1.4; }

    .task-actions-col {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      flex-shrink: 0;
    }
    .timer-focus-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.4rem 0.8rem;
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-xs);
      color: var(--text-secondary);
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .timer-focus-btn:hover { background: #111111; color: #ffffff; border-color: #111111; }
    .timer-focus-btn .material-symbols-outlined { font-size: 15px; }

    .icon-action-btn {
      background: transparent;
      border: 1px solid var(--border-medium);
      border-radius: 8px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .icon-action-btn:hover { background: var(--bg-app); color: var(--text-primary); }
    .icon-action-btn.danger:hover { background: #fee2e2; color: #ef4444; border-color: #fca5a5; }
    .icon-action-btn .material-symbols-outlined { font-size: 16px; }

    /* 5B. KANBAN BOARD VIEW */
    .kanban-board-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
      align-items: flex-start;
    }
    @media (max-width: 900px) {
      .kanban-board-grid { grid-template-columns: 1fr; }
    }
    .kanban-column {
      background: var(--bg-app);
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-lg);
      padding: 1.25rem;
      min-height: 480px;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .kanban-column.highlight-col {
      background: #ffffff;
      border-color: #ffd1c7;
      box-shadow: 0 4px 20px rgba(255, 88, 51, 0.05);
    }
    .column-header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .col-title-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .col-pip {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--text-muted);
    }
    .col-pip.amber,
    .col-pip.terracotta,
    .col-pip.sage {
      background: var(--text-primary);
    }
    .column-header-bar h4 {
      font-size: 0.8125rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .col-count-badge {
      font-size: 0.6875rem;
      font-weight: 700;
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      padding: 0.1rem 0.45rem;
      border-radius: 9999px;
      color: var(--text-secondary);
    }

    .column-cards-stream {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      flex: 1;
    }
    .kanban-item-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 12px;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      box-shadow: 0 1px 3px rgba(24, 25, 27, 0.03);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .kanban-item-card:hover {
      border-color: var(--border-bright);
      box-shadow: 0 6px 16px rgba(24, 25, 27, 0.06);
      transform: translateY(-2px);
    }
    .kanban-item-card.is-completed {
      opacity: 0.6;
      background: #f7f3ec;
    }
    .k-top-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .k-quick-check {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      border: 1.5px solid var(--border-medium);
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
      padding: 0;
    }
    .k-quick-check:hover { border-color: #111111; color: #111111; }
    .k-quick-check.done { background: #111111; color: #ffffff; border-color: #111111; }
    .k-quick-check .material-symbols-outlined { font-size: 14px; font-weight: 800; }
    .k-task-title {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.3;
    }
    .k-task-desc {
      font-size: 0.75rem;
      color: var(--text-muted);
      line-height: 1.4;
    }
    .k-bottom-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 0.35rem;
      border-top: 1px solid var(--border-subtle);
      margin-top: 0.25rem;
    }
    .k-due { font-size: 0.6875rem; color: var(--text-muted); font-weight: 600; }
    .k-focus-icon {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
    }
    .k-focus-icon:hover { color: #111111; }
    .k-focus-icon .material-symbols-outlined { font-size: 16px; }

    /* Loading Card */
    .fancy-loading-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 20px;
      padding: 3.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    /* Empty State */
    .empty-starter-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 24px;
      padding: 2.75rem 2rem;
      box-shadow: 0 4px 25px rgba(24, 25, 27, 0.03);
      text-align: center;
    }
    .starter-hero { max-width: 480px; margin: 0 auto 2.25rem; }
    .spark-icon-circle {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      color: var(--text-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.25rem;
    }
    .spark-icon-circle .material-symbols-outlined { font-size: 26px; }
    .starter-hero h2 { font-size: 1.35rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.5rem; }
    .starter-hero p { font-size: 0.875rem; color: var(--text-secondary); line-height: 1.5; }

    .templates-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      max-width: 820px;
      margin: 0 auto;
    }
    @media (max-width: 768px) { .templates-grid { grid-template-columns: 1fr; } }
    .template-item {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 1rem 1.15rem;
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-md);
      cursor: pointer;
      text-align: left;
      transition: all 0.15s ease;
    }
    .template-item:hover {
      background: var(--bg-surface-hover);
      border-color: var(--border-bright);
      transform: translateY(-1px);
    }
    .t-icon-box {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      color: var(--text-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .t-icon-box .material-symbols-outlined { font-size: 20px; }
    .t-text { flex: 1; min-width: 0; }
    .t-name { display: block; font-size: 0.875rem; font-weight: 700; color: var(--text-primary); }
    .t-sub { font-size: 0.75rem; color: var(--text-muted); }
    .t-add { color: var(--text-secondary); font-size: 20px; }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(24, 25, 27, 0.45);
      backdrop-filter: blur(6px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .modal-card {
      background: #ffffff;
      border-radius: 24px;
      width: 100%;
      max-width: 520px;
      box-shadow: 0 25px 50px -12px rgba(24, 25, 27, 0.25);
      border: 1px solid var(--border-medium);
      overflow: hidden;
      animation: modalSlide 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes modalSlide {
      from { transform: translateY(12px) scale(0.97); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 1.75rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .modal-head h3 { font-size: 1.15rem; font-weight: 800; color: var(--text-primary); }
    .modal-close-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0.25rem;
      border-radius: 6px;
    }
    .modal-close-btn:hover { color: var(--text-primary); background: var(--bg-app); }

    .modal-form {
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .form-field label {
      font-size: 0.8125rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .input-ctrl {
      padding: 0.75rem 1rem;
      background: var(--bg-app);
      border: 1.5px solid var(--border-medium);
      border-radius: 12px;
      font-size: 0.875rem;
      color: var(--text-primary);
      font-family: inherit;
      transition: all 0.15s ease;
      width: 100%;
    }
    .input-ctrl:focus {
      outline: none;
      background: #ffffff;
      border-color: #111111;
      box-shadow: 0 0 0 2px rgba(17, 17, 17, 0.08);
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .modal-foot {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--border-subtle);
    }
    .btn {
      padding: 0.65rem 1.25rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.15s ease;
    }
    .btn-secondary { background: var(--bg-app); color: var(--text-secondary); border: 1px solid var(--border-medium); }
    .btn-secondary:hover { background: #f3efe9; color: var(--text-primary); }
    .btn-primary { background: #18191b; color: #ffffff; box-shadow: 0 4px 14px rgba(24, 25, 27, 0.2); }
    .btn-primary:hover:not(:disabled) { background: #2b2c30; }
    .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
  `]
})
export class TasksComponent implements OnInit {
  private taskService = inject(TaskService);
  private cdr = inject(ChangeDetectorRef);
  timer = inject(TimerService);

  tasks: Task[] = [];
  loading = false;

  viewMode: 'list' | 'board' = 'list';
  filterStatus: 'ALL' | 'PENDING' | 'HIGH' | 'COMPLETED' = 'ALL';

  quickTitle = '';
  quickPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' = 'MEDIUM';

  showModal = false;
  editingId: number | null = null;
  formTitle = '';
  formPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' = 'MEDIUM';
  formDueDate = '';
  formCategory = 'Sprint';
  formDescription = '';

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.taskService.getTasks().subscribe({
      next: res => {
        this.tasks = res?.data || [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });

    // Fallback safety to ensure never stuck
    setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.cdr.markForCheck();
      }
    }, 1500);
  }

  get filteredTasks(): Task[] {
    switch (this.filterStatus) {
      case 'PENDING':
        return this.tasks.filter(t => t.status !== 'COMPLETED');
      case 'HIGH':
        return this.tasks.filter(t => t.priority === 'HIGH' && t.status !== 'COMPLETED');
      case 'COMPLETED':
        return this.tasks.filter(t => t.status === 'COMPLETED');
      default:
        return this.tasks;
    }
  }

  getPendingTasks(): Task[] {
    return this.tasks.filter(t => t.status !== 'COMPLETED' && t.priority !== 'HIGH');
  }

  getHighPriorityTasks(): Task[] {
    return this.tasks.filter(t => t.priority === 'HIGH' && t.status !== 'COMPLETED');
  }

  getCompletedTasksList(): Task[] {
    return this.tasks.filter(t => t.status === 'COMPLETED');
  }

  setFilter(f: 'ALL' | 'PENDING' | 'HIGH' | 'COMPLETED'): void {
    this.filterStatus = f;
    this.cdr.markForCheck();
  }

  getPendingCount(): number {
    return this.tasks.filter(t => t.status !== 'COMPLETED').length;
  }

  getCompletedCount(): number {
    return this.tasks.filter(t => t.status === 'COMPLETED').length;
  }

  getHighPriorityCount(): number {
    return this.tasks.filter(t => t.priority === 'HIGH' && t.status !== 'COMPLETED').length;
  }

  getOverdueCount(): number {
    const today = new Date().toISOString().split('T')[0];
    return this.tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== 'COMPLETED').length;
  }

  isOverdue(t: Task): boolean {
    if (!t.dueDate || t.status === 'COMPLETED') return false;
    const today = new Date().toISOString().split('T')[0];
    return t.dueDate < today;
  }

  createInlineTask(): void {
    const title = this.quickTitle.trim();
    if (!title) return;

    const today = new Date().toISOString().split('T')[0];
    const payload: TaskRequest = {
      title,
      priority: this.quickPriority,
      dueDate: today,
      category: 'Sprint'
    };

    this.taskService.createTask(payload).subscribe({
      next: res => {
        if (res?.data) {
          this.tasks.unshift(res.data);
          this.quickTitle = '';
          this.cdr.markForCheck();
        }
      },
      error: () => {
        // Optimistic local add
        const mock: Task = {
          id: Date.now(),
          title,
          priority: this.quickPriority,
          dueDate: today,
          category: 'Sprint',
          status: 'PENDING',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        this.tasks.unshift(mock);
        this.quickTitle = '';
        this.cdr.markForCheck();
      }
    });
  }

  seedTask(title: string, priority: 'HIGH' | 'MEDIUM' | 'LOW', category: string): void {
    const today = new Date().toISOString().split('T')[0];
    const payload: TaskRequest = {
      title,
      priority,
      category,
      dueDate: today
    };

    this.taskService.createTask(payload).subscribe({
      next: res => {
        if (res?.data) {
          this.tasks.unshift(res.data);
          this.cdr.markForCheck();
        }
      },
      error: () => {
        const mock: Task = {
          id: Date.now(),
          title,
          priority,
          category,
          dueDate: today,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        this.tasks.unshift(mock);
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal(): void {
    this.editingId = null;
    this.formTitle = '';
    this.formPriority = 'MEDIUM';
    this.formDueDate = new Date().toISOString().split('T')[0];
    this.formCategory = 'Sprint';
    this.formDescription = '';
    this.showModal = true;
  }

  openEditModal(t: Task): void {
    this.editingId = t.id;
    this.formTitle = t.title;
    this.formPriority = (t.priority as any) || 'MEDIUM';
    this.formDueDate = t.dueDate || '';
    this.formCategory = t.category || 'Sprint';
    this.formDescription = t.description || '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveTask(): void {
    const payload: TaskRequest = {
      title: this.formTitle.trim(),
      priority: this.formPriority,
      dueDate: this.formDueDate || undefined,
      category: this.formCategory.trim() || undefined,
      description: this.formDescription.trim() || undefined
    };

    if (this.editingId) {
      this.taskService.updateTask(this.editingId, payload).subscribe({
        next: res => {
          const idx = this.tasks.findIndex(t => t.id === this.editingId);
          if (idx !== -1 && res?.data) {
            this.tasks[idx] = res.data;
          }
          this.closeModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    } else {
      this.taskService.createTask(payload).subscribe({
        next: res => {
          if (res?.data) {
            this.tasks.unshift(res.data);
          }
          this.closeModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    }
  }

  toggleTask(t: Task): void {
    const newStatus = t.status !== 'COMPLETED';
    t.status = newStatus ? 'COMPLETED' : 'PENDING';
    this.cdr.markForCheck();

    this.taskService.toggleComplete(t.id, newStatus).subscribe({
      next: () => this.cdr.markForCheck(),
      error: () => this.cdr.markForCheck()
    });
  }

  deleteTask(id: number): void {
    if (!confirm('Are you sure you want to delete this task?')) return;
    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.cdr.markForCheck();
      },
      error: () => {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.cdr.markForCheck();
      }
    });
  }
}
