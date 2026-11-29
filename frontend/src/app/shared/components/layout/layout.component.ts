import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardService } from '../../../core/services/dashboard.service';
import { TimerService } from '../../../core/services/timer.service';
import { ConfirmService } from '../../../core/services/confirm.service';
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
          <h2 class="brand-name">RELife</h2>
        </div>

        <!-- Sidebar Pill Search -->
        <div class="sidebar-search-wrap">
          <span class="material-symbols-outlined sidebar-search-icon">search</span>
          <input
            type="text"
            placeholder="Search"
            [(ngModel)]="searchQuery"
            (keyup.enter)="performSearch()"
            class="sidebar-search-input"
          />
          <button *ngIf="searchQuery" (click)="clearSearch()" class="sidebar-search-clear">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <!-- Navigation -->
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">home</span>
            <span class="nav-text">Home</span>
          </a>
          <a routerLink="/tasks" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">check_circle</span>
            <span class="nav-text">My Tasks</span>
          </a>
          <a routerLink="/habits" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">repeat</span>
            <span class="nav-text">Habits</span>
          </a>
          <a routerLink="/events" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">calendar_month</span>
            <span class="nav-text">Calendar</span>
          </a>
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
          <a routerLink="/weekly-report" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">trending_up</span>
            <span class="nav-text">Reporting</span>
          </a>
          <a routerLink="/reviews" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined nav-icon">rate_review</span>
            <span class="nav-text">Reviews</span>
          </a>
        </nav>

        <!-- Sidebar Footer / Account -->
        <div class="sidebar-footer">
          <a routerLink="/profile" routerLinkActive="active" class="user-account-badge">
            <div class="user-avatar-circle" [style.background]="auth.profilePrefs().avatarDataUrl ? 'transparent' : auth.profilePrefs().avatarColor" [style.color]="'#ffffff'">
              <img *ngIf="auth.profilePrefs().avatarDataUrl" [src]="auth.profilePrefs().avatarDataUrl" alt="Avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />
              <span *ngIf="!auth.profilePrefs().avatarDataUrl">{{ getUserInitial() }}</span>
            </div>
            <div class="user-info">
              <span class="user-display-name">{{ auth.currentUser()?.name || 'User' }}</span>
              <span class="user-email-text">{{ auth.profilePrefs().roleTitle || auth.currentUser()?.email }}</span>
            </div>
          </a>
          <button class="logout-action-btn" (click)="auth.logout()" title="Sign Out">
            <span class="material-symbols-outlined">logout</span>
          </button>
        </div>
      </aside>

      <!-- Main Layout -->
      <div class="relife-main-area">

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

      <!-- Global Custom Confirmation Pop-up -->
      <div class="confirm-backdrop" *ngIf="confirmService.state().open" (click)="confirmService.close()">
        <div class="confirm-card" (click)="$event.stopPropagation()">
          <div class="confirm-icon-wrap">
            <span class="material-symbols-outlined">delete_outline</span>
          </div>
          <h3 class="confirm-title">{{ confirmService.state().title }}</h3>
          <p class="confirm-msg">{{ confirmService.state().message }}</p>
          <div class="confirm-actions">
            <button type="button" class="confirm-btn-cancel" (click)="confirmService.close()">Cancel</button>
            <button type="button" class="confirm-btn-ok" (click)="confirmService.confirm()">{{ confirmService.state().confirmLabel }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .relife-shell {
      display: flex;
      min-height: 100vh;
      background: #ffffff;
    }

    /* Sidebar */
    .relife-sidebar {
      width: 240px;
      background: #ffffff;
      border-right: 1px solid #f1f1f4;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
      padding: 1.75rem 1.15rem 1.25rem;
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0 0.5rem 1.5rem;
    }

    .brand-symbol {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      background: #0e0e10;
      display: grid;
      grid-template-columns: 1fr 1fr;
      padding: 6.5px;
      gap: 3px;
      align-content: center;
      justify-content: center;
      transform: rotate(-8deg);
    }
    .symbol-dot {
      width: 4.5px;
      height: 4.5px;
      border-radius: 50%;
      background: #ffffff;
    }

    .brand-name {
      font-size: 1.05rem;
      font-weight: 800;
      color: #111111;
      letter-spacing: -0.02em;
      margin: 0;
    }

    /* Sidebar Pill Search */
    .sidebar-search-wrap {
      position: relative;
      display: flex;
      align-items: center;
      margin-bottom: 1.15rem;
    }
    .sidebar-search-icon {
      position: absolute;
      left: 0.85rem;
      font-size: 17px;
      color: #9ca3af;
      pointer-events: none;
    }
    .sidebar-search-input {
      width: 100%;
      height: 36px;
      padding: 0 2rem 0 2.35rem;
      background: #ffffff;
      border: 1px solid #e7e7e5;
      border-radius: 9999px;
      font-size: 0.84rem;
      font-family: inherit;
      color: #111111;
      transition: border-color 0.15s ease;
    }
    .sidebar-search-input::placeholder {
      color: #9ca3af;
    }
    .sidebar-search-input:focus {
      outline: none;
      border-color: #111111;
    }
    .sidebar-search-clear {
      position: absolute;
      right: 0.5rem;
      background: none;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 2px;
    }
    .sidebar-search-clear .material-symbols-outlined {
      font-size: 15px;
    }

    /* Nav */
    .sidebar-nav {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      overflow-y: auto;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      padding: 0.68rem 0.95rem;
      border-radius: 14px;
      color: #6b7280;
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.16s ease;
    }
    .nav-link:hover {
      background: #f6f7f9;
      color: #0e0e10;
    }
    .nav-link.active {
      background: #0e0e10;
      color: #ffffff;
      font-weight: 600;
      box-shadow: 0 6px 16px rgba(14, 14, 16, 0.14);
    }
    .nav-link.active .nav-icon {
      color: #ffffff;
    }
    .nav-icon {
      font-size: 19px;
      color: #9ca3af;
      transition: color 0.16s ease;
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

    /* Global Custom Confirm Pop-up */
    .confirm-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(14, 14, 16, 0.52);
      backdrop-filter: blur(6px);
      z-index: 2000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .confirm-card {
      width: 100%;
      max-width: 440px;
      background: #ffffff;
      border: 1px solid #ededf0;
      border-radius: 26px;
      padding: 2rem 2.25rem;
      box-shadow: 0 24px 60px rgba(14, 14, 16, 0.24);
      text-align: center;
    }
    .confirm-icon-wrap {
      width: 52px;
      height: 52px;
      border-radius: 16px;
      background: #fef9e7;
      border: 1.5px solid #f6c026;
      color: #0e0e10;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.15rem;
    }
    .confirm-icon-wrap .material-symbols-outlined {
      font-size: 24px;
    }
    .confirm-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #0e0e10;
      margin: 0 0 0.45rem;
      letter-spacing: -0.02em;
    }
    .confirm-msg {
      font-size: 0.9rem;
      line-height: 1.5;
      color: #6b7280;
      margin: 0 0 1.65rem;
    }
    .confirm-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.85rem;
    }
    .confirm-btn-cancel {
      background: #f6f7f9;
      color: #0e0e10;
      border: 1px solid #ededf0;
      border-radius: 14px;
      padding: 0.8rem 1.25rem;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
    }
    .confirm-btn-cancel:hover {
      background: #ededf0;
    }
    .confirm-btn-ok {
      background: #0e0e10;
      color: #ffffff;
      border: none;
      border-radius: 14px;
      padding: 0.8rem 1.25rem;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
    }
    .confirm-btn-ok:hover {
      background: #27272a;
    }
  `]
})
export class LayoutComponent {
  auth = inject(AuthService);
  timer = inject(TimerService);
  confirmService = inject(ConfirmService);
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
