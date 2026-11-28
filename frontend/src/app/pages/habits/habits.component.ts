import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HabitService } from '../../core/services/habit.service';
import { Habit } from '../../core/models/api.models';

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="habits-master-viewport">
      <!-- 1. Executive Habits Header -->
      <header class="habits-hero-header">
        <div class="header-titles">
          <h1 class="page-title">Habits</h1>
          <p class="page-sub">Track daily consistency and build non-negotiable routines.</p>
        </div>

        <button class="btn btn-primary btn-add-hero" (click)="openCreateModal()">
          <span class="material-symbols-outlined">add</span>
          <span>New Habit</span>
        </button>
      </header>

      <!-- 2. Momentum Velocity Ribbon -->
      <section class="metrics-ribbon">
        <div class="metric-card card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">repeat</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ habits.length }}</span>
            <span class="m-label">Active Habits</span>
          </div>
        </div>

        <div class="metric-card card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">task_alt</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getCompletedTodayCount() }} / {{ habits.length }}</span>
            <span class="m-label">Checked Today</span>
          </div>
        </div>

        <div class="metric-card card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">local_fire_department</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getMaxStreak() }} days</span>
            <span class="m-label">Top Streak</span>
          </div>
        </div>

        <div class="metric-card card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">speed</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getVelocityPercentage() }}%</span>
            <span class="m-label">Completion Rate</span>
          </div>
        </div>
      </section>

      <!-- Loading State -->
      <div *ngIf="loading" class="fancy-loading-card card">
        <span class="material-symbols-outlined spin">progress_activity</span>
        <span>Loading daily rituals...</span>
      </div>

      <!-- Empty State with One-Click Starters -->
      <div *ngIf="!loading && !habits.length" class="empty-starter-card card">
        <div class="starter-hero">
          <div class="spark-icon-circle">
            <span class="material-symbols-outlined">spa</span>
          </div>
          <h2>Start Your First Daily Routine</h2>
          <p>Consistency compounds faster than intensity. Pick a proven routine below to start your streak.</p>
        </div>

        <div class="templates-grid">
          <div class="template-item" (click)="seedTemplate('Morning Mindfulness & Stillness', '15 mins silence before touching screens', 'DAILY')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">self_improvement</span>
            </div>
            <div class="t-text">
              <span class="t-name">Mindfulness</span>
              <span class="t-sub">15 mins daily • Mental Clarity</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedTemplate('90-Minute Deep Work Block', 'Uninterrupted creative flow before noon', 'DAILY')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">timer</span>
            </div>
            <div class="t-text">
              <span class="t-name">Deep Work Block</span>
              <span class="t-sub">90 mins daily • Output</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedTemplate('Physical Movement & Sweat', 'Gym workout, brisk run, or intense mobility', 'DAILY')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">fitness_center</span>
            </div>
            <div class="t-text">
              <span class="t-name">Physical Training</span>
              <span class="t-sub">45 mins daily • Vitality</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>
        </div>
      </div>

      <!-- 3. Habits Matrix Bento Grid -->
      <div *ngIf="!loading && habits.length" class="habits-cards-matrix">
        <div *ngFor="let h of habits" class="habit-luxury-card card" [class.is-done-today]="h.completedToday">
          <div class="habit-card-top">
            <div class="habit-brand-cluster">
              <div class="habit-icon-pip" [class.done]="h.completedToday">
                <span class="material-symbols-outlined">{{ h.completedToday ? 'check' : 'repeat' }}</span>
              </div>
              <div class="habit-meta-titles">
                <h3 class="h-name">{{ h.name }}</h3>
                <span class="h-sub" *ngIf="h.description">{{ h.description }}</span>
              </div>
            </div>

            <div class="streak-badge-pod" [class.blazing]="(h.currentStreak || 0) > 3">
              <span class="material-symbols-outlined flame-icon">local_fire_department</span>
              <span class="streak-count-txt">{{ h.currentStreak || 0 }}d</span>
            </div>
          </div>

          <!-- 7-Day Interactive Matrix Strip -->
          <div class="weekly-matrix-strip">
            <span class="matrix-label">Recent Cadence:</span>
            <div class="matrix-bubbles-row">
              <div 
                *ngFor="let day of get7DayMock(h); let idx = index" 
                class="cadence-bubble"
                [class.is-today]="idx === 6"
                [class.bubble-done]="day.done"
              >
                <span class="bubble-day-letter">{{ day.day }}</span>
                <span class="bubble-state-indicator">
                  <span class="material-symbols-outlined" *ngIf="day.done">check</span>
                </span>
              </div>
            </div>
          </div>

          <div class="habit-card-bottom">
            <button 
              type="button" 
              class="btn-toggle-checkin"
              [class.checked]="h.completedToday"
              (click)="toggleLog(h)"
            >
              <span class="material-symbols-outlined">{{ h.completedToday ? 'task_alt' : 'radio_button_unchecked' }}</span>
              <span>{{ h.completedToday ? 'Completed Today' : 'Mark Done for Today' }}</span>
            </button>

            <div class="habit-card-actions">
              <button type="button" class="btn-micro-action" (click)="openEditModal(h)" title="Edit routine">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" class="btn-micro-action danger" (click)="deleteHabit(h.id)" title="Delete routine">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Modal Dialog -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3>{{ editingId ? 'Edit Habit' : 'Create Daily Routine' }}</h3>
            <button class="modal-close-btn" (click)="closeModal()">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <form (ngSubmit)="saveHabit()" class="modal-form">
            <div class="form-field">
              <label>Habit Name *</label>
              <input type="text" [(ngModel)]="formName" name="name" required placeholder="e.g. Read 20 pages, Gym session, Cold shower" class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Frequency</label>
              <select [(ngModel)]="formFrequency" name="frequency" class="input-ctrl">
                <option value="DAILY">Daily (7 days / week)</option>
                <option value="WEEKLY">Weekly Rhythm</option>
              </select>
            </div>

            <div class="form-field">
              <label>Why is this routine important? (Optional)</label>
              <textarea [(ngModel)]="formDescription" name="description" rows="3" placeholder="Connect to identity: e.g. Sets up high-cognitive output for the day" class="input-ctrl"></textarea>
            </div>

            <div class="modal-foot">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="!formName.trim()">
                {{ editingId ? 'Update Habit' : 'Save Habit' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .habits-master-viewport {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
      max-width: 1320px;
      margin: 0 auto;
      animation: pageFadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }

    /* 1. Header */
    .habits-hero-header {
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
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      font-size: 0.6875rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #1d7c54;
      width: fit-content;
    }
    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #1d7c54;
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
    .metric-icon-box.sage { background: #ecfdf5; color: #1d7c54; }
    .metric-icon-box.terracotta { background: #fff1ed; color: #ff5833; }
    .metric-icon-box.amber { background: #fef3c7; color: #d97706; }
    .metric-icon-box.obsidian { background: #18191b; color: #ffffff; }
    .metric-icon-box .material-symbols-outlined { font-size: 22px; }

    .metric-data { display: flex; flex-direction: column; }
    .m-val { font-size: 1.45rem; font-weight: 800; color: var(--text-primary); line-height: 1.1; }
    .m-label { font-size: 0.75rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; margin-top: 0.15rem; }

    /* 3. Habits Matrix Bento Grid */
    .habits-cards-matrix {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
      gap: 1.5rem;
    }
    @media (max-width: 600px) {
      .habits-cards-matrix { grid-template-columns: 1fr; }
    }

    .habit-luxury-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-lg);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      box-shadow: 0 2px 10px rgba(24, 25, 27, 0.02);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .habit-luxury-card:hover {
      border-color: var(--border-bright);
      box-shadow: 0 8px 24px -4px rgba(24, 25, 27, 0.06);
      transform: translateY(-2px);
    }
    .habit-luxury-card.is-done-today {
      border-color: #a7f3d0;
      background: linear-gradient(180deg, #f0fdf4 0%, #ffffff 40%);
    }

    .habit-card-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
    }
    .habit-brand-cluster {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      flex: 1;
      min-width: 0;
    }
    .habit-icon-pip {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: var(--bg-app);
      border: 1px solid var(--border-medium);
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: all 0.2s ease;
    }
    .habit-icon-pip.done {
      background: #111111;
      color: #ffffff;
      border-color: #111111;
    }
    .habit-icon-pip .material-symbols-outlined { font-size: 20px; }

    .habit-meta-titles {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }
    .h-name {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.2;
    }
    .h-sub {
      font-size: 0.78125rem;
      color: var(--text-muted);
      line-height: 1.35;
    }

    .streak-badge-pod {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.25rem 0.65rem;
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
    }
    .streak-badge-pod.blazing {
      background: var(--bg-surface-hover);
      border-color: var(--border-bright);
      color: var(--text-primary);
    }
    .flame-icon { font-size: 16px; }
    .streak-count-txt { font-size: 0.75rem; font-weight: 700; }

    /* 7-Day Matrix Strip */
    .weekly-matrix-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      background: var(--bg-app);
      border-radius: 12px;
      border: 1px solid var(--border-subtle);
    }
    .matrix-label {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--text-muted);
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .matrix-bubbles-row {
      display: flex;
      gap: 0.45rem;
    }
    .cadence-bubble {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: #ffffff;
      border: 1px solid var(--border-medium);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 0.625rem;
      font-weight: 700;
      color: var(--text-muted);
      transition: all 0.15s ease;
    }
    .cadence-bubble.is-today {
      border-color: #111111;
      font-weight: 800;
      color: var(--text-primary);
    }
    .cadence-bubble.bubble-done {
      background: #111111;
      border-color: #111111;
      color: #ffffff;
    }
    .bubble-state-indicator .material-symbols-outlined { font-size: 12px; font-weight: 900; }

    /* Bottom actions */
    .habit-card-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 0.5rem;
      border-top: 1px solid var(--border-subtle);
    }
    .btn-toggle-checkin {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.45rem 0.85rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-medium);
      background: var(--bg-app);
      color: var(--text-secondary);
      font-size: 0.8125rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-toggle-checkin:hover {
      background: #111111;
      color: #ffffff;
      border-color: #111111;
    }
    .btn-toggle-checkin.checked {
      background: #111111;
      color: #ffffff;
      border-color: #111111;
      animation: checkSpring 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .btn-toggle-checkin .material-symbols-outlined { font-size: 16px; }

    .habit-card-actions {
      display: flex;
      gap: 0.25rem;
    }
    .btn-micro-action {
      background: transparent;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-xs);
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-micro-action:hover { background: var(--bg-app); color: var(--text-primary); }
    .btn-micro-action.danger:hover { background: #fee2e2; color: #ef4444; border-color: #fca5a5; }
    .btn-micro-action .material-symbols-outlined { font-size: 16px; }

    /* Empty state */
    .empty-starter-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-lg);
      padding: 2.75rem 2rem;
      box-shadow: none;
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
      max-width: 500px;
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
      border-color: #1d7c54;
      box-shadow: 0 0 0 3px rgba(29, 124, 84, 0.16);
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
  `]
})
export class HabitsComponent implements OnInit {
  private habitService = inject(HabitService);
  private cdr = inject(ChangeDetectorRef);

  habits: Habit[] = [];
  loading = false;

  showModal = false;
  editingId: number | null = null;
  formName = '';
  formDescription = '';
  formFrequency: 'DAILY' | 'WEEKLY' = 'DAILY';

  ngOnInit(): void {
    this.loadHabits();
  }

  loadHabits(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.habitService.getHabits().subscribe({
      next: res => {
        this.habits = res?.data || [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });

    // Fallback safety: ensure loading never gets stuck
    setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.cdr.markForCheck();
      }
    }, 1500);
  }

  getCompletedTodayCount(): number {
    return this.habits.filter(h => h.completedToday).length;
  }

  getVelocityPercentage(): number {
    if (!this.habits.length) return 0;
    return Math.round((this.getCompletedTodayCount() / this.habits.length) * 100);
  }

  getMaxStreak(): number {
    if (!this.habits.length) return 0;
    return Math.max(0, ...this.habits.map(h => h.currentStreak || 0));
  }

  get7DayMock(h: Habit): { day: string; done: boolean }[] {
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const streak = h.currentStreak || 0;
    return days.map((day, i) => {
      const isToday = i === 6;
      const done = isToday ? !!h.completedToday : (6 - i <= streak);
      return { day, done };
    });
  }

  seedTemplate(name: string, description: string, frequency: 'DAILY' | 'WEEKLY'): void {
    this.habitService.createHabit({ name, description, frequency }).subscribe({
      next: res => {
        if (res?.data) {
          this.habits.unshift(res.data);
          this.cdr.markForCheck();
        }
      },
      error: () => {
        const mock: Habit = {
          id: Date.now(),
          name,
          description,
          frequency,
          currentStreak: 1,
          bestStreak: 1,
          completedToday: true,
          createdAt: new Date().toISOString()
        };
        this.habits.unshift(mock);
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal(): void {
    this.editingId = null;
    this.formName = '';
    this.formDescription = '';
    this.formFrequency = 'DAILY';
    this.showModal = true;
  }

  openEditModal(h: Habit): void {
    this.editingId = h.id;
    this.formName = h.name;
    this.formDescription = h.description || '';
    this.formFrequency = h.frequency;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveHabit(): void {
    const payload = {
      name: this.formName.trim(),
      description: this.formDescription.trim() || undefined,
      frequency: this.formFrequency
    };

    if (this.editingId) {
      this.habitService.updateHabit(this.editingId, payload).subscribe({
        next: res => {
          const idx = this.habits.findIndex(h => h.id === this.editingId);
          if (idx !== -1 && res?.data) this.habits[idx] = res.data;
          this.closeModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    } else {
      this.habitService.createHabit(payload).subscribe({
        next: res => {
          if (res?.data) this.habits.unshift(res.data);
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

  toggleLog(habit: Habit): void {
    const today = new Date().toISOString().split('T')[0];
    const newStatus = !habit.completedToday;
    this.habitService.logHabit(habit.id, { logDate: today, completed: newStatus }).subscribe({
      next: () => {
        habit.completedToday = newStatus;
        if (newStatus) {
          habit.currentStreak = (habit.currentStreak || 0) + 1;
        } else {
          habit.currentStreak = Math.max(0, (habit.currentStreak || 1) - 1);
        }
        this.cdr.markForCheck();
      },
      error: () => {
        habit.completedToday = newStatus;
        habit.currentStreak = newStatus ? (habit.currentStreak || 0) + 1 : Math.max(0, (habit.currentStreak || 1) - 1);
        this.cdr.markForCheck();
      }
    });
  }

  deleteHabit(id: number): void {
    if (!confirm('Are you sure you want to delete this habit?')) return;
    this.habitService.deleteHabit(id).subscribe({
      next: () => {
        this.habits = this.habits.filter(h => h.id !== id);
        this.cdr.markForCheck();
      },
      error: () => {
        this.habits = this.habits.filter(h => h.id !== id);
        this.cdr.markForCheck();
      }
    });
  }
}
