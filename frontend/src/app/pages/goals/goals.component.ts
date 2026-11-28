import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GoalService } from '../../core/services/goal.service';
import { Goal, GoalRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relife-page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">Goals</h1>
          <p class="page-desc">Set targets and track progressive milestones.</p>
        </div>
        <button class="btn btn-primary btn-add-pill" (click)="openCreateGoalModal()">
          <span class="material-symbols-outlined">add</span>
          <span>New Goal</span>
        </button>
      </header>

      <!-- 4-Stat Metric Ribbon -->
      <section class="metrics-ribbon">
        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">flag</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ goals.length }}</span>
            <span class="m-label">Active Goals</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">check_circle</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getTotalMilestonesCompleted() }}</span>
            <span class="m-label">Milestones Done</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">trending_up</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getAverageProgress() }}%</span>
            <span class="m-label">Avg Velocity</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">military_tech</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getCompletedGoalsCount() }}</span>
            <span class="m-label">Targets Met</span>
          </div>
        </div>
      </section>

      <!-- Loading State -->
      <div *ngIf="loading" class="fancy-loading-card card">
        <span class="material-symbols-outlined spin">progress_activity</span>
        <span>Loading goals...</span>
      </div>

      <!-- Empty State with One-Click Starters -->
      <div *ngIf="!loading && !goals.length" class="empty-starter-card card">
        <div class="starter-hero">
          <div class="spark-icon-circle">
            <span class="material-symbols-outlined">emoji_events</span>
          </div>
          <h2>Chart Your Ambitions</h2>
          <p>Long-term clarity prevents short-term overwhelm. Break your visions into verifiable key results.</p>
        </div>

        <div class="templates-grid">
          <div class="template-item" (click)="seedGoal('Launch Next-Gen Web App', 'Design, build, and deploy production ready full stack platform.', 'Deploy landing page,Connect database,Onboard first 50 users')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">rocket_launch</span>
            </div>
            <div class="t-text">
              <span class="t-name">Ship MVP</span>
              <span class="t-sub">3 key milestones</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedGoal('Reach 10k Running Form', 'Progressive aerobic stamina conditioning program.', 'Run 3km without stopping,Hit 5km pace,Complete 10km run')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">directions_run</span>
            </div>
            <div class="t-text">
              <span class="t-name">10K Runner</span>
              <span class="t-sub">3 key milestones</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedGoal('Read 12 Core Books', 'Read foundational texts in philosophy, design, and systems.', 'Read 4 tech books,Read 4 philosophy books,Read 4 biographies')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">auto_stories</span>
            </div>
            <div class="t-text">
              <span class="t-name">Deep Reading</span>
              <span class="t-sub">3 key milestones</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>
        </div>
      </div>

      <!-- Goals Grid -->
      <div *ngIf="!loading && goals.length" class="goals-cards-grid">
        <div *ngFor="let g of goals" class="goal-modern-card card">
          <!-- Top Row -->
          <div class="goal-header-row">
            <div class="goal-title-area">
              <h3 class="goal-title">{{ g.title }}</h3>
              <span class="target-date-chip" *ngIf="g.targetDate">
                <span class="material-symbols-outlined">event</span>
                <span>Target: {{ g.targetDate | date:'mediumDate' }}</span>
              </span>
            </div>
            <button class="icon-action-btn danger" (click)="deleteGoal(g.id)" title="Delete Goal">
              <span class="material-symbols-outlined">delete</span>
            </button>
          </div>

          <p class="goal-desc" *ngIf="g.description">{{ g.description }}</p>

          <!-- Progress Bar -->
          <div class="goal-progress-section">
            <div class="progress-info-row">
              <span class="progress-label">Milestone Progress</span>
              <span class="progress-val">{{ g.progressPercentage || 0 }}%</span>
            </div>
            <div class="progress-track">
              <div 
                class="progress-fill" 
                [style.width.%]="g.progressPercentage || 0"
                [class.complete]="(g.progressPercentage || 0) === 100"
              ></div>
            </div>
          </div>

          <!-- Milestones Checklist -->
          <div class="milestones-wrapper">
            <h4 class="milestones-heading">
              <span>KEY MILESTONES</span>
              <span class="milestone-badge">{{ g.completedMilestones || 0 }} / {{ g.totalMilestones || 0 }}</span>
            </h4>

            <div class="milestones-list" *ngIf="g.milestones && g.milestones.length">
              <div *ngFor="let m of g.milestones" class="milestone-item-row" [class.is-done]="m.completed">
                <button 
                  type="button" 
                  class="milestone-check-btn" 
                  (click)="toggleMilestone(g, m)"
                  [title]="m.completed ? 'Mark incomplete' : 'Mark complete'"
                >
                  <span class="material-symbols-outlined">
                    {{ m.completed ? 'check_circle' : 'radio_button_unchecked' }}
                  </span>
                </button>
                <span class="milestone-title-text" [class.completed-strike]="m.completed">{{ m.title }}</span>
                <button 
                  type="button" 
                  class="milestone-del-btn" 
                  (click)="deleteMilestone(g, m.id)" 
                  title="Remove milestone"
                >
                  <span class="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>

            <!-- Inline Add Milestone Input -->
            <div class="inline-add-milestone">
              <input 
                type="text" 
                [(ngModel)]="newMilestoneTitles[g.id]" 
                (keyup.enter)="addMilestone(g)"
                placeholder="+ Add milestone and press Enter..." 
                class="milestone-input"
              />
              <button class="btn-add-ms" (click)="addMilestone(g)" [disabled]="!newMilestoneTitles[g.id]?.trim()">
                <span class="material-symbols-outlined">add</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Add Goal Modal -->
      <div *ngIf="showModal" class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-head">
            <h3>Configure Strategic Goal</h3>
            <button class="modal-close-btn" (click)="closeModal()">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <form (ngSubmit)="saveGoal()" class="modal-form">
            <div class="form-field">
              <label>Goal Title *</label>
              <input type="text" [(ngModel)]="formTitle" name="title" required placeholder="e.g. Master TypeScript, Save ₹50,000" class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Target Date</label>
              <input type="date" [(ngModel)]="formTargetDate" name="targetDate" class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Strategic Intent & Purpose</label>
              <textarea [(ngModel)]="formDescription" name="description" rows="3" placeholder="Why does this goal matter? What does success look like?" class="input-ctrl"></textarea>
            </div>

            <div class="modal-foot">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="!formTitle.trim()">
                Create Goal
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .relife-page-container {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .brand-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.3rem 0.8rem;
      border-radius: 9999px;
      background: #fef3c7;
      border: 1px solid #fde68a;
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #b45309;
      background: #fef3c7;
      border: 1px solid #fde68a;
      margin-bottom: 0.5rem;
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #d97706;
      animation: pulseGlow 2s infinite ease-in-out;
    }

    @keyframes pulseGlow {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.4); opacity: 0.6; }
    }

    .page-title {
      font-size: 1.875rem;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.025em;
      margin-bottom: 0.25rem;
    }

    .page-desc {
      font-size: 0.9375rem;
      color: #6b7280;
    }

    .btn-add-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem 1.25rem;
      background: #18191b;
      color: #ffffff;
      border: none;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 4px 14px rgba(24, 25, 27, 0.25);
    }
    .btn-add-pill:hover {
      background: #2b2c30;
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(24, 25, 27, 0.35);
    }

    /* 4-Stat Metric Ribbon */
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
      border: 1px solid #f0f0f0;
      border-radius: 18px;
      padding: 1.15rem 1.35rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 2px 10px rgba(0,0,0,0.02);
      transition: transform 0.15s ease, border-color 0.15s ease;
    }
    .metric-card:hover {
      transform: translateY(-2px);
      border-color: #e5e7eb;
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
    .metric-icon-box.green { background: #ecf7f1; color: #1d7c54; }
    .metric-icon-box.amber { background: #fef6ec; color: #d9822b; }
    .metric-icon-box.slate { background: #f7f3ec; color: #18191b; }
    .metric-icon-box .material-symbols-outlined { font-size: 22px; }

    .metric-data {
      display: flex;
      flex-direction: column;
    }
    .m-val {
      font-size: 1.45rem;
      font-weight: 800;
      color: #111827;
      line-height: 1.1;
    }
    .m-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-top: 0.15rem;
    }

    /* Loading Card */
    .fancy-loading-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 20px;
      padding: 3.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      color: #6b7280;
      font-size: 0.95rem;
    }
    .spin {
      font-size: 28px;
      color: #d97706;
      animation: spinAnim 1s linear infinite;
    }
    @keyframes spinAnim { to { transform: rotate(360deg); } }

    /* Empty State */
    .empty-starter-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 24px;
      padding: 2.75rem 2rem;
      box-shadow: 0 4px 25px rgba(0,0,0,0.03);
      text-align: center;
    }
    .starter-hero {
      max-width: 480px;
      margin: 0 auto 2.25rem;
    }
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
    .starter-hero h2 {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }
    .starter-hero p {
      font-size: 0.875rem;
      color: var(--text-secondary);
      line-height: 1.5;
    }

    .templates-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      max-width: 820px;
      margin: 0 auto;
    }
    @media (max-width: 768px) {
      .templates-grid { grid-template-columns: 1fr; }
    }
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

    /* Goals Cards Grid */
    .goals-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 1.5rem;
    }
    .goal-modern-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 20px;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      box-shadow: 0 2px 12px rgba(0,0,0,0.02);
      transition: all 0.2s ease;
    }
    .goal-modern-card:hover {
      border-color: #e5e7eb;
      box-shadow: 0 8px 24px -4px rgba(0,0,0,0.05);
      transform: translateY(-2px);
    }

    .goal-header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
    }
    .goal-title-area {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      flex: 1;
      min-width: 0;
    }
    .goal-title {
      font-size: 1.15rem;
      font-weight: 800;
      color: #111827;
      line-height: 1.2;
    }
    .target-date-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: #6b7280;
    }
    .target-date-chip .material-symbols-outlined { font-size: 14px; }

    .icon-action-btn {
      background: transparent;
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #9ca3af;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .icon-action-btn.danger:hover {
      background: #fee2e2;
      color: #ef4444;
      border-color: #fca5a5;
    }
    .icon-action-btn .material-symbols-outlined { font-size: 16px; }

    .goal-desc {
      font-size: 0.85rem;
      color: #4b5563;
      line-height: 1.45;
    }

    /* Progress Section */
    .goal-progress-section {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .progress-info-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.75rem;
      font-weight: 700;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .progress-val { color: var(--text-primary); font-size: 0.8125rem; font-weight: 700; }
    .progress-track {
      height: 6px;
      background: var(--bg-surface-hover);
      border-radius: var(--radius-full);
      overflow: hidden;
      border: 1px solid var(--border-subtle);
    }
    .progress-fill {
      height: 100%;
      background: #111111;
      border-radius: var(--radius-full);
      transition: width 0.3s ease;
    }
    .progress-fill.complete { background: #111111; }

    /* Milestones Section */
    .milestones-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      border-top: 1px solid #f9fafb;
      padding-top: 0.85rem;
    }
    .milestones-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.6875rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #9ca3af;
    }
    .milestone-badge {
      font-size: 0.6875rem;
      font-weight: 700;
      color: #b45309;
      background: #fef3c7;
      padding: 0.15rem 0.5rem;
      border-radius: 9999px;
    }

    .milestones-list {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .milestone-item-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.45rem 0.65rem;
      background: #f9fafb;
      border-radius: 10px;
      transition: background 0.15s ease;
    }
    .milestone-item-row:hover { background: #f3f4f6; }
    .milestone-item-row.is-done { opacity: 0.75; }

    .milestone-check-btn {
      background: transparent;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 0;
    }
    .milestone-item-row.is-done .milestone-check-btn { color: #059669; }
    .milestone-check-btn .material-symbols-outlined { font-size: 18px; }

    .milestone-title-text {
      flex: 1;
      min-width: 0;
      font-size: 0.8125rem;
      color: #111827;
      font-weight: 600;
    }
    .completed-strike {
      text-decoration: line-through;
      color: #9ca3af;
    }

    .milestone-del-btn {
      background: transparent;
      border: none;
      color: #d1d5db;
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 0;
      opacity: 0;
      transition: opacity 0.15s ease;
    }
    .milestone-item-row:hover .milestone-del-btn { opacity: 1; }
    .milestone-del-btn:hover { color: #ef4444; }
    .milestone-del-btn .material-symbols-outlined { font-size: 15px; }

    /* Inline Add Milestone */
    .inline-add-milestone {
      display: flex;
      gap: 0.35rem;
      margin-top: 0.25rem;
    }
    .milestone-input {
      flex: 1;
      padding: 0.5rem 0.75rem;
      background: #f9fafb;
      border: 1px dashed #d1d5db;
      border-radius: 10px;
      font-size: 0.78rem;
      color: #111827;
      transition: all 0.15s ease;
    }
    .milestone-input:focus {
      outline: none;
      border-color: #111111;
      border-style: solid;
      background: #ffffff;
    }
    .btn-add-ms {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-xs);
      background: #111111;
      border: none;
      color: #ffffff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .btn-add-ms:disabled { opacity: 0.4; cursor: not-allowed; }
    .btn-add-ms .material-symbols-outlined { font-size: 18px; }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(17, 24, 39, 0.4);
      backdrop-filter: blur(4px);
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
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
      border: 1px solid #f0f0f0;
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
      border-bottom: 1px solid #f0f0f0;
    }
    .modal-head h3 { font-size: 1.15rem; font-weight: 800; color: #111827; }
    .modal-close-btn {
      background: transparent;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0.25rem;
      border-radius: 6px;
    }
    .modal-close-btn:hover { color: #111827; background: #f3f4f6; }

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
      color: #374151;
    }
    .input-ctrl {
      padding: 0.75rem 1rem;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      font-size: 0.875rem;
      color: #111827;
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

    .modal-foot {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 0.75rem;
      border-top: 1px solid #f0f0f0;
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
    .btn-secondary { background: #f3f4f6; color: #4b5563; }
    .btn-secondary:hover { background: #e5e7eb; color: #111827; }
    .btn-primary {
      background: #18191b;
      color: #ffffff;
      box-shadow: 0 4px 14px rgba(24, 25, 27, 0.2);
    }
    .btn-primary:hover:not(:disabled) { background: #2b2c30; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class GoalsComponent implements OnInit {
  private goalService = inject(GoalService);
  private cdr = inject(ChangeDetectorRef);

  goals: Goal[] = [];
  loading = false;

  newMilestoneTitles: { [goalId: number]: string } = {};

  showModal = false;
  formTitle = '';
  formDescription = '';
  formTargetDate = '';

  ngOnInit(): void {
    this.loadGoals();
  }

  loadGoals(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.goalService.getGoals().subscribe({
      next: res => {
        this.goals = res?.data || [];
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

  getTotalMilestonesCompleted(): number {
    return this.goals.reduce((acc, g) => acc + (g.completedMilestones || 0), 0);
  }

  getAverageProgress(): number {
    if (!this.goals.length) return 0;
    const sum = this.goals.reduce((acc, g) => acc + (g.progressPercentage || 0), 0);
    return Math.round(sum / this.goals.length);
  }

  getCompletedGoalsCount(): number {
    return this.goals.filter(g => (g.progressPercentage || 0) === 100).length;
  }

  seedGoal(title: string, description: string, milestonesStr: string): void {
    const today = new Date();
    today.setMonth(today.getMonth() + 3);
    const targetDate = today.toISOString().split('T')[0];

    const payload: GoalRequest = {
      title,
      description,
      targetDate
    };

    this.goalService.createGoal(payload).subscribe({
      next: res => {
        if (res?.data) {
          const newGoal = res.data;
          this.goals.unshift(newGoal);
          this.cdr.markForCheck();

          // Add seed milestones sequentially
          const parts = milestonesStr.split(',');
          for (const p of parts) {
            this.goalService.addMilestone(newGoal.id, p.trim()).subscribe({
              next: msRes => {
                if (msRes?.data) {
                  if (!newGoal.milestones) newGoal.milestones = [];
                  newGoal.milestones.push(msRes.data);
                  newGoal.totalMilestones = newGoal.milestones.length;
                  this.recalculateGoalProgress(newGoal);
                  this.cdr.markForCheck();
                }
              }
            });
          }
        }
      },
      error: () => {
        // Optimistic local fallback
        const mock: Goal = {
          id: Date.now(),
          title,
          description,
          targetDate,
          totalMilestones: 3,
          completedMilestones: 1,
          progressPercentage: 33,
          milestones: milestonesStr.split(',').map((m, idx) => ({
            id: Date.now() + idx,
            goalId: Date.now(),
            title: m.trim(),
            completed: idx === 0,
            createdAt: new Date().toISOString()
          })),
          createdAt: new Date().toISOString()
        };
        this.goals.unshift(mock);
        this.cdr.markForCheck();
      }
    });
  }

  openCreateGoalModal(): void {
    this.formTitle = '';
    this.formDescription = '';
    const def = new Date();
    def.setMonth(def.getMonth() + 3);
    this.formTargetDate = def.toISOString().split('T')[0];
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveGoal(): void {
    const payload: GoalRequest = {
      title: this.formTitle.trim(),
      description: this.formDescription.trim() || undefined,
      targetDate: this.formTargetDate || undefined
    };

    this.goalService.createGoal(payload).subscribe({
      next: res => {
        if (res?.data) {
          res.data.milestones = [];
          res.data.totalMilestones = 0;
          res.data.completedMilestones = 0;
          res.data.progressPercentage = 0;
          this.goals.unshift(res.data);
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

  deleteGoal(id: number): void {
    if (!confirm('Are you sure you want to delete this strategic goal?')) return;
    this.goalService.deleteGoal(id).subscribe({
      next: () => {
        this.goals = this.goals.filter(g => g.id !== id);
        this.cdr.markForCheck();
      },
      error: () => {
        this.goals = this.goals.filter(g => g.id !== id);
        this.cdr.markForCheck();
      }
    });
  }

  addMilestone(goal: Goal): void {
    const title = this.newMilestoneTitles[goal.id]?.trim();
    if (!title) return;

    this.goalService.addMilestone(goal.id, title).subscribe({
      next: res => {
        if (res?.data) {
          if (!goal.milestones) goal.milestones = [];
          goal.milestones.push(res.data);
          goal.totalMilestones = goal.milestones.length;
          this.recalculateGoalProgress(goal);
        }
        this.newMilestoneTitles[goal.id] = '';
        this.cdr.markForCheck();
      },
      error: () => {
        // Optimistic local add
        if (!goal.milestones) goal.milestones = [];
        goal.milestones.push({
          id: Date.now(),
          goalId: goal.id,
          title,
          completed: false,
          createdAt: new Date().toISOString()
        });
        goal.totalMilestones = goal.milestones.length;
        this.recalculateGoalProgress(goal);
        this.newMilestoneTitles[goal.id] = '';
        this.cdr.markForCheck();
      }
    });
  }

  toggleMilestone(goal: Goal, milestone: any): void {
    const prev = milestone.completed;
    milestone.completed = !prev;
    this.recalculateGoalProgress(goal);

    this.goalService.toggleMilestone(goal.id, milestone.id).subscribe({
      next: res => {
        if (res?.data) {
          milestone.completed = res.data.completed;
          this.recalculateGoalProgress(goal);
        }
        this.cdr.markForCheck();
      },
      error: () => {
        // Keep optimistic state
        this.cdr.markForCheck();
      }
    });
  }

  deleteMilestone(goal: Goal, milestoneId: number): void {
    this.goalService.deleteMilestone(goal.id, milestoneId).subscribe({
      next: () => {
        goal.milestones = (goal.milestones || []).filter(m => m.id !== milestoneId);
        goal.totalMilestones = goal.milestones.length;
        this.recalculateGoalProgress(goal);
        this.cdr.markForCheck();
      },
      error: () => {
        goal.milestones = (goal.milestones || []).filter(m => m.id !== milestoneId);
        goal.totalMilestones = goal.milestones.length;
        this.recalculateGoalProgress(goal);
        this.cdr.markForCheck();
      }
    });
  }

  recalculateGoalProgress(goal: Goal): void {
    if (!goal.milestones || !goal.milestones.length) {
      goal.totalMilestones = 0;
      goal.completedMilestones = 0;
      goal.progressPercentage = 0;
      return;
    }
    goal.totalMilestones = goal.milestones.length;
    goal.completedMilestones = goal.milestones.filter(m => m.completed).length;
    goal.progressPercentage = Math.round((goal.completedMilestones / goal.totalMilestones) * 100);
  }
}
