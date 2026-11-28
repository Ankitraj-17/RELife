import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardService } from '../../../core/services/dashboard.service';
import { TimerService } from '../../../core/services/timer.service';
import { SimpleSearch } from '../../../core/models/api.models';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <div class="relife-shell">
      <!-- Sidebar -->
      <aside class="relife-sidebar">
        <!-- Brand Header -->
        <div class="sidebar-brand">
          <div class="brand-symbol">
            <span class="symbol-dot"></span>
            <span class="symbol-dot"></span>
            <span class="symbol-dot"></span>
            <span class="symbol-dot"></span>
          </div>
          <div class="brand-text-block">
            <h2 class="brand-name">RELife</h2>
            <span class="brand-tagline">PERSONAL OS</span>
          </div>
        </div>

        <!-- Navigation -->
        <nav class="sidebar-nav">
          <div class="nav-section-title">CORE</div>
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">dashboard</span>
            <span class="nav-text">Dashboard</span>
          </a>
          <a routerLink="/tasks" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">check_circle</span>
            <span class="nav-text">Tasks</span>
          </a>
          <a routerLink="/habits" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">repeat</span>
            <span class="nav-text">Habits</span>
          </a>
          <a routerLink="/events" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">calendar_month</span>
            <span class="nav-text">Calendar</span>
          </a>

          <div class="nav-section-title">MANAGEMENT</div>
          <a routerLink="/expenses" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">payments</span>
            <span class="nav-text">Expenses</span>
          </a>
          <a routerLink="/notes" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">description</span>
            <span class="nav-text">Notes</span>
          </a>
          <a routerLink="/goals" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">flag</span>
            <span class="nav-text">Goals</span>
          </a>
          <a routerLink="/reviews" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">rate_review</span>
            <span class="nav-text">Reviews</span>
          </a>
        </nav>

        <!-- Sidebar Footer / Account -->
        <div class="sidebar-footer">
          <a routerLink="/profile" routerLinkActive="active" class="user-account-badge">
            <div class="user-avatar-circle">{{ getUserInitial() }}</div>
            <div class="user-info">
              <span class="user-display-name">{{ auth.currentUser()?.name || 'User' }}</span>
              <span class="user-email-text">{{ auth.currentUser()?.email }}</span>
            </div>
          </a>
          <button class="logout-action-btn" (click)="auth.logout()" title="Sign Out">
            <span class="material-symbols-outlined">logout</span>
          </button>
        </div>
      </aside>

      <!-- Main Layout -->
      <div class="relife-main-area">
        <!-- Top Navigation Bar -->
        <header class="relife-topbar">
          <!-- Search Field -->
          <div class="global-search-container">
            <span class="material-symbols-outlined search-lens-icon">search</span>
            <input 
              type="text" 
              placeholder="Search tasks, notes, goals, calendar..." 
              [(ngModel)]="searchQuery" 
              (keyup.enter)="performSearch()"
              class="search-input-field"
            />
            <kbd class="shortcut-pill">⌘K</kbd>
            <button *ngIf="searchQuery" (click)="clearSearch()" class="clear-search-btn">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <!-- Focus Timer Widget -->
          <div class="focus-timer-pill" [class.is-recording]="timer.isRunning()">
            <button class="timer-play-trigger" (click)="timer.toggle()" [title]="timer.isRunning() ? 'Pause Focus' : 'Start Focus'">
              <span class="material-symbols-outlined">{{ timer.isRunning() ? 'pause' : 'play_arrow' }}</span>
            </button>
            <div class="timer-digits-column">
              <span class="timer-clock">{{ timer.formattedTime() }}</span>
              <span class="timer-sub-task">{{ timer.activeTask() }}</span>
            </div>
            <button *ngIf="timer.seconds() > 0" class="timer-restart-btn" (click)="timer.reset()" title="Reset Focus Session">
              <span class="material-symbols-outlined">restart_alt</span>
            </button>
          </div>

          <!-- Quick Action -->
          <div class="topbar-right-actions">
            <a routerLink="/tasks" class="btn btn-primary topbar-new-task-btn">
              <span class="material-symbols-outlined">add</span>
              <span>New Task</span>
            </a>
          </div>
        </header>

        <!-- Search Overlay Results -->
        <div *ngIf="searchResults" class="search-results-overlay">
          <div class="search-results-dialog card">
            <div class="results-dialog-header">
              <h3>Search results for "{{ searchResults.query }}"</h3>
              <button class="close-results-btn" (click)="searchResults = null">
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>

            <div class="results-dialog-body">
              <div class="results-category-section" *ngIf="searchResults.tasks.length">
                <div class="cat-label">
                  <span class="material-symbols-outlined">check_circle</span>
                  <span>Tasks ({{ searchResults.tasks.length }})</span>
                </div>
                <div class="results-rows-list">
                  <div *ngFor="let t of searchResults.tasks" class="result-row-item">
                    <span [class.strike]="t.status === 'COMPLETED'">{{ t.title }}</span>
                    <span class="badge" *ngIf="t.priority">{{ t.priority }}</span>
                  </div>
                </div>
              </div>

              <div class="results-category-section" *ngIf="searchResults.notes.length">
                <div class="cat-label">
                  <span class="material-symbols-outlined">description</span>
                  <span>Notes ({{ searchResults.notes.length }})</span>
                </div>
                <div class="results-rows-list">
                  <div *ngFor="let n of searchResults.notes" class="result-row-item">
                    <span>{{ n.title }}</span>
                  </div>
                </div>
              </div>

              <div class="results-category-section" *ngIf="searchResults.events.length">
                <div class="cat-label">
                  <span class="material-symbols-outlined">calendar_month</span>
                  <span>Events ({{ searchResults.events.length }})</span>
                </div>
                <div class="results-rows-list">
                  <div *ngFor="let e of searchResults.events" class="result-row-item">
                    <span>{{ e.title }}</span>
                    <span class="time-label">{{ e.eventDate }}</span>
                  </div>
                </div>
              </div>

              <div class="empty-results-box" *ngIf="!searchResults.tasks.length && !searchResults.notes.length && !searchResults.events.length">
                <span class="material-symbols-outlined">search_off</span>
                <p>No matching items found for "{{ searchResults.query }}"</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Page Viewport -->
        <main class="relife-content-stage">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .relife-shell {
      display: flex;
      min-height: 100vh;
      background: var(--bg-app);
    }

    /* Sidebar */
    .relife-sidebar {
      width: 256px;
      background: #ffffff;
      border-right: 1px solid var(--border-medium);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
      padding: 1.5rem 1rem 1rem;
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0 0.5rem 1.5rem;
      border-bottom: 1px solid var(--border-subtle);
      margin-bottom: 1.25rem;
    }

    .brand-symbol {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      background: #111111;
      display: grid;
      grid-template-columns: 1fr 1fr;
      padding: 7px;
      gap: 3.5px;
      align-content: center;
      justify-content: center;
      box-shadow: none;
    }
    .symbol-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #ffffff;
    }

    .brand-text-block {
      display: flex;
      flex-direction: column;
    }
    .brand-name {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.02em;
      line-height: 1.1;
    }
    .brand-tagline {
      font-size: 0.625rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--text-muted);
      margin-top: 0.15rem;
    }

    /* Nav */
    .sidebar-nav {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      overflow-y: auto;
    }

    .nav-section-title {
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      padding: 0.75rem 0.65rem 0.35rem;
      text-transform: uppercase;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.55rem 0.75rem;
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.15s ease;
    }
    .nav-link:hover {
      background: var(--bg-surface-hover);
      color: var(--text-primary);
    }
    .nav-link.active {
      background: #f1f5f9;
      color: var(--text-primary);
      font-weight: 700;
    }
    .nav-link.active .nav-icon {
      color: var(--text-primary);
    }
    .nav-icon {
      font-size: 20px;
      color: var(--text-muted);
      transition: color 0.15s ease;
    }

    /* Sidebar Footer */
    .sidebar-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-subtle);
      margin-top: auto;
    }

    .user-account-badge {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      flex: 1;
      min-width: 0;
      text-decoration: none;
      padding: 0.35rem 0.45rem;
      border-radius: var(--radius-sm);
      transition: background 0.15s ease;
    }
    .user-account-badge:hover {
      background: var(--bg-surface-hover);
    }

    .user-avatar-circle {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #e2e8f0;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.8125rem;
      flex-shrink: 0;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .user-display-name {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .user-email-text {
      font-size: 0.6875rem;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .logout-action-btn {
      background: transparent;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-xs);
      color: var(--text-muted);
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.15s ease;
      flex-shrink: 0;
    }
    .logout-action-btn:hover {
      background: var(--accent-rose-subtle);
      color: var(--accent-rose);
      border-color: var(--accent-rose-border);
    }
    .logout-action-btn .material-symbols-outlined {
      font-size: 16px;
    }

    /* Main Area */
    .relife-main-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    /* Topbar */
    .relife-topbar {
      height: 64px;
      background: #ffffff;
      border-bottom: 1px solid var(--border-medium);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      padding: 0 2rem;
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .global-search-container {
      position: relative;
      display: flex;
      align-items: center;
      width: 360px;
    }
    .search-lens-icon {
      position: absolute;
      left: 0.85rem;
      color: var(--text-muted);
      font-size: 18px;
    }
    .search-input-field {
      width: 100%;
      height: 38px;
      padding: 0 2.5rem 0 2.5rem;
      background: var(--bg-input);
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-sm);
      font-size: 0.8125rem;
      font-family: inherit;
      color: var(--text-primary);
      transition: all 0.15s ease;
    }
    .search-input-field:focus {
      outline: none;
      background: #ffffff;
      border-color: var(--text-primary);
      box-shadow: 0 0 0 2px rgba(17, 17, 17, 0.08);
    }
    .shortcut-pill {
      position: absolute;
      right: 0.85rem;
      font-size: 0.65rem;
      font-family: var(--font-mono);
      font-weight: 600;
      color: var(--text-muted);
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 4px;
      padding: 0.1rem 0.35rem;
      pointer-events: none;
    }
    .clear-search-btn {
      position: absolute;
      right: 0.65rem;
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
    }
    .clear-search-btn .material-symbols-outlined { font-size: 16px; }

    /* Focus Timer */
    .focus-timer-pill {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding: 0.35rem 0.85rem;
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-sm);
      transition: all 0.2s ease;
    }
    .focus-timer-pill.is-recording {
      background: #ffffff;
      border-color: var(--text-primary);
    }
    .timer-play-trigger {
      width: 26px;
      height: 26px;
      border-radius: var(--radius-xs);
      background: #111111;
      border: none;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: none;
      transition: transform 0.15s ease;
    }
    .timer-play-trigger:hover { transform: scale(1.08); }
    .timer-play-trigger .material-symbols-outlined { font-size: 16px; }

    .timer-digits-column {
      display: flex;
      flex-direction: column;
      line-height: 1;
    }
    .timer-clock {
      font-size: 0.8125rem;
      font-weight: 700;
      font-family: var(--font-mono);
      color: var(--text-primary);
    }
    .timer-sub-task {
      font-size: 0.625rem;
      color: var(--text-muted);
      max-width: 110px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .timer-restart-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 0;
    }
    .timer-restart-btn:hover { color: var(--text-primary); }
    .timer-restart-btn .material-symbols-outlined { font-size: 16px; }

    /* Topbar Right Actions */
    .topbar-right-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .topbar-new-task-btn {
      padding: 0.5rem 1rem;
      font-size: 0.8125rem;
      border-radius: var(--radius-sm);
      background: #0f172a;
      color: #ffffff;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
      border: 1px solid #0f172a;
    }
    .topbar-new-task-btn:hover {
      background: #1e293b;
      transform: translateY(-1px);
    }
    .topbar-new-task-btn .material-symbols-outlined { font-size: 18px; }

    /* Main Content Stage */
    .relife-content-stage {
      flex: 1;
      padding: 2rem;
      max-width: 1400px;
      width: 100%;
      margin: 0 auto;
    }

    /* Search Results Dialog */
    .search-results-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(4px);
      z-index: 100;
      display: flex;
      justify-content: center;
      padding: 5rem 1rem 1rem;
    }
    .search-results-dialog {
      background: #ffffff;
      border-radius: var(--radius-xl);
      width: 100%;
      max-width: 600px;
      max-height: 520px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: var(--shadow-lg);
    }
    .results-dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-medium);
    }
    .results-dialog-header h3 {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .close-results-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      border-radius: 6px;
      padding: 0.25rem;
    }
    .close-results-btn:hover { background: var(--bg-surface-hover); color: var(--text-primary); }

    .results-dialog-body {
      padding: 1.25rem 1.5rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .cat-label {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.5rem;
    }
    .cat-label .material-symbols-outlined { font-size: 16px; color: var(--accent-blue); }
    .results-rows-list {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .result-row-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem 0.75rem;
      background: var(--bg-input);
      border-radius: var(--radius-sm);
      font-size: 0.8125rem;
      color: var(--text-primary);
    }
    .strike { text-decoration: line-through; color: var(--text-muted); }
    .badge {
      font-size: 0.6875rem;
      font-weight: 700;
      padding: 0.1rem 0.4rem;
      border-radius: 4px;
      background: var(--accent-blue-subtle);
      color: var(--accent-blue);
    }
    .time-label { font-size: 0.72rem; color: var(--text-muted); }
    .empty-results-box {
      text-align: center;
      padding: 2.5rem 1rem;
      color: var(--text-muted);
    }
    .empty-results-box .material-symbols-outlined { font-size: 32px; margin-bottom: 0.5rem; }

    @media (max-width: 768px) {
      .relife-sidebar { display: none; }
      .relife-topbar { padding: 0 1rem; }
      .global-search-container { width: 100%; }
      .relife-content-stage { padding: 1rem; }
    }
  `]
})
export class LayoutComponent {
  auth = inject(AuthService);
  timer = inject(TimerService);
  private dashboardService = inject(DashboardService);

  searchQuery = '';
  searchResults: SimpleSearch | null = null;

  getUserInitial(): string {
    const user = this.auth.currentUser();
    if (user && user.name) {
      return user.name.charAt(0).toUpperCase();
    }
    return 'U';
  }

  performSearch(): void {
    if (!this.searchQuery.trim()) return;
    this.dashboardService.search(this.searchQuery.trim()).subscribe({
      next: res => {
        this.searchResults = res?.data || null;
      },
      error: () => {
        this.searchResults = null;
      }
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = null;
  }
}
