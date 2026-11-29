import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';
import { WeeklyReport } from '../../core/models/api.models';

@Component({
  selector: 'app-weekly-report',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="relife-page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <div class="header-pill">
            <span class="material-symbols-outlined">summarize</span>
            <span>WEEKLY EXECUTIVE DIGEST</span>
          </div>
          <h1 class="page-title">Weekly Summary Report</h1>
          <p class="page-desc">Consolidated performance across tasks, habits, calendar, expenses, goals, and notes.</p>
        </div>

        <div class="header-actions no-print">
          <button class="btn btn-outline" (click)="copyTextReport()" [disabled]="!report">
            <span class="material-symbols-outlined">{{ copied ? 'check' : 'content_copy' }}</span>
            <span>{{ copied ? 'Copied' : 'Copy Summary' }}</span>
          </button>
          <button class="btn btn-primary" (click)="printReport()" [disabled]="!report">
            <span class="material-symbols-outlined">print</span>
            <span>Print / PDF</span>
          </button>
        </div>
      </header>

      <!-- Week Navigator Bar -->
      <div class="week-nav-bar card no-print">
        <button class="week-nav-btn" (click)="shiftWeek(-1)">
          <span class="material-symbols-outlined">chevron_left</span>
          <span>Previous Week</span>
        </button>

        <div class="week-range-center">
          <span class="week-range-label">{{ formatDateRange() }}</span>
          <button *ngIf="!isCurrentWeek()" class="current-week-pill" (click)="goToCurrentWeek()">
            Jump to Current Week
          </button>
          <span *ngIf="isCurrentWeek()" class="current-week-tag">Current Week</span>
        </div>

        <button class="week-nav-btn" (click)="shiftWeek(1)" [disabled]="isCurrentWeek()">
          <span>Next Week</span>
          <span class="material-symbols-outlined">chevron_right</span>
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-state card">
        <span class="material-symbols-outlined spin">sync</span>
        <p>Compiling your weekly summary report...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error && !loading" class="error-state card">
        <span class="material-symbols-outlined">error_outline</span>
        <p>{{ error }}</p>
        <button class="btn btn-primary" (click)="loadReport()">Retry</button>
      </div>

      <!-- Report Content -->
      <div *ngIf="report && !loading" class="report-body">
        <!-- Print-Only Header -->
        <div class="print-only-meta">
          <strong>{{ auth.currentUser()?.name || 'RELife User' }}</strong> — Week of {{ formatDateRange() }}
        </div>

        <!-- 4-Stat Executive KPI Ribbon -->
        <div class="kpi-ribbon">
          <div class="kpi-card card">
            <span class="kpi-label">TASKS COMPLETED</span>
            <div class="kpi-val-row">
              <span class="kpi-val">{{ report.tasksCompletedCount }}</span>
              <span class="kpi-badge">{{ report.taskCompletionRate }}% rate</span>
            </div>
            <span class="kpi-sub">{{ report.tasksPendingCount }} pending this week • {{ report.tasksOverdueCount }} overdue</span>
          </div>

          <div class="kpi-card card">
            <span class="kpi-label">HABIT CONSISTENCY</span>
            <div class="kpi-val-row">
              <span class="kpi-val">{{ report.habitConsistencyRate }}%</span>
              <span class="kpi-badge">{{ report.habitCheckInsCount }} check-ins</span>
            </div>
            <span class="kpi-sub">Across {{ report.totalHabitsCount }} active habits • Best streak: {{ report.bestStreak }}d</span>
          </div>

          <div class="kpi-card card">
            <span class="kpi-label">WEEKLY SPENDING</span>
            <div class="kpi-val-row">
              <span class="kpi-val">{{ getCurrencySymbol() }}{{ (report.weeklySpending || 0) | number:'1.0-2' }}</span>
              <span class="kpi-badge" *ngIf="report.previousWeekSpending > 0">{{ getSpendingDeltaLabel() }}</span>
            </div>
            <span class="kpi-sub">Prev week: {{ getCurrencySymbol() }}{{ (report.previousWeekSpending || 0) | number:'1.0-2' }}</span>
          </div>

          <div class="kpi-card card">
            <span class="kpi-label">EVENTS & MILESTONES</span>
            <div class="kpi-val-row">
              <span class="kpi-val">{{ report.eventsCount }}</span>
              <span class="kpi-badge">{{ report.milestonesCompletedCount }} milestones</span>
            </div>
            <span class="kpi-sub">{{ report.notesCreatedCount }} notes created • {{ report.totalGoalsCount }} active goals</span>
          </div>
        </div>

        <!-- 2-Column Detailed Breakdown -->
        <div class="report-grid-duo">
          <!-- Task Execution -->
          <section class="report-section card">
            <div class="section-head">
              <div class="head-left">
                <span class="material-symbols-outlined">check_circle</span>
                <h3>Task Execution</h3>
              </div>
              <a routerLink="/tasks" class="section-link no-print">Open Tasks →</a>
            </div>

            <div class="progress-summary-bar">
              <div class="progress-track">
                <div class="progress-fill" [style.width.%]="report.taskCompletionRate"></div>
              </div>
              <span class="progress-caption">{{ report.tasksCompletedCount }} completed of {{ report.tasksCompletedCount + report.tasksPendingCount }} scheduled</span>
            </div>

            <div *ngIf="report.completedTasks.length === 0" class="empty-block">
              No tasks marked completed during this week.
            </div>

            <ul *ngIf="report.completedTasks.length > 0" class="clean-list">
              <li *ngFor="let t of report.completedTasks" class="clean-list-item">
                <span class="item-dot"></span>
                <div class="item-main">
                  <span class="item-title">{{ t.title }}</span>
                  <span class="item-meta">{{ t.category || 'General' }} • {{ t.priority }}</span>
                </div>
                <span class="item-tag">Done</span>
              </li>
            </ul>
          </section>

          <!-- Habit Consistency -->
          <section class="report-section card">
            <div class="section-head">
              <div class="head-left">
                <span class="material-symbols-outlined">repeat</span>
                <h3>Habit Consistency</h3>
              </div>
              <a routerLink="/habits" class="section-link no-print">Open Habits →</a>
            </div>

            <div *ngIf="report.habitSummaries.length === 0" class="empty-block">
              No habits configured yet.
            </div>

            <div *ngIf="report.habitSummaries.length > 0" class="habit-bars-list">
              <div *ngFor="let h of report.habitSummaries" class="habit-bar-row">
                <div class="habit-bar-top">
                  <span class="habit-name">{{ h.name }}</span>
                  <span class="habit-stats">{{ h.checkInsThisWeek }}/7 days • {{ h.currentStreak }}d streak</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" [style.width.%]="(h.checkInsThisWeek / 7) * 100"></div>
                </div>
              </div>
            </div>
          </section>

          <!-- Financial Summary -->
          <section class="report-section card">
            <div class="section-head">
              <div class="head-left">
                <span class="material-symbols-outlined">payments</span>
                <h3>Expense Breakdown</h3>
              </div>
              <a routerLink="/expenses" class="section-link no-print">Open Expenses →</a>
            </div>

            <div *ngIf="report.categoryBreakdown.length === 0" class="empty-block">
              No expenses recorded during this week.
            </div>

            <div *ngIf="report.categoryBreakdown.length > 0" class="habit-bars-list">
              <div *ngFor="let c of report.categoryBreakdown" class="habit-bar-row">
                <div class="habit-bar-top">
                  <span class="habit-name">{{ c.category }}</span>
                  <span class="habit-stats">{{ getCurrencySymbol() }}{{ c.totalAmount | number:'1.0-2' }} ({{ c.percentage }}%)</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" [style.width.%]="c.percentage"></div>
                </div>
              </div>
            </div>
          </section>

          <!-- Schedule & Knowledge Recap -->
          <section class="report-section card">
            <div class="section-head">
              <div class="head-left">
                <span class="material-symbols-outlined">calendar_month</span>
                <h3>Schedule & Goals Recap</h3>
              </div>
              <a routerLink="/events" class="section-link no-print">Open Calendar →</a>
            </div>

            <div class="recap-mini-grid">
              <div class="recap-mini-box">
                <span class="mini-num">{{ report.milestonesCompletedCount }}</span>
                <span class="mini-lbl">Milestones Completed</span>
              </div>
              <div class="recap-mini-box">
                <span class="mini-num">{{ report.notesCreatedCount }}</span>
                <span class="mini-lbl">Notes Captured</span>
              </div>
            </div>

            <div *ngIf="report.events.length === 0" class="empty-block">
              No calendar events scheduled for this week.
            </div>

            <ul *ngIf="report.events.length > 0" class="clean-list">
              <li *ngFor="let ev of report.events" class="clean-list-item">
                <span class="item-dot"></span>
                <div class="item-main">
                  <span class="item-title">{{ ev.title }}</span>
                  <span class="item-meta">{{ ev.eventDate }} {{ ev.startTime ? '• ' + ev.startTime : '' }} {{ ev.location ? '• ' + ev.location : '' }}</span>
                </div>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .relife-page-container {
      max-width: 1180px;
      margin: 0 auto;
      padding: 2rem 1.5rem 4rem;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.5rem;
      margin-bottom: 1.75rem;
      flex-wrap: wrap;
    }
    .header-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      background: #f4f4f2;
      border: 1px solid #e5e7eb;
      color: #374151;
      padding: 0.25rem 0.65rem;
      border-radius: 9999px;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      margin-bottom: 0.75rem;
    }
    .header-pill .material-symbols-outlined {
      font-size: 0.95rem;
      color: #111111;
    }
    .page-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.02em;
      margin: 0 0 0.4rem;
    }
    .page-desc {
      font-size: 0.92rem;
      color: #6b7280;
      margin: 0;
    }
    .header-actions {
      display: flex;
      gap: 0.75rem;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.65rem 1.2rem;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn .material-symbols-outlined {
      font-size: 1.1rem;
    }
    .btn-primary {
      background: #111111;
      color: #ffffff;
      border: 1px solid #111111;
    }
    .btn-primary:hover:not(:disabled) {
      background: #262626;
    }
    .btn-outline {
      background: #ffffff;
      color: #111111;
      border: 1px solid #e5e7eb;
    }
    .btn-outline:hover:not(:disabled) {
      background: #f9fafb;
      border-color: #d1d5db;
    }
    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .card {
      background: #ffffff;
      border: 1px solid #f0f0f3;
      border-radius: 22px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.045);
    }

    /* Week Nav Bar */
    .week-nav-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.85rem 1.25rem;
      margin-bottom: 1.75rem;
    }
    .week-nav-btn {
      background: transparent;
      border: 1px solid #e5e7eb;
      color: #111827;
      padding: 0.45rem 0.9rem;
      border-radius: 8px;
      font-size: 0.82rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      cursor: pointer;
      transition: background 0.15s;
    }
    .week-nav-btn:hover:not(:disabled) {
      background: #f9fafb;
    }
    .week-nav-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .week-nav-btn .material-symbols-outlined {
      font-size: 1.1rem;
    }
    .week-range-center {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .week-range-label {
      font-size: 0.95rem;
      font-weight: 700;
      color: #111827;
    }
    .current-week-tag {
      font-size: 0.72rem;
      font-weight: 700;
      background: #f6c026;
      color: #0e0e10;
      padding: 0.25rem 0.7rem;
      border-radius: 9999px;
    }
    .current-week-pill {
      font-size: 0.72rem;
      font-weight: 600;
      background: #f4f4f2;
      color: #111111;
      border: 1px solid #e5e7eb;
      padding: 0.2rem 0.65rem;
      border-radius: 9999px;
      cursor: pointer;
    }

    .loading-state, .error-state {
      padding: 3rem 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      color: #6b7280;
    }
    .spin {
      animation: spin 1s linear infinite;
      font-size: 1.75rem;
      color: #111111;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* KPI Ribbon */
    .kpi-ribbon {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.25rem;
      margin-bottom: 1.75rem;
    }
    .kpi-card {
      padding: 1.35rem 1.4rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .kpi-label {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: #9ca3af;
    }
    .kpi-val-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .kpi-val {
      font-size: 1.7rem;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.02em;
    }
    .kpi-badge {
      font-size: 0.74rem;
      font-weight: 600;
      color: #111111;
      background: #f4f4f2;
      border: 1px solid #e5e7eb;
      padding: 0.15rem 0.5rem;
      border-radius: 6px;
    }
    .kpi-sub {
      font-size: 0.76rem;
      color: #6b7280;
    }

    /* Report 2x2 Grid */
    .report-grid-duo {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
    }
    .report-section {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.1rem;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid #f3f4f6;
    }
    .head-left {
      display: flex;
      align-items: center;
      gap: 0.55rem;
    }
    .head-left .material-symbols-outlined {
      font-size: 1.25rem;
      color: #111111;
    }
    .head-left h3 {
      font-size: 1.02rem;
      font-weight: 700;
      color: #111827;
      margin: 0;
    }
    .section-link {
      font-size: 0.78rem;
      font-weight: 600;
      color: #4b5563;
      text-decoration: none;
    }
    .section-link:hover {
      color: #111111;
    }

    .progress-summary-bar {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .progress-track {
      height: 7px;
      background: #f0f0ee;
      border-radius: 9999px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: #f6c026;
      border-radius: 9999px;
      transition: width 0.3s ease;
    }
    .progress-caption {
      font-size: 0.78rem;
      color: #6b7280;
    }

    .habit-bars-list {
      display: flex;
      flex-direction: column;
      gap: 0.95rem;
    }
    .habit-bar-row {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .habit-bar-top {
      display: flex;
      justify-content: space-between;
      font-size: 0.82rem;
    }
    .habit-name {
      font-weight: 600;
      color: #111827;
    }
    .habit-stats {
      color: #6b7280;
      font-size: 0.78rem;
    }

    .clean-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-height: 260px;
      overflow-y: auto;
    }
    .clean-list-item {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0.6rem 0.75rem;
      background: #fafaf9;
      border: 1px solid #f0f0ee;
      border-radius: 10px;
    }
    .item-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #111111;
      flex-shrink: 0;
    }
    .item-main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .item-title {
      font-size: 0.85rem;
      font-weight: 600;
      color: #111827;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .item-meta {
      font-size: 0.74rem;
      color: #6b7280;
    }
    .item-tag {
      font-size: 0.7rem;
      font-weight: 700;
      color: #111111;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      padding: 0.15rem 0.5rem;
      border-radius: 6px;
    }

    .recap-mini-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.85rem;
    }
    .recap-mini-box {
      background: #fafaf9;
      border: 1px solid #f0f0ee;
      border-radius: 10px;
      padding: 0.85rem 1rem;
      display: flex;
      flex-direction: column;
    }
    .mini-num {
      font-size: 1.35rem;
      font-weight: 800;
      color: #111827;
    }
    .mini-lbl {
      font-size: 0.75rem;
      color: #6b7280;
    }

    .empty-block {
      font-size: 0.84rem;
      color: #9ca3af;
      padding: 1.5rem 0;
      text-align: center;
    }

    .print-only-meta {
      display: none;
    }

    @media print {
      .no-print { display: none !important; }
      .print-only-meta {
        display: block;
        margin-bottom: 1rem;
        font-size: 0.9rem;
        color: #374151;
      }
      .relife-page-container { padding: 0; }
      .card { border-color: #d1d5db; break-inside: avoid; }
    }

    @media (max-width: 960px) {
      .kpi-ribbon { grid-template-columns: repeat(2, 1fr); }
      .report-grid-duo { grid-template-columns: 1fr; }
    }
    @media (max-width: 560px) {
      .kpi-ribbon { grid-template-columns: 1fr; }
      .week-nav-bar { flex-direction: column; gap: 0.75rem; }
    }
  `]
})
export class WeeklyReportComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);
  auth = inject(AuthService);

  report: WeeklyReport | null = null;
  loading = true;
  error = '';
  copied = false;

  currentWeekOffset = 0;

  ngOnInit(): void {
    this.loadReport();
  }

  private getMondayIsoForOffset(offsetWeeks: number): string {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = (day === 0 ? -6 : 1 - day) + offsetWeeks * 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    const y = monday.getFullYear();
    const m = String(monday.getMonth() + 1).padStart(2, '0');
    const d = String(monday.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  loadReport(): void {
    this.loading = true;
    this.error = '';
    const weekStartIso = this.getMondayIsoForOffset(this.currentWeekOffset);
    this.dashboardService.getWeeklyReport(weekStartIso).subscribe({
      next: (res) => {
        this.report = res.data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Unable to load weekly summary report. Make sure the backend server is running.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  shiftWeek(delta: number): void {
    if (this.currentWeekOffset + delta > 0) return;
    this.currentWeekOffset += delta;
    this.loadReport();
  }

  goToCurrentWeek(): void {
    this.currentWeekOffset = 0;
    this.loadReport();
  }

  isCurrentWeek(): boolean {
    return this.currentWeekOffset === 0;
  }

  formatDateRange(): string {
    if (!this.report) {
      return this.getMondayIsoForOffset(this.currentWeekOffset);
    }
    const start = new Date(this.report.weekStart + 'T00:00:00');
    const end = new Date(this.report.weekEnd + 'T00:00:00');
    const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', { ...opts, year: 'numeric' })}`;
  }

  getCurrencySymbol(): string {
    const c = this.auth.currentUser()?.currency || 'INR';
    switch (c) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return '₹';
    }
  }

  getSpendingDeltaLabel(): string {
    if (!this.report || !this.report.previousWeekSpending) return '';
    const diff = this.report.weeklySpending - this.report.previousWeekSpending;
    const pct = Math.round((diff / this.report.previousWeekSpending) * 100);
    return pct >= 0 ? `+${pct}% vs last wk` : `${pct}% vs last wk`;
  }

  printReport(): void {
    window.print();
  }

  copyTextReport(): void {
    if (!this.report) return;
    const cur = this.getCurrencySymbol();
    const lines = [
      `RELife Weekly Summary Report (${this.formatDateRange()})`,
      `--------------------------------------------------`,
      `Tasks Completed: ${this.report.tasksCompletedCount} (${this.report.taskCompletionRate}% completion rate)`,
      `Habit Consistency: ${this.report.habitConsistencyRate}% (${this.report.habitCheckInsCount} check-ins, Best Streak: ${this.report.bestStreak}d)`,
      `Weekly Spending: ${cur}${this.report.weeklySpending}`,
      `Events: ${this.report.eventsCount} | Milestones Completed: ${this.report.milestonesCompletedCount} | Notes: ${this.report.notesCreatedCount}`
    ];
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      this.copied = true;
      setTimeout(() => {
        this.copied = false;
        this.cdr.detectChanges();
      }, 2500);
    });
  }
}
