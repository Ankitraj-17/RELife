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
    <div class="page-wrap">
      <header class="page-top-bar">
        <div>
          <span class="eyebrow">Account & Personalisation</span>
          <h1 class="page-h1">
            Profile & Customise
            <span class="custom-svg-badge" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
                <circle cx="14" cy="10" r="4.5" fill="#f6c026" stroke="#0e0e10" stroke-width="1.8"/>
                <path d="M6 23c0-4.2 3.6-7 8-7s8 2.8 8 7" stroke="#0e0e10" stroke-width="1.8" stroke-linecap="round"/>
              </svg>
            </span>
          </h1>
        </div>
      </header>

      <div class="profile-2col">
        <!-- LEFT: Live Identity Preview + Customise Appearance -->
        <div class="left-stack">
          <!-- Featured Jet Black Identity Preview Card -->
          <div class="tino-card dark-card identity-preview">
            <div class="preview-top">
              <div class="avatar-hero" [style.background]="avatarDataUrl ? 'transparent' : avatarColor">
                <img *ngIf="avatarDataUrl" [src]="avatarDataUrl" alt="Profile Avatar" class="avatar-img" />
                <span *ngIf="!avatarDataUrl">{{ getUserInitial() }}</span>
              </div>
              <div>
                <h2 class="preview-name">{{ name || user?.name || 'Workspace User' }}</h2>
                <span class="preview-role">{{ roleTitle || 'Personal OS' }}</span>
                <span class="preview-email">{{ user?.email }}</span>
              </div>
            </div>

            <div class="preview-badges">
              <span class="p-badge gold">{{ focusGoalMinutes }}m Focus Goal</span>
              <span class="p-badge dark">{{ currency }}</span>
            </div>
          </div>

          <!-- Avatar & Customisation Card -->
          <div class="tino-card">
            <h3 class="card-h3">Customise Appearance</h3>
            <p class="card-sub">Personalise your avatar, role badge, and focus cadence across the workspace.</p>

            <div class="form-group">
              <label class="form-label">Avatar Photo</label>
              <div class="avatar-upload-row">
                <label class="tino-black-btn upload-lbl">
                  <span class="material-symbols-outlined">upload</span>
                  <span>Upload Photo</span>
                  <input type="file" accept="image/*" (change)="onAvatarSelected($event)" hidden />
                </label>
                <button *ngIf="avatarDataUrl" type="button" class="btn btn-outline" (click)="removeAvatarPhoto()">
                  Remove Photo
                </button>
              </div>
            </div>

            <div class="form-group" *ngIf="!avatarDataUrl">
              <label class="form-label">Avatar Accent Color</label>
              <div class="swatch-row">
                <button
                  *ngFor="let c of avatarSwatches"
                  type="button"
                  class="swatch-btn"
                  [style.background]="c.hex"
                  [class.selected]="avatarColor === c.hex"
                  (click)="avatarColor = c.hex"
                  [title]="c.name"
                >
                  <span *ngIf="avatarColor === c.hex" class="material-symbols-outlined" [style.color]="c.hex === '#f6c026' ? '#0e0e10' : '#ffffff'">check</span>
                </button>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Role / Title</label>
              <input type="text" [(ngModel)]="roleTitle" placeholder="e.g. UI/UX Designer, Founder, Student" />
            </div>

            <div class="form-group">
              <label class="form-label">Default Focus Session</label>
              <div class="focus-pills">
                <button
                  *ngFor="let m of [25, 45, 60, 90]"
                  type="button"
                  class="f-pill"
                  [class.active]="focusGoalMinutes === m"
                  (click)="focusGoalMinutes = m"
                >
                  {{ m }}m
                </button>
              </div>
            </div>

            <div *ngIf="prefsSaved" class="callout-gold">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Customisation saved across your workspace.</span>
            </div>

            <button type="button" class="tino-black-btn" (click)="saveCustomisation()">
              Save Customisation
            </button>
          </div>
        </div>

        <!-- RIGHT: Account Details & Security -->
        <div class="right-stack">
          <div class="tino-card">
            <h3 class="card-h3">Account Details</h3>
            <p class="card-sub">Update your display name and preferred currency.</p>

            <div *ngIf="profileSuccess" class="callout-gold">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Profile updated successfully.</span>
            </div>

            <form (ngSubmit)="updateProfile()">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" [(ngModel)]="name" name="name" required />
              </div>

              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" [value]="user?.email" disabled class="disabled-input" />
              </div>

              <div class="form-group">
                <label class="form-label">Currency Format</label>
                <select [(ngModel)]="currency" name="currency">
                  <option value="INR">INR (₹) — Indian Rupee</option>
                  <option value="USD">USD ($) — US Dollar</option>
                  <option value="EUR">EUR (€) — Euro</option>
                  <option value="GBP">GBP (£) — British Pound</option>
                </select>
              </div>

              <button type="submit" class="tino-black-btn" [disabled]="savingProfile">
                {{ savingProfile ? 'Saving...' : 'Save Account Details' }}
              </button>
            </form>
          </div>

          <div class="tino-card">
            <h3 class="card-h3">Security & Password</h3>
            <p class="card-sub">Keep your account protected with a strong password.</p>

            <div *ngIf="pwdSuccess" class="callout-gold">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Password updated successfully.</span>
            </div>
            <div *ngIf="pwdError" class="callout-err">
              <span class="material-symbols-outlined">error_outline</span>
              <span>{{ pwdError }}</span>
            </div>

            <form (ngSubmit)="changePassword()">
              <div class="form-group">
                <label class="form-label">Current Password</label>
                <input type="password" [(ngModel)]="currentPassword" name="currentPassword" required />
              </div>
              <div class="form-group">
                <label class="form-label">New Password (min 8 chars)</label>
                <input type="password" [(ngModel)]="newPassword" name="newPassword" required minlength="8" />
              </div>
              <button type="submit" class="tino-black-btn" [disabled]="changingPwd || !currentPassword || newPassword.length < 8">
                {{ changingPwd ? 'Updating...' : 'Update Password' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-wrap { max-width: 1180px; margin: 0 auto; padding: 2.25rem 2.5rem 4rem; background: #ffffff; }
    .page-top-bar { margin-bottom: 2rem; }
    .eyebrow { display: block; font-size: 0.85rem; font-weight: 500; color: #9ca3af; margin-bottom: 0.25rem; }
    .page-h1 { font-size: 1.95rem; font-weight: 800; color: #0e0e10; margin: 0; display: flex; align-items: center; gap: 0.5rem; letter-spacing: -0.03em; }
    .custom-svg-badge { display: inline-flex; align-items: center; }

    .profile-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; align-items: start; }
    .left-stack, .right-stack { display: flex; flex-direction: column; gap: 1.5rem; }

    .identity-preview { display: flex; flex-direction: column; gap: 1.25rem; }
    .preview-top { display: flex; align-items: center; gap: 1.15rem; }
    .avatar-hero {
      width: 68px; height: 68px; border-radius: 50%;
      color: #ffffff; display: flex; align-items: center; justify-content: center;
      font-size: 1.5rem; font-weight: 800; flex-shrink: 0; border: 2px solid #f6c026; overflow: hidden;
    }
    .avatar-img { width: 100%; height: 100%; object-fit: cover; }
    .preview-name { font-size: 1.25rem; font-weight: 800; margin: 0 0 0.2rem; color: #ffffff; }
    .preview-role { display: block; font-size: 0.85rem; font-weight: 600; color: #f6c026; margin-bottom: 0.15rem; }
    .preview-email { display: block; font-size: 0.78rem; color: #a1a1aa; }
    .preview-badges { display: flex; gap: 0.5rem; }
    .p-badge { font-size: 0.74rem; font-weight: 700; padding: 0.28rem 0.75rem; border-radius: 9999px; }
    .p-badge.gold { background: #f6c026; color: #0e0e10; }
    .p-badge.dark { background: #222226; color: #ffffff; }

    .card-h3 { font-size: 1.05rem; font-weight: 800; color: #0e0e10; margin: 0 0 0.25rem; }
    .card-sub { font-size: 0.82rem; color: #9ca3af; margin: 0 0 1.25rem; }

    .avatar-upload-row { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
    .upload-lbl { cursor: pointer; }
    .swatch-row { display: flex; gap: 0.65rem; }
    .swatch-btn {
      width: 36px; height: 36px; border-radius: 50%; border: 2px solid transparent;
      cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform 0.15s;
    }
    .swatch-btn.selected { border-color: #0e0e10; transform: scale(1.1); box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #f6c026; }
    .swatch-btn .material-symbols-outlined { font-size: 16px; font-weight: 800; }

    .focus-pills { display: flex; gap: 0.5rem; }
    .f-pill {
      padding: 0.45rem 0.95rem; border-radius: 12px; border: 1px solid #ededf0;
      background: #f6f7f9; color: #0e0e10; font-size: 0.82rem; font-weight: 700; cursor: pointer;
    }
    .f-pill.active { background: #f6c026; border-color: #f6c026; color: #0e0e10; }

    .callout-gold {
      display: flex; align-items: center; gap: 0.5rem; background: #fef9e7;
      border: 1px solid #f6c026; color: #0e0e10; padding: 0.7rem 1rem;
      border-radius: 12px; font-size: 0.82rem; font-weight: 600; margin-bottom: 1rem;
    }
    .callout-err {
      display: flex; align-items: center; gap: 0.5rem; background: #fef2f2;
      border: 1px solid #fecaca; color: #dc2626; padding: 0.7rem 1rem;
      border-radius: 12px; font-size: 0.82rem; font-weight: 600; margin-bottom: 1rem;
    }
    .disabled-input { opacity: 0.65; cursor: not-allowed; background: #f1f5f9 !important; }

    @media (max-width: 900px) { .profile-2col { grid-template-columns: 1fr; } }
  `]
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  user: User | null = null;
  name = '';
  currency = 'INR';

  roleTitle = 'Personal OS';
  avatarColor = '#0e0e10';
  avatarDataUrl = '';
  focusGoalMinutes = 25;
  prefsSaved = false;

  avatarSwatches = [
    { name: 'Jet Black', hex: '#0e0e10' },
    { name: 'Warm Gold', hex: '#f6c026' },
    { name: 'Stone', hex: '#57534e' },
    { name: 'Slate', hex: '#334155' }
  ];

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
      this.currency = this.user.currency || 'INR';
    }
    const prefs = this.authService.profilePrefs();
    this.roleTitle = prefs.roleTitle;
    this.avatarColor = prefs.avatarColor;
    this.avatarDataUrl = prefs.avatarDataUrl;
    this.focusGoalMinutes = prefs.focusGoalMinutes;
  }

  getUserInitial(): string {
    const n = this.name || this.user?.name;
    return n ? n.charAt(0).toUpperCase() : 'U';
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.avatarDataUrl = typeof reader.result === 'string' ? reader.result : '';
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  removeAvatarPhoto(): void {
    this.avatarDataUrl = '';
  }

  saveCustomisation(): void {
    this.authService.saveProfilePrefs({
      roleTitle: this.roleTitle.trim() || 'Personal OS',
      avatarColor: this.avatarColor,
      avatarDataUrl: this.avatarDataUrl,
      focusGoalMinutes: this.focusGoalMinutes
    });
    this.prefsSaved = true;
    setTimeout(() => {
      this.prefsSaved = false;
      this.cdr.markForCheck();
    }, 3000);
  }

  updateProfile() {
    this.savingProfile = true;
    this.profileSuccess = false;
    localStorage.setItem('relife_currency', this.currency);

    this.authService.updateProfile({ name: this.name, currency: this.currency }).subscribe({
      next: (res) => {
        if (res?.data) this.user = res.data;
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
        this.pwdError = err.error?.message || 'Failed to update password.';
        this.cdr.markForCheck();
      }
    });
  }
}
