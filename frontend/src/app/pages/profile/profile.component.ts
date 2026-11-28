import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/api.models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relife-page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">Settings</h1>
          <p class="page-desc">Manage your account profile, preferences, and password.</p>
        </div>
      </header>

      <div class="profile-layout-grid">
        <!-- Identity Summary Card -->
        <div class="identity-card card">
          <div class="avatar-hero">{{ getUserInitial() }}</div>
          <div class="identity-details">
            <h2>{{ user?.name || 'Workspace User' }}</h2>
            <span class="user-email">{{ user?.email }}</span>
            <div class="user-status-chip">
              <span class="status-indicator-dot"></span>
              <span>Active Account</span>
            </div>
          </div>
        </div>

        <!-- Settings Cards Stack -->
        <div class="settings-stack">
          <!-- Profile Form Card -->
          <div class="settings-card card">
            <div class="card-headline">
              <span class="material-symbols-outlined icon-blue">person</span>
              <h3>Profile Information</h3>
            </div>

            <div *ngIf="profileSuccess" class="success-callout">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Profile updated successfully.</span>
            </div>

            <form (ngSubmit)="updateProfile()" class="profile-form">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" class="form-control" [(ngModel)]="name" name="name" required />
              </div>

              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" class="form-control disabled-input" [value]="user?.email" disabled />
              </div>

              <div class="form-group">
                <label class="form-label">Currency Format</label>
                <select class="form-control" [(ngModel)]="currency" name="currency">
                  <option value="INR">INR (₹) — Indian Rupee</option>
                  <option value="USD">USD ($) — US Dollar</option>
                  <option value="EUR">EUR (€) — Euro</option>
                  <option value="GBP">GBP (£) — British Pound</option>
                </select>
              </div>

              <button type="submit" class="btn btn-primary" [disabled]="savingProfile">
                <span class="material-symbols-outlined spin" *ngIf="savingProfile">sync</span>
                <span>{{ savingProfile ? 'Saving...' : 'Save Changes' }}</span>
              </button>
            </form>
          </div>

          <!-- Password Security Card -->
          <div class="settings-card card">
            <div class="card-headline">
              <span class="material-symbols-outlined icon-amber">shield</span>
              <h3>Change Password</h3>
            </div>

            <div *ngIf="pwdSuccess" class="success-callout">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Password updated successfully.</span>
            </div>

            <div *ngIf="pwdError" class="error-callout">
              <span class="material-symbols-outlined">error</span>
              <span>{{ pwdError }}</span>
            </div>

            <form (ngSubmit)="changePassword()" class="profile-form">
              <div class="form-group">
                <label class="form-label">Current Password</label>
                <input type="password" class="form-control" [(ngModel)]="currentPassword" name="currentPassword" required />
              </div>

              <div class="form-group">
                <label class="form-label">New Password (Min 6 characters)</label>
                <input type="password" class="form-control" [(ngModel)]="newPassword" name="newPassword" required minlength="6" />
              </div>

              <button type="submit" class="btn btn-secondary" [disabled]="changingPwd || !currentPassword || !newPassword">
                <span class="material-symbols-outlined spin" *ngIf="changingPwd">sync</span>
                <span>{{ changingPwd ? 'Updating...' : 'Update Password' }}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .relife-page-container {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      max-width: 1040px;
    }

    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }

    .page-title {
      font-size: 1.75rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #0f172a;
      line-height: 1.2;
    }

    .page-desc {
      font-size: 0.875rem;
      color: #64748b;
      margin-top: 0.25rem;
    }

    .profile-layout-grid {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 1.5rem;
    }
    @media (max-width: 860px) {
      .profile-layout-grid {
        grid-template-columns: 1fr;
      }
    }

    .identity-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 2rem 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 1rem;
      height: fit-content;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }

    .avatar-hero {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: #18191b;
      border: 2px solid #38393e;
      color: #ffffff;
      font-size: 1.75rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(24, 25, 27, 0.2);
    }

    .identity-details h2 {
      font-size: 1.125rem;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 0.2rem;
    }

    .user-email {
      font-size: 0.8125rem;
      color: #64748b;
      display: block;
      margin-bottom: 0.75rem;
    }

    .user-status-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.25rem 0.65rem;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      color: #10b981;
    }

    .status-indicator-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10b981;
    }

    .settings-stack {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .settings-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 1.75rem;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }

    .card-headline {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      margin-bottom: 1.5rem;
    }
    .card-headline h3 {
      font-size: 1.05rem;
      font-weight: 700;
      color: #0f172a;
    }

    .icon-blue {
      color: #18191b;
    }
    .icon-amber {
      color: #f59e0b;
    }

    .success-callout {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #ecfdf5;
      color: #10b981;
      border: 1px solid #a7f3d0;
      padding: 0.75rem 1rem;
      border-radius: 10px;
      font-size: 0.8125rem;
      font-weight: 600;
      margin-bottom: 1.25rem;
    }

    .error-callout {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #fef2f2;
      color: #ef4444;
      border: 1px solid #fecaca;
      padding: 0.75rem 1rem;
      border-radius: 10px;
      font-size: 0.8125rem;
      font-weight: 600;
      margin-bottom: 1.25rem;
    }

    .profile-form {
      display: flex;
      flex-direction: column;
      width: 100%;
    }

    .disabled-input {
      opacity: 0.7;
      cursor: not-allowed;
      background: #f1f5f9;
    }
  `]
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  user: User | null = null;
  name = '';
  currency = 'INR';

  currentPassword = '';
  newPassword = '';

  savingProfile = false;
  profileSuccess = false;

  changingPwd = false;
  pwdSuccess = false;
  pwdError = '';

  ngOnInit() {
    this.user = this.authService.currentUser();
    if (this.user) {
      this.name = this.user.name;
    }
    const savedCur = localStorage.getItem('relife_currency');
    if (savedCur) {
      this.currency = savedCur;
    }
  }

  getUserInitial(): string {
    return this.user?.name ? this.user.name.charAt(0).toUpperCase() : 'U';
  }

  updateProfile() {
    this.savingProfile = true;
    this.profileSuccess = false;
    this.cdr.markForCheck();

    localStorage.setItem('relife_currency', this.currency);

    this.authService.updateProfile({ name: this.name, currency: this.currency }).subscribe({
      next: (res) => {
        if (res && res.data) {
          this.user = res.data;
        }
        this.savingProfile = false;
        this.profileSuccess = true;
        this.cdr.markForCheck();
        setTimeout(() => {
          this.profileSuccess = false;
          this.cdr.markForCheck();
        }, 3000);
      },
      error: () => {
        this.savingProfile = false;
        this.cdr.markForCheck();
      }
    });
  }

  changePassword() {
    this.changingPwd = true;
    this.pwdSuccess = false;
    this.pwdError = '';
    this.cdr.markForCheck();

    this.authService.changePassword({ currentPassword: this.currentPassword, newPassword: this.newPassword }).subscribe({
      next: () => {
        this.changingPwd = false;
        this.pwdSuccess = true;
        this.currentPassword = '';
        this.newPassword = '';
        this.cdr.markForCheck();
        setTimeout(() => {
          this.pwdSuccess = false;
          this.cdr.markForCheck();
        }, 3000);
      },
      error: (err) => {
        this.changingPwd = false;
        this.pwdError = err.error?.message || 'Failed to update password. Verify current password.';
        this.cdr.markForCheck();
      }
    });
  }
}
